import { commit, getDb } from '../store/store';
import type { Allocation, Bed, Database, Room, RoomStatus, RoomStatusOverride, Student } from '../types';
import { pct, uid } from '../utils';
import { findOrThrow, logActivity, required, ServiceError } from './core';

export interface Occupancy {
  capacity: number;
  occupied: number;
  available: number;
  percent: number;
}

/** Index of active allocations, for fast lookups in large tables. */
export function activeAllocations(db: Database) {
  const byBed = new Map<string, Allocation>();
  const byStudent = new Map<string, Allocation>();
  const byRoom = new Map<string, Allocation[]>();
  for (const a of db.allocations) {
    if (a.status !== 'active') continue;
    byBed.set(a.bedId, a);
    byStudent.set(a.studentId, a);
    const list = byRoom.get(a.roomId) ?? [];
    list.push(a);
    byRoom.set(a.roomId, list);
  }
  return { byBed, byStudent, byRoom };
}

export function bedsOf(db: Database, roomId: string): Bed[] {
  return db.beds.filter((b) => b.roomId === roomId).sort((a, b) => a.label.localeCompare(b.label));
}

export function roomOccupancy(db: Database, room: Room, index = activeAllocations(db)): Occupancy {
  const capacity = db.beds.filter((b) => b.roomId === room.id).length;
  const occupied = index.byRoom.get(room.id)?.length ?? 0;
  return { capacity, occupied, available: Math.max(0, capacity - occupied), percent: pct(occupied, capacity) };
}

/** Derived status: explicit overrides win, otherwise computed from occupancy. */
export function roomStatus(db: Database, room: Room, index = activeAllocations(db)): RoomStatus {
  if (room.statusOverride) return room.statusOverride;
  const o = roomOccupancy(db, room, index);
  if (o.occupied === 0) return 'available';
  if (o.occupied >= o.capacity) return 'full';
  return 'partial';
}

export function canAllocateInto(status: RoomStatus) {
  return status === 'available' || status === 'partial';
}

export function roomLocation(db: Database, room: Room) {
  const hostel = db.hostels.find((h) => h.id === room.hostelId);
  const block = db.blocks.find((b) => b.id === room.blockId);
  const floor = db.floors.find((f) => f.id === room.floorId);
  return { hostel, block, floor };
}

export function roomOccupants(db: Database, roomId: string): { bed: Bed; student: Student | null; allocation: Allocation | null }[] {
  const index = activeAllocations(db);
  return bedsOf(db, roomId).map((bed) => {
    const allocation = index.byBed.get(bed.id) ?? null;
    const student = allocation ? db.students.find((s) => s.id === allocation.studentId) ?? null : null;
    return { bed, student, allocation };
  });
}

/** Capacity/occupancy totals that every dashboard uses. Never hardcoded. */
export function capacityStats(db: Database, filter?: (room: Room) => boolean) {
  const index = activeAllocations(db);
  let totalBeds = 0;
  let occupied = 0;
  let usableBeds = 0;
  let available = 0;
  let occupiedOutOfService = 0;
  const statusCounts: Record<RoomStatus, number> = { available: 0, partial: 0, full: 0, maintenance: 0, reserved: 0, inactive: 0 };
  const rooms = filter ? db.rooms.filter(filter) : db.rooms;
  for (const room of rooms) {
    const o = roomOccupancy(db, room, index);
    const status = roomStatus(db, room, index);
    statusCounts[status]++;
    totalBeds += o.capacity;
    occupied += o.occupied;
    if (!room.statusOverride) {
      usableBeds += o.capacity;
      available += o.available;
    } else {
      // e.g. students already living in a room later marked "reserved"
      occupiedOutOfService += o.occupied;
    }
  }
  return {
    rooms: rooms.length,
    totalBeds,
    usableBeds,
    occupied,
    available,
    blockedBeds: totalBeds - usableBeds,
    percent: pct(occupied, usableBeds + occupiedOutOfService),
    statusCounts,
  };
}

// ───────────── mutations ─────────────

export interface RoomInput {
  hostelId: string;
  blockId: string;
  floorId: string;
  number: string;
  capacity: number;
  amenities: string[];
  notes: string;
  statusOverride: RoomStatusOverride | null;
}

