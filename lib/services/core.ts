import { getSession } from '../store/store';
import type { ActivityEntry, AppNotification, Database, Role } from '../types';
import { nowISO, uid } from '../utils';

/** A user-facing validation/business-rule error. Message is safe to show. */
export class ServiceError extends Error {
  field?: string;
  constructor(message: string, field?: string) {
    super(message);
    this.name = 'ServiceError';
    this.field = field;
  }
}

export function errorMessage(err: unknown) {
  if (err instanceof ServiceError) return err.message;
  console.error(err);
  return 'Something went wrong. Please try again.';
}

export function required(value: string | undefined | null, label: string, field?: string) {
  const v = (value ?? '').trim();
  if (!v) throw new ServiceError(`${label} is required.`, field);
  return v;
}

export function assertDateOrder(start: string, end: string, label = 'End date') {
  if (!start || !end) return;
  if (end < start) throw new ServiceError(`${label} cannot be before the start date.`, 'endDate');
}

export function isEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}

export function isPhone(v: string) {
  return v.replace(/[^\d]/g, '').length >= 10;
}

export interface Actor {
  userId: string;
  name: string;
  role: Role | 'system';
  studentId?: string;
}

export function currentActor(): Actor {
  const s = getSession();
  if (!s) return { userId: 'system', name: 'System', role: 'system' };
  return { userId: s.userId, name: s.name, role: s.role, studentId: s.studentId };
}

export function logActivity(db: Database, action: string, entity: string, entityId: string | null, details: string) {
  const actor = currentActor();
  const entry: ActivityEntry = {
    id: uid('act'),
    actorName: actor.name,
    actorRole: actor.role,
    action,
    entity,
    entityId,
    details,
    at: nowISO(),
  };
  db.activity.unshift(entry);
  if (db.activity.length > 400) db.activity.length = 400;
}

export function notify(
  db: Database,
  recipient: string,
  kind: AppNotification['kind'],
  title: string,
  body: string,
  link: string,
) {
  db.notifications.unshift({ id: uid('ntf'), recipient, kind, title, body, link, readBy: [], createdAt: nowISO() });
  if (db.notifications.length > 500) db.notifications.length = 500;
}

/** Notify the student account linked to a student record. */
export function notifyStudent(db: Database, studentId: string, kind: AppNotification['kind'], title: string, body: string, link: string) {
  const user = db.users.find((u) => u.studentId === studentId);
  if (user) notify(db, user.id, kind, title, body, link);
}

export function notifyStaff(db: Database, kind: AppNotification['kind'], title: string, body: string, link: string) {
  notify(db, 'staff', kind, title, body, link);
}

export function findOrThrow<T extends { id: string }>(items: T[], id: string, label: string): T {
  const item = items.find((i) => i.id === id);
  if (!item) throw new ServiceError(`${label} not found. It may have been removed.`);
  return item;
}
