import { commit } from '../store/store';
import type { Database } from '../types';
import { todayKey, uid } from '../utils';
import { currentActor, findOrThrow, logActivity, notifyStudent, ServiceError } from './core';
import { activeAllocations, canAllocateInto, roomStatus } from './roomService';

export function activeAllocationOf(db: Database, studentId: string) {
  return db.allocations.find((a) => a.studentId === studentId && a.status === 'active') ?? null;
}

/** Beds that can receive a new allocation, honouring hostel gender and room status. */
export function availableBeds(db: Database, opts: { studentId?: string; hostelId?: string; blockId?: string; floorId?: string } = {}) {
  const index = activeAllocations(db);
  const student = opts.studentId ? db.students.find((s) => s.id === opts.studentId) : undefined;
  const allowedHostel = student ? db.hostels.find((h) => h.type === (student.gender === 'female' ? 'girls' : 'boys'))?.id : undefined;
  return db.beds.filter((bed) => {
    if (index.byBed.has(bed.id)) return false;
    const room = db.rooms.find((r) => r.id === bed.roomId);
    if (!room) return false;
    if (!canAllocateInto(roomStatus(db, room, index))) return false;
    if (allowedHostel && room.hostelId !== allowedHostel) return false;
    if (opts.hostelId && room.hostelId !== opts.hostelId) return false;
    if (opts.blockId && room.blockId !== opts.blockId) return false;
    if (opts.floorId && room.floorId !== opts.floorId) return false;
    return true;
  });
}

function validateDate(date: string, notBefore?: string, label = 'The date') {
  if (date > todayKey()) throw new ServiceError(`${label} cannot be in the future.`, 'date');
  if (notBefore && date < notBefore) throw new ServiceError(`${label} cannot be before the current allocation started (${notBefore}).`, 'date');
}

function validateTarget(db: Database, studentId: string, bedId: string) {
  const student = findOrThrow(db.students, studentId, 'Student');
  if (student.status !== 'active') throw new ServiceError(`${student.name} is inactive and cannot be allocated a room.`);
  const bed = findOrThrow(db.beds, bedId, 'Bed');
  const room = findOrThrow(db.rooms, bed.roomId, 'Room');
  const index = activeAllocations(db);
  const status = roomStatus(db, room, index);
  if (status === 'maintenance') throw new ServiceError(`${room.number} is under maintenance and cannot receive new allocations.`, 'bedId');
  if (status === 'inactive') throw new ServiceError(`${room.number} is inactive.`, 'bedId');
  if (status === 'reserved') throw new ServiceError(`${room.number} is reserved. Release the reservation in Rooms first.`, 'bedId');
  if (status === 'full') throw new ServiceError(`${room.number} is already full.`, 'bedId');
  const occupant = index.byBed.get(bedId);
  if (occupant) {
    const other = db.students.find((s) => s.id === occupant.studentId);
    throw new ServiceError(`Bed ${bed.label} in ${room.number} is already assigned to ${other?.name ?? 'another student'}.`, 'bedId');
  }
  const hostel = db.hostels.find((h) => h.id === room.hostelId);
  if (hostel && ((hostel.type === 'girls') !== (student.gender === 'female'))) {
    throw new ServiceError(`${student.name} cannot be placed in ${hostel.name}.`, 'bedId');
  }
  return { student, bed, room };
}

