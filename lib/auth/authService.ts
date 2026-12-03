import { commit, getDb, setSession } from '../store/store';
import type { Role, Session, User } from '../types';
import { nowISO, uid } from '../utils';
import { ServiceError } from '../services/core';

/**
 * DEMO AUTHENTICATION.
 * Credentials live in the bundled demo dataset and the session is kept in
 * localStorage. This is intentionally not production auth — Supabase Auth
 * (with RLS on every table) replaces it in the next phase.
 */

export interface DemoAccount {
  role: Role;
  label: string;
  email: string;
  password: string;
  description: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  { role: 'student', label: 'Student', email: 'raj.kumar@demo.vjit.local', password: 'demo123', description: 'Raj Kumar · IT · Room B-203' },
  { role: 'admin', label: 'Admin', email: 'admin@demo.vjit.local', password: 'admin123', description: 'Full hostel administration' },
  { role: 'warden', label: 'Warden', email: 'warden@demo.vjit.local', password: 'warden123', description: 'Students, rooms, leave & complaints' },
  { role: 'mess_manager', label: 'Mess Manager', email: 'mess@demo.vjit.local', password: 'mess123', description: 'Menu, meal timings & feedback' },
];

export const MORE_DEMO_ACCOUNTS: DemoAccount[] = [
  { role: 'student', label: 'Student', email: 'prem.kumar@demo.vjit.local', password: 'demo123', description: 'Prem Kumar · CSE · Room A-108' },
  { role: 'student', label: 'Student', email: 'sai.kiran@demo.vjit.local', password: 'demo123', description: 'Sai Kiran · ECE · Room C-304' },
  { role: 'super_admin', label: 'Super Admin', email: 'superadmin@demo.vjit.local', password: 'super123', description: 'Everything, including settings' },
  { role: 'assistant_warden', label: 'Assistant Warden', email: 'asst.warden@demo.vjit.local', password: 'warden123', description: 'Night-shift warden duties' },
  { role: 'maintenance_manager', label: 'Maintenance', email: 'maintenance@demo.vjit.local', password: 'maint123', description: 'Maintenance tasks & rooms' },
  { role: 'accountant', label: 'Accountant', email: 'accounts@demo.vjit.local', password: 'accounts123', description: 'Fees, payments & reports' },
];

function startSession(user: User): Session {
  const session: Session = {
    userId: user.id,
    role: user.role,
    name: user.name,
    email: user.email,
    studentId: user.studentId,
    staffId: user.staffId,
    startedAt: nowISO(),
  };
  setSession(session);
  commit((db) => {
    db.activity.unshift({
      id: uid('act'),
      actorName: user.name,
      actorRole: user.role,
      action: 'Signed in',
      entity: 'Session',
      entityId: user.id,
      details: `Demo sign-in as ${user.role.replace('_', ' ')}`,
      at: nowISO(),
    });
  });
  return session;
}

export function signIn(email: string, password: string): Session {
  const e = email.trim().toLowerCase();
  if (!e) throw new ServiceError('Enter your email address.', 'email');
  if (!password) throw new ServiceError('Enter your password.', 'password');
  const user = getDb().users.find((u) => u.email.toLowerCase() === e);
  if (!user || user.password !== password) throw new ServiceError('Email or password is incorrect.', 'password');
  if (!user.active) throw new ServiceError('This account is inactive. Contact the hostel office.', 'email');
  return startSession(user);
}

export function signInAs(email: string): Session {
  const user = getDb().users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) throw new ServiceError('Demo account not found. Try resetting the demo data.');
  if (!user.active) throw new ServiceError('This demo account has been deactivated. Reset the demo data to restore it.');
  return startSession(user);
}

export function signOut() {
  setSession(null);
}
