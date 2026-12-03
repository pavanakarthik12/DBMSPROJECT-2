import { commit } from '../store/store';
import type { Database, Hostel } from '../types';
import { uid } from '../utils';
import { findOrThrow, logActivity, required, ServiceError } from './core';
import { capacityStats } from './roomService';

export function hostelSummary(db: Database, hostelId: string) {
  const hostel = db.hostels.find((h) => h.id === hostelId);
  const blocks = db.blocks.filter((b) => b.hostelId === hostelId);
  const stats = capacityStats(db, (r) => r.hostelId === hostelId);
  const warden = db.staff.find((s) => s.id === hostel?.wardenId);
  return { hostel, blocks, stats, warden };
}

export function blockSummary(db: Database, blockId: string) {
  const floors = db.floors.filter((f) => f.blockId === blockId).sort((a, b) => a.number - b.number);
  const stats = capacityStats(db, (r) => r.blockId === blockId);
  return { floors, stats };
}

export function saveHostel(input: Omit<Hostel, 'id'> & { id?: string }) {
  return commit((db) => {
    required(input.name, 'Hostel name', 'name');
    required(input.code, 'Hostel code', 'code');
    const code = input.code.trim().toUpperCase();
    if (db.hostels.some((h) => h.code === code && h.id !== input.id)) throw new ServiceError(`Code ${code} is already used.`, 'code');
    if (input.id) {
      const h = findOrThrow(db.hostels, input.id, 'Hostel');
      if (h.type !== input.type && db.allocations.some((a) => a.status === 'active' && db.rooms.find((r) => r.id === a.roomId)?.hostelId === h.id)) {
        throw new ServiceError(`Students live in ${h.name}. It cannot change between boys and girls while occupied.`, 'type');
      }
      Object.assign(h, { ...input, code });
      logActivity(db, 'Hostel updated', 'Hostel', h.id, h.name);
      return h;
    }
    const h: Hostel = { ...input, id: uid('h'), code };
    db.hostels.push(h);
    logActivity(db, 'Hostel created', 'Hostel', h.id, h.name);
    return h;
  });
}

export function saveBlock(input: { id?: string; hostelId: string; name: string; code: string }) {
  return commit((db) => {
    required(input.name, 'Block name', 'name');
    required(input.code, 'Block code', 'code');
    findOrThrow(db.hostels, input.hostelId, 'Hostel');
    const code = input.code.trim().toUpperCase();
    if (db.blocks.some((b) => b.code === code && b.id !== input.id)) throw new ServiceError(`Block code ${code} is already used.`, 'code');
    if (input.id) {
      const b = findOrThrow(db.blocks, input.id, 'Block');
      if (b.hostelId !== input.hostelId && db.rooms.some((r) => r.blockId === b.id)) {
        throw new ServiceError(`${b.name} has rooms. Move or remove them before assigning the block to another hostel.`, 'hostelId');
      }
      Object.assign(b, { ...input, code });
      logActivity(db, 'Block updated', 'Block', b.id, b.name);
      return b;
    }
    const b = { id: uid('blk'), hostelId: input.hostelId, name: input.name.trim(), code };
    db.blocks.push(b);
    logActivity(db, 'Block created', 'Block', b.id, b.name);
    return b;
  });
}

export function addFloor(blockId: string) {
  return commit((db) => {
    const block = findOrThrow(db.blocks, blockId, 'Block');
    const floors = db.floors.filter((f) => f.blockId === blockId);
    const number = floors.length ? Math.max(...floors.map((f) => f.number)) + 1 : 1;
    const floor = { id: uid('flr'), blockId, number, label: ['Ground', 'First', 'Second', 'Third', 'Fourth', 'Fifth'][number] ?? `Floor ${number}` };
    db.floors.push(floor);
    logActivity(db, 'Floor added', 'Floor', floor.id, `${block.name} — ${floor.label} floor`);
    return floor;
  });
}

export function deleteFloor(floorId: string) {
  return commit((db) => {
    const floor = findOrThrow(db.floors, floorId, 'Floor');
    if (db.rooms.some((r) => r.floorId === floorId)) throw new ServiceError('Remove the rooms on this floor first.');
    db.floors = db.floors.filter((f) => f.id !== floorId);
    logActivity(db, 'Floor removed', 'Floor', floorId, floor.label);
  });
}

export function deleteBlock(blockId: string) {
  return commit((db) => {
    const block = findOrThrow(db.blocks, blockId, 'Block');
    if (db.rooms.some((r) => r.blockId === blockId)) throw new ServiceError(`${block.name} still has rooms. Remove them first.`);
    db.blocks = db.blocks.filter((b) => b.id !== blockId);
    db.floors = db.floors.filter((f) => f.blockId !== blockId);
    logActivity(db, 'Block deleted', 'Block', blockId, block.name);
  });
}
