import { LEAVE_TYPE, PAYMENT_TYPE } from '../labels';
import type { Database } from '../types';
import { formatINR } from '../utils';
import { activeAllocations } from './roomService';
import { outstanding } from './paymentService';

export interface SearchResult {
  id: string;
  group: 'Students' | 'Rooms' | 'Complaints' | 'Leave' | 'Payments' | 'Staff' | 'Hostels';
  title: string;
  subtitle: string;
  href: string;
}

const match = (q: string, ...values: (string | number | undefined | null)[]) => values.some((v) => v != null && String(v).toLowerCase().includes(q));

/** Global admin search across every entity. */
export function globalSearch(db: Database, raw: string, limitPerGroup = 6): SearchResult[] {
  const q = raw.trim().toLowerCase();
  if (q.length < 2) return [];
  const index = activeAllocations(db);
  const roomNo = (roomId?: string) => db.rooms.find((r) => r.id === roomId)?.number;
  const studentById = new Map(db.students.map((s) => [s.id, s]));
  const out: SearchResult[] = [];
  const push = (list: SearchResult[]) => out.push(...list.slice(0, limitPerGroup));

  push(
    db.students
      .filter((s) => {
        const room = roomNo(index.byStudent.get(s.id)?.roomId);
        const hostel = db.hostels.find((h) => h.id === db.rooms.find((r) => r.number === room)?.hostelId)?.name;
        return match(q, s.name, s.code, s.rollNumber, s.email, s.phone, s.department, s.deptCode, room, hostel);
      })
      .map((s) => ({
        id: s.id,
        group: 'Students' as const,
        title: s.name,
        subtitle: `${s.code} · ${s.deptCode} · ${roomNo(index.byStudent.get(s.id)?.roomId) ?? 'No room'}`,
        href: `/admin/students/${s.id}`,
      })),
  );
  push(
    db.rooms
      .filter((r) => match(q, r.number, db.hostels.find((h) => h.id === r.hostelId)?.name))
      .map((r) => ({
        id: r.id,
        group: 'Rooms' as const,
        title: `Room ${r.number}`,
        subtitle: `${db.hostels.find((h) => h.id === r.hostelId)?.name} · ${index.byRoom.get(r.id)?.length ?? 0}/${db.beds.filter((b) => b.roomId === r.id).length} occupied`,
        href: `/admin/rooms?room=${r.id}`,
      })),
  );
  push(
    db.hostels
      .filter((h) => match(q, h.name, h.code))
      .map((h) => ({ id: h.id, group: 'Hostels' as const, title: h.name, subtitle: h.code, href: '/admin/hostels' })),
  );
  push(
    db.complaints
      .filter((c) => match(q, c.code, c.title, c.category, studentById.get(c.studentId)?.name))
      .map((c) => ({ id: c.id, group: 'Complaints' as const, title: `${c.code} · ${c.title}`, subtitle: `${studentById.get(c.studentId)?.name} · ${c.status.replace('_', ' ')}`, href: `/admin/complaints?id=${c.id}` })),
  );
  push(
    db.leaves
      .filter((l) => match(q, l.code, l.destination, LEAVE_TYPE[l.type], studentById.get(l.studentId)?.name))
      .map((l) => ({ id: l.id, group: 'Leave' as const, title: `${l.code} · ${LEAVE_TYPE[l.type]}`, subtitle: `${studentById.get(l.studentId)?.name} · ${l.status}`, href: `/admin/leave?id=${l.id}` })),
  );
  push(
    db.payments
      .filter((p) => match(q, p.title, PAYMENT_TYPE[p.type], studentById.get(p.studentId)?.name, ...p.transactions.map((t) => t.reference)))
      .map((p) => ({ id: p.id, group: 'Payments' as const, title: p.title, subtitle: `${studentById.get(p.studentId)?.name} · ${formatINR(outstanding(p))} due`, href: `/admin/payments?q=${encodeURIComponent(studentById.get(p.studentId)?.code ?? '')}` })),
  );
  push(
    db.staff
      .filter((s) => match(q, s.name, s.role, s.phone, s.email))
      .map((s) => ({ id: s.id, group: 'Staff' as const, title: s.name, subtitle: s.role.replace('_', ' '), href: '/admin/staff' })),
  );
  return out;
}
