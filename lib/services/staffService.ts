import { STAFF_ROLE_LABEL } from '../labels';
import { commit } from '../store/store';
import type { Staff } from '../types';
import { todayKey, uid } from '../utils';
import { findOrThrow, isEmail, isPhone, logActivity, required, ServiceError } from './core';

export type StaffInput = Omit<Staff, 'id' | 'joinedAt' | 'status'>;

export function saveStaff(input: StaffInput & { id?: string }) {
  return commit((db) => {
    required(input.name, 'Name', 'name');
    required(input.phone, 'Phone', 'phone');
    if (!isPhone(input.phone)) throw new ServiceError('Enter a valid phone number.', 'phone');
    if (input.email && !isEmail(input.email)) throw new ServiceError('Enter a valid email address.', 'email');
    const email = input.email?.trim().toLowerCase();
    if (email && db.staff.some((s) => s.email?.toLowerCase() === email && s.id !== input.id)) throw new ServiceError('Another staff member already uses this email.', 'email');
    const digits = input.phone.replace(/\D/g, '').slice(-10);
    if (db.staff.some((s) => s.phone.replace(/\D/g, '').slice(-10) === digits && s.id !== input.id)) throw new ServiceError('Another staff member already uses this phone number.', 'phone');
    if (input.id) {
      const s = findOrThrow(db.staff, input.id, 'Staff member');
      Object.assign(s, input);
      logActivity(db, 'Staff updated', 'Staff', s.id, `${s.name} · ${STAFF_ROLE_LABEL[s.role]}`);
      return s;
    }
    const s: Staff = { ...input, id: uid('st'), status: 'active', joinedAt: todayKey() };
    db.staff.push(s);
    logActivity(db, 'Staff added', 'Staff', s.id, `${s.name} · ${STAFF_ROLE_LABEL[s.role]}`);
    return s;
  });
}

export function toggleStaff(id: string) {
  return commit((db) => {
    const s = findOrThrow(db.staff, id, 'Staff member');
    if (s.status === 'active') {
      const hostel = db.hostels.find((h) => h.wardenId === s.id);
      if (hostel) throw new ServiceError(`${s.name} is the warden of ${hostel.name}. Assign another warden in Hostels first.`);
    }
    s.status = s.status === 'active' ? 'inactive' : 'active';
    // A deactivated staff member can no longer sign in.
    const user = db.users.find((u) => u.staffId === s.id);
    if (user) user.active = s.status === 'active';
    logActivity(db, s.status === 'active' ? 'Staff reactivated' : 'Staff deactivated', 'Staff', id, s.name);
    return s;
  });
}
