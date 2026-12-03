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
    s.status = s.status === 'active' ? 'inactive' : 'active';
    logActivity(db, s.status === 'active' ? 'Staff reactivated' : 'Staff deactivated', 'Staff', id, s.name);
    return s;
  });
}