export function allocateRoom(input: { studentId: string; bedId: string; startDate?: string; reason?: string }) {
  return commit((db) => {
    if (activeAllocationOf(db, input.studentId)) {
      throw new ServiceError('This student already has an active room. Use Transfer instead.', 'studentId');
    }
    const { student, bed, room } = validateTarget(db, input.studentId, input.bedId);
    const actor = currentActor();
    const date = input.startDate || todayKey();
    const lastEnd = db.allocations.filter((a) => a.studentId === student.id && a.endDate).map((a) => a.endDate!).sort().pop();
    validateDate(date, lastEnd, 'Allocation date');
    db.allocations.push({ id: uid('alc'), studentId: student.id, roomId: room.id, bedId: bed.id, startDate: date, endDate: null, status: 'active', allocatedBy: actor.name });
    db.roomHistory.push({
      id: uid('rh'),
      studentId: student.id,
      kind: 'allocated',
      fromRoomId: null,
      fromBedId: null,
      toRoomId: room.id,
      toBedId: bed.id,
      date,
      reason: input.reason?.trim() || 'Room allocation',
      changedBy: actor.name,
    });
    logActivity(db, 'Room allocated', 'Allocation', student.id, `${student.name} → ${room.number}, Bed ${bed.label}`);
    notifyStudent(db, student.id, 'room', 'Room allocated', `You have been allocated ${room.number}, Bed ${bed.label}.`, '/student/hostel');
    return { student, room, bed };
  });
}

export function transferRoom(input: { studentId: string; bedId: string; reason: string; date?: string }) {
  return commit((db) => {
    const current = activeAllocationOf(db, input.studentId);
    if (!current) throw new ServiceError('This student has no active room to transfer from. Allocate a room instead.');
    if (!input.reason?.trim()) throw new ServiceError('Please give a reason for the transfer.', 'reason');
    if (current.bedId === input.bedId) throw new ServiceError('The student is already in this bed.', 'bedId');
    const { student, bed, room } = validateTarget(db, input.studentId, input.bedId);
    const fromRoom = db.rooms.find((r) => r.id === current.roomId);
    const fromBed = db.beds.find((b) => b.id === current.bedId);
    const actor = currentActor();
    const date = input.date || todayKey();
    validateDate(date, current.startDate, 'Transfer date');
    current.status = 'transferred';
    current.endDate = date;
    db.allocations.push({ id: uid('alc'), studentId: student.id, roomId: room.id, bedId: bed.id, startDate: date, endDate: null, status: 'active', allocatedBy: actor.name });
    db.roomHistory.push({
      id: uid('rh'),
      studentId: student.id,
      kind: 'transferred',
      fromRoomId: current.roomId,
      fromBedId: current.bedId,
      toRoomId: room.id,
      toBedId: bed.id,
      date,
      reason: input.reason.trim(),
      changedBy: actor.name,
    });
    logActivity(db, 'Room transferred', 'Allocation', student.id, `${student.name}: ${fromRoom?.number} → ${room.number}, Bed ${bed.label}`);
    notifyStudent(
      db,
      student.id,
      'room',
      'Room transfer completed',
      `You have moved from ${fromRoom?.number ?? '—'} (Bed ${fromBed?.label ?? '—'}) to ${room.number}, Bed ${bed.label}.`,
      '/student/hostel',
    );
    return { student, room, bed, fromRoom };
  });
}

export function vacateRoom(input: { studentId: string; reason: string; date?: string }) {
  return commit((db) => {
    const current = activeAllocationOf(db, input.studentId);
    if (!current) throw new ServiceError('This student does not have an active room.');
    if (!input.reason?.trim()) throw new ServiceError('Please give a reason for vacating.', 'reason');
    const student = findOrThrow(db.students, input.studentId, 'Student');
    const room = db.rooms.find((r) => r.id === current.roomId);
    const actor = currentActor();
    const date = input.date || todayKey();
    validateDate(date, current.startDate, 'Vacating date');
    current.status = 'vacated';
    current.endDate = date;
    db.roomHistory.push({
      id: uid('rh'),
      studentId: student.id,
      kind: 'vacated',
      fromRoomId: current.roomId,
      fromBedId: current.bedId,
      toRoomId: null,
      toBedId: null,
      date,
      reason: input.reason.trim(),
      changedBy: actor.name,
    });
    logActivity(db, 'Room vacated', 'Allocation', student.id, `${student.name} vacated ${room?.number}`);
    notifyStudent(db, student.id, 'room', 'Room vacated', `Your allocation in ${room?.number} has ended.`, '/student/hostel');
    return { student, room };
  });
}
