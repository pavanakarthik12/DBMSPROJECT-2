import { LEAVE_TYPE } from '../labels';
import { commit } from '../store/store';
import type { Database, LeaveRequest, LeaveType } from '../types';
import { formatShortDate, nowISO, todayKey, uid } from '../utils';
import { assertDateOrder, currentActor, findOrThrow, logActivity, notifyStaff, notifyStudent, required, ServiceError } from './core';

export interface LeaveInput {
  studentId: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  departureTime: string;
  returnTime: string;
  destination: string;
  reason: string;
  emergencyContact: string;
  documentName?: string | null;
}

export function leavesFor(db: Database, studentId: string) {
  return db.leaves.filter((l) => l.studentId === studentId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Students currently away on approved leave. */
export function onLeaveToday(db: Database) {
  const t = todayKey();
  return db.leaves.filter((l) => l.status === 'approved' && l.startDate <= t && l.endDate >= t);
}

function validate(db: Database, input: LeaveInput, editingId?: string) {
  if (!input.type) throw new ServiceError('Choose a leave type.', 'type');
  required(input.startDate, 'Start date', 'startDate');
  required(input.endDate, 'End date', 'endDate');
  const original = editingId ? db.leaves.find((l) => l.id === editingId) : undefined;
  // A new request (or a changed start date) can't begin in the past.
  if (input.startDate < todayKey() && (!original || original.startDate !== input.startDate)) throw new ServiceError('Start date cannot be in the past.', 'startDate');
  if (input.endDate < todayKey()) throw new ServiceError('These dates have already passed.', 'endDate');
  assertDateOrder(input.startDate, input.endDate);
  if (input.startDate === input.endDate && input.returnTime && input.departureTime && input.returnTime <= input.departureTime) {
    throw new ServiceError('Return time must be after departure time for a same-day leave.', 'returnTime');
  }
  required(input.destination, 'Destination', 'destination');
  const reason = required(input.reason, 'Reason', 'reason');
  if (reason.length < 8) throw new ServiceError('Please describe the reason in a few more words.', 'reason');
  required(input.emergencyContact, 'Emergency contact', 'emergencyContact');
  const overlap = db.leaves.find(
    (l) =>
      l.studentId === input.studentId &&
      l.id !== editingId &&
      ['pending', 'approved', 'clarification'].includes(l.status) &&
      l.startDate <= input.endDate &&
      l.endDate >= input.startDate,
  );
  if (overlap) throw new ServiceError(`These dates overlap with ${overlap.code} (${formatShortDate(overlap.startDate)} – ${formatShortDate(overlap.endDate)}).`, 'startDate');
}

export function applyLeave(input: LeaveInput) {
  return commit((db) => {
    const student = findOrThrow(db.students, input.studentId, 'Student');
    validate(db, input);
    const seq = db.leaves.reduce((m, l) => Math.max(m, Number(l.code.replace(/\D/g, '')) || 0), 1800) + 1;
    const leave: LeaveRequest = {
      id: uid('lv'),
      code: `LV-${seq}`,
      ...input,
      destination: input.destination.trim(),
      reason: input.reason.trim(),
      documentName: input.documentName ?? null,
      status: 'pending',
      reviewNote: null,
      reviewedBy: null,
      reviewedAt: null,
      createdAt: nowISO(),
    };
    db.leaves.unshift(leave);
    logActivity(db, 'Leave requested', 'Leave', leave.id, `${student.name} · ${LEAVE_TYPE[input.type]} · ${formatShortDate(input.startDate)}–${formatShortDate(input.endDate)}`);
    notifyStaff(db, 'leave', 'Leave request pending', `${student.name} requested ${LEAVE_TYPE[input.type].toLowerCase()} leave.`, '/admin/leave');
    return leave;
  });
}

/** Student edits a request that is pending or awaiting clarification; it goes back to pending. */
export function updateLeave(id: string, input: LeaveInput) {
  return commit((db) => {
    const leave = findOrThrow(db.leaves, id, 'Leave request');
    if (!['pending', 'clarification'].includes(leave.status)) throw new ServiceError('Only pending requests can be edited.');
    validate(db, input, id);
    const wasClarification = leave.status === 'clarification';
    Object.assign(leave, input, { status: 'pending' });
    logActivity(db, wasClarification ? 'Leave clarified' : 'Leave updated', 'Leave', id, leave.code);
    if (wasClarification) notifyStaff(db, 'leave', 'Clarification submitted', `${leave.code} has been updated by the student.`, '/admin/leave');
    return leave;
  });
}

export function reviewLeave(id: string, decision: 'approved' | 'rejected' | 'clarification', note: string) {
  return commit((db) => {
    const leave = findOrThrow(db.leaves, id, 'Leave request');
    if (!['pending', 'clarification'].includes(leave.status)) throw new ServiceError(`This request is already ${leave.status}.`);
    if (decision !== 'approved' && !note.trim()) throw new ServiceError(decision === 'rejected' ? 'Give a reason for rejecting.' : 'Say what needs clarifying.', 'note');
    if (decision !== 'rejected' && leave.endDate < todayKey()) throw new ServiceError('This leave period has already ended. Reject it so the student can see it was not used.', 'note');
    const actor = currentActor();
    leave.status = decision;
    leave.reviewNote = note.trim() || 'Approved. Sign the movement register at the gate.';
    leave.reviewedBy = actor.name;
    leave.reviewedAt = nowISO();
    const student = db.students.find((s) => s.id === leave.studentId);
    const verb = decision === 'approved' ? 'approved' : decision === 'rejected' ? 'rejected' : 'needs clarification';
    logActivity(db, decision === 'approved' ? 'Leave approved' : decision === 'rejected' ? 'Leave rejected' : 'Leave clarification requested', 'Leave', id, `${student?.name} · ${leave.code}`);
    notifyStudent(db, leave.studentId, 'leave', `Leave ${verb}`, `${leave.code} (${formatShortDate(leave.startDate)} – ${formatShortDate(leave.endDate)}) ${verb}. ${leave.reviewNote}`, '/student/leave');
    return leave;
  });
}

export function cancelLeave(id: string) {
  return commit((db) => {
    const leave = findOrThrow(db.leaves, id, 'Leave request');
    if (!['pending', 'clarification', 'approved'].includes(leave.status)) throw new ServiceError('This request can no longer be cancelled.');
    if (leave.status === 'approved' && leave.startDate <= todayKey()) throw new ServiceError('Leave that has already started cannot be cancelled.');
    leave.status = 'cancelled';
    logActivity(db, 'Leave cancelled', 'Leave', id, leave.code);
    notifyStaff(db, 'leave', 'Leave cancelled', `${leave.code} was cancelled by the student.`, '/admin/leave');
    return leave;
  });
}
