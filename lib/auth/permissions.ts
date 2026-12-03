import type { Role } from '../types';

export type AdminModule =
  | 'dashboard'
  | 'students'
  | 'hostels'
  | 'rooms'
  | 'allocations'
  | 'complaints'
  | 'leave'
  | 'food'
  | 'maintenance'
  | 'payments'
  | 'notices'
  | 'staff'
  | 'reports'
  | 'activity'
  | 'settings'
  | 'help';

const ALL_STAFF: Role[] = ['admin', 'super_admin', 'warden', 'assistant_warden', 'mess_manager', 'maintenance_manager', 'accountant'];
const ADMINS: Role[] = ['admin', 'super_admin'];
const WARDENS: Role[] = ['warden', 'assistant_warden'];

/** Which roles may open each admin module. Mirrors the RLS policies planned for Supabase. */
export const MODULE_ACCESS: Record<AdminModule, Role[]> = {
  dashboard: ALL_STAFF,
  students: [...ADMINS, ...WARDENS, 'accountant'],
  hostels: [...ADMINS, 'warden'],
  rooms: [...ADMINS, ...WARDENS, 'maintenance_manager'],
  allocations: [...ADMINS, ...WARDENS],
  complaints: [...ADMINS, ...WARDENS, 'maintenance_manager', 'mess_manager'],
  leave: [...ADMINS, ...WARDENS],
  food: [...ADMINS, 'warden', 'mess_manager'],
  maintenance: [...ADMINS, ...WARDENS, 'maintenance_manager'],
  payments: [...ADMINS, 'accountant'],
  notices: [...ADMINS, ...WARDENS, 'mess_manager', 'maintenance_manager', 'accountant'],
  staff: [...ADMINS, 'warden'],
  reports: [...ADMINS, 'warden', 'accountant', 'mess_manager'],
  activity: [...ADMINS, 'warden'],
  settings: ADMINS,
  help: ALL_STAFF,
};

export function canAccess(role: Role | undefined, module: AdminModule) {
  return !!role && MODULE_ACCESS[module].includes(role);
}

export function isStaffRole(role: Role | undefined) {
  return !!role && role !== 'student';
}

export function homeFor(role: Role) {
  return role === 'student' ? '/student' : '/admin';
}
