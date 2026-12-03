import { COMPLAINT_STATUS } from '../labels';
import { commit } from '../store/store';
import type { Complaint, ComplaintCategory, ComplaintStatus, Database, Priority } from '../types';
import { nowISO, uid } from '../utils';
import { currentActor, findOrThrow, logActivity, notifyStaff, notifyStudent, required, ServiceError } from './core';
import { activeAllocationOf } from './allocationService';

export const OPEN_COMPLAINT: ComplaintStatus[] = ['submitted', 'reviewed', 'assigned', 'in_progress', 'reopened'];

export function isOpen(c: Complaint) {
  return OPEN_COMPLAINT.includes(c.status);
}

/** Which statuses an admin may move a complaint to from its current one. */
export function nextStatuses(status: ComplaintStatus): ComplaintStatus[] {
  switch (status) {
    case 'submitted':
      return ['reviewed', 'assigned', 'in_progress', 'resolved'];
    case 'reviewed':
      return ['assigned', 'in_progress', 'resolved'];
    case 'assigned':
      return ['in_progress', 'resolved'];
    case 'in_progress':
      return ['resolved'];
    case 'reopened':
      return ['assigned', 'in_progress', 'resolved'];
    case 'resolved':
      return ['confirmed'];
    default:
      return [];
  }
}

export function complaintsFor(db: Database, studentId: string) {
  return db.complaints.filter((c) => c.studentId === studentId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function createComplaint(input: {
  studentId: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  priority: Priority;
  attachmentName?: string | null;
}) {
  return commit((db) => {
    const title = required(input.title, 'Title', 'title');
    const description = required(input.description, 'Description', 'description');
    if (title.length < 5) throw new ServiceError('Title should be at least 5 characters.', 'title');
    if (description.length < 10) throw new ServiceError('Please describe the issue in a little more detail.', 'description');
    if (!input.category) throw new ServiceError('Choose a category.', 'category');
    if (input.attachmentName && !/\.(jpe?g|png|webp|heic)$/i.test(input.attachmentName)) throw new ServiceError('Attach a photo (JPG, PNG, WEBP or HEIC).', 'attachment');
    if (title.length > 120) throw new ServiceError('Keep the title under 120 characters.', 'title');
    if (description.length > 2000) throw new ServiceError('Keep the description under 2,000 characters.', 'description');
    const student = findOrThrow(db.students, input.studentId, 'Student');
    const alloc = activeAllocationOf(db, student.id);
    const now = nowISO();
    const seq = db.complaints.reduce((m, c) => Math.max(m, Number(c.code.replace(/\D/g, '')) || 0), 2400) + 1;
    const complaint: Complaint = {
      id: uid('cmp'),
      code: `CMP-${seq}`,
      studentId: student.id,
      roomId: alloc?.roomId ?? null,
      title,
      description,
      category: input.category,
      priority: input.priority,
      status: 'submitted',
      assignedStaffId: null,
      attachmentName: input.attachmentName ?? null,
      createdAt: now,
      updatedAt: now,
      timeline: [{ status: 'submitted', at: now, by: student.name }],
    };
    db.complaints.unshift(complaint);
    logActivity(db, 'Complaint raised', 'Complaint', complaint.id, `${complaint.code} · ${title}`);
    notifyStaff(db, 'complaint', 'New complaint received', `${student.name}: ${title}`, '/admin/complaints');
    return complaint;
  });
}

export function updateComplaintStatus(id: string, status: ComplaintStatus, opts: { note?: string; assignedStaffId?: string | null } = {}) {
  return commit((db) => {
    const c = findOrThrow(db.complaints, id, 'Complaint');
    if (c.status === status && opts.assignedStaffId === undefined) throw new ServiceError(`Complaint is already ${COMPLAINT_STATUS[status].label.toLowerCase()}.`);
    if (c.status !== status && !nextStatuses(c.status).includes(status)) {
      throw new ServiceError(`Cannot move from ${COMPLAINT_STATUS[c.status].label} to ${COMPLAINT_STATUS[status].label}.`);
    }
    if (status === 'assigned' && !(opts.assignedStaffId ?? c.assignedStaffId)) throw new ServiceError('Choose a staff member to assign.', 'assignedStaffId');
    const actor = currentActor();
    if (opts.assignedStaffId !== undefined) c.assignedStaffId = opts.assignedStaffId;
    const staffName = db.staff.find((s) => s.id === c.assignedStaffId)?.name;
    const now = nowISO();
    if (c.status !== status) {
      c.status = status;
      c.timeline.push({
        status,
        at: now,
        by: actor.name,
        note: opts.note?.trim() || (status === 'assigned' && staffName ? `Assigned to ${staffName}` : undefined),
      });
    }
    c.updatedAt = now;
    if (status === 'resolved' || status === 'confirmed') {
      // Close any maintenance task raised for this complaint.
      for (const t of db.maintenance) {
        if (t.complaintId === c.id && t.status !== 'completed') {
          t.status = 'completed';
          t.completedAt = now;
          logActivity(db, 'Maintenance completed', 'Maintenance', t.id, `${t.code} closed with ${c.code}`);
        }
      }
    }
    logActivity(db, 'Complaint updated', 'Complaint', c.id, `${c.code} → ${COMPLAINT_STATUS[status].label}${staffName && status === 'assigned' ? ` (${staffName})` : ''}`);
    const message =
      status === 'resolved'
        ? `${c.code} has been resolved. Please confirm or reopen it.`
        : status === 'assigned'
          ? `${c.code} has been assigned to ${staffName ?? 'our staff'}.`
          : `${c.code} is now ${COMPLAINT_STATUS[status].label.toLowerCase()}.`;
    notifyStudent(db, c.studentId, 'complaint', `Complaint ${COMPLAINT_STATUS[status].label.toLowerCase()}`, message, '/student/complaints');
    return c;
  });
}

export function confirmComplaint(id: string) {
  return commit((db) => {
    const c = findOrThrow(db.complaints, id, 'Complaint');
    if (c.status !== 'resolved') throw new ServiceError('Only resolved complaints can be confirmed.');
    const actor = currentActor();
    c.status = 'confirmed';
    c.updatedAt = nowISO();
    c.timeline.push({ status: 'confirmed', at: c.updatedAt, by: actor.name, note: 'Student confirmed the fix.' });
    logActivity(db, 'Complaint confirmed', 'Complaint', c.id, c.code);
    return c;
  });
}

export function reopenComplaint(id: string, reason: string) {
  return commit((db) => {
    const c = findOrThrow(db.complaints, id, 'Complaint');
    if (c.status !== 'resolved') throw new ServiceError('Only a resolved complaint can be reopened.');
    const note = required(reason, 'Reason', 'reason');
    const actor = currentActor();
    c.status = 'reopened';
    c.updatedAt = nowISO();
    c.timeline.push({ status: 'reopened', at: c.updatedAt, by: actor.name, note });
    logActivity(db, 'Complaint reopened', 'Complaint', c.id, `${c.code}: ${note}`);
    notifyStaff(db, 'complaint', 'Complaint reopened', `${c.code} was reopened by the student.`, '/admin/complaints');
    return c;
  });
}

export function deleteComplaint(id: string) {
  return commit((db) => {
    const c = findOrThrow(db.complaints, id, 'Complaint');
    db.complaints = db.complaints.filter((x) => x.id !== id);
    logActivity(db, 'Complaint deleted', 'Complaint', id, c.code);
  });
}
