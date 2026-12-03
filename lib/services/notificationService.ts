import { commit } from '../store/store';
import type { Database, Session } from '../types';

/**
 * Recipients are a user id, or a group: "staff" (every non-student account),
 * "students", "boys" or "girls". Read state is tracked per user.
 */
export function recipientsFor(db: Database, session: Session) {
  if (session.role !== 'student') return new Set([session.userId, 'staff']);
  const student = db.students.find((s) => s.id === session.studentId);
  return new Set([session.userId, 'students', student?.gender === 'female' ? 'girls' : 'boys']);
}

export function notificationsFor(db: Database, session: Session | null) {
  if (!session) return [];
  const mine = recipientsFor(db, session);
  return db.notifications.filter((n) => mine.has(n.recipient)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function unreadCount(db: Database, session: Session | null) {
  if (!session) return 0;
  return notificationsFor(db, session).filter((n) => !n.readBy.includes(session.userId)).length;
}

export function markRead(id: string, userId: string) {
  commit((db) => {
    const n = db.notifications.find((x) => x.id === id);
    if (n && !n.readBy.includes(userId)) n.readBy.push(userId);
  });
}

export function markAllRead(session: Session) {
  commit((db) => {
    for (const n of notificationsFor(db, session)) if (!n.readBy.includes(session.userId)) n.readBy.push(session.userId);
  });
}