function validateRoom(db: Database, input: RoomInput, editingId?: string) {
  required(input.number, 'Room number', 'number');
  if (!input.hostelId || !input.blockId || !input.floorId) throw new ServiceError('Choose a hostel, block and floor.', 'floorId');
  if (!Number.isInteger(input.capacity) || input.capacity < 1 || input.capacity > 8) throw new ServiceError('Capacity must be between 1 and 8 beds.', 'capacity');
  const dup = db.rooms.find((r) => r.number.toLowerCase() === input.number.trim().toLowerCase() && r.id !== editingId);
  if (dup) throw new ServiceError(`Room ${dup.number} already exists.`, 'number');
  const block = db.blocks.find((b) => b.id === input.blockId);
  const floor = db.floors.find((f) => f.id === input.floorId);
  if (!block || block.hostelId !== input.hostelId) throw new ServiceError('That block does not belong to the chosen hostel.', 'blockId');
  if (!floor || floor.blockId !== input.blockId) throw new ServiceError('That floor does not belong to the chosen block.', 'floorId');
  if (editingId) {
    const current = db.rooms.find((r) => r.id === editingId);
    const occupied = db.allocations.some((a) => a.roomId === editingId && a.status === 'active');
    if (current && occupied && current.hostelId !== input.hostelId) {
      throw new ServiceError('Students live in this room. Transfer them before moving it to another hostel.', 'hostelId');
    }
  }
}

export function createRoom(input: RoomInput) {
  return commit((db) => {
    validateRoom(db, input);
    const id = uid('room');
    const room: Room = { id, ...input, number: input.number.trim().toUpperCase() };
    db.rooms.push(room);
    for (let i = 1; i <= input.capacity; i++) db.beds.push({ id: uid('bed'), roomId: id, label: String(i).padStart(2, '0') });
    logActivity(db, 'Room created', 'Room', id, `${room.number} with ${input.capacity} beds`);
    return room;
  });
}

export function updateRoom(roomId: string, input: RoomInput) {
  return commit((db) => {
    const room = findOrThrow(db.rooms, roomId, 'Room');
    validateRoom(db, input, roomId);
    const index = activeAllocations(db);
    const beds = bedsOf(db, roomId);
    const occupiedCount = index.byRoom.get(roomId)?.length ?? 0;

    if (input.statusOverride && occupiedCount > 0 && input.statusOverride !== room.statusOverride && input.statusOverride !== 'reserved') {
      throw new ServiceError(`Vacate the ${occupiedCount} student(s) in ${room.number} before marking it ${input.statusOverride}.`, 'statusOverride');
    }
    if (input.capacity < beds.length) {
      // Remove the highest-numbered empty beds only.
      const removable = [...beds].reverse().filter((b) => !index.byBed.has(b.id));
      const toRemove = beds.length - input.capacity;
      if (removable.length < toRemove) throw new ServiceError(`Capacity cannot go below the ${occupiedCount} occupied bed(s).`, 'capacity');
      const ids = new Set(removable.slice(0, toRemove).map((b) => b.id));
      db.beds = db.beds.filter((b) => !ids.has(b.id));
    } else if (input.capacity > beds.length) {
      const labels = new Set(beds.map((b) => b.label));
      let n = 1;
      for (let added = 0; added < input.capacity - beds.length; ) {
        const label = String(n).padStart(2, '0');
        if (!labels.has(label)) {
          db.beds.push({ id: uid('bed'), roomId, label });
          added++;
        }
        n++;
      }
    }
    const prevOverride = room.statusOverride;
    Object.assign(room, { ...input, number: input.number.trim().toUpperCase() });
    logActivity(
      db,
      prevOverride !== input.statusOverride ? 'Room status changed' : 'Room updated',
      'Room',
      roomId,
      prevOverride !== input.statusOverride ? `${room.number} → ${input.statusOverride ?? 'in service'}` : `${room.number} details updated`,
    );
    return room;
  });
}

export function setRoomOverride(roomId: string, statusOverride: RoomStatusOverride | null) {
  const room = findOrThrow(getDb().rooms, roomId, 'Room');
  return updateRoom(roomId, { ...room, statusOverride });
}

export function deleteRoom(roomId: string) {
  return commit((db) => {
    const room = findOrThrow(db.rooms, roomId, 'Room');
    const occupied = db.allocations.some((a) => a.roomId === roomId && a.status === 'active');
    if (occupied) throw new ServiceError(`${room.number} still has students. Vacate or transfer them first.`);
    db.rooms = db.rooms.filter((r) => r.id !== roomId);
    db.beds = db.beds.filter((b) => b.roomId !== roomId);
    logActivity(db, 'Room deleted', 'Room', roomId, room.number);
  });
}
