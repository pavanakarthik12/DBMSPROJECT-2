import { commit } from '../store/store';
import type { Database, Notice, Session } from '../types';
import { nowISO, todayKey, uid } from '../utils';
import { assertDateOrder, currentActor, findOrThrow, logActivity, notify, required, ServiceError } from './core';

export type NoticeInput = Omit<Notice, 'id' | 'createdAt' | 'createdBy'>;

export function isLive(n: Notice, today = todayKey()) {
  return n.status === 'published' && n.publishDate <= today && (!n.expiryDate || n.expiryDate >= today);
}

/** Notices a given viewer should see right now. */
export function visibleNotices(db: Database, session: Session | null) {
  const today = todayKey();
  let audience: Notice['audience'][] = ['all'];
  if (session?.role === 'student') {
    const student = db.students.find((s) => s.id === session.studentId);
    audience = ['all', 'students', student?.gender === 'female' ? 'girls' : 'boys'];
  } else if (session) {
    audience = ['all', 'staff', 'students', 'boys', 'girls'];
  }
  const rank = { urgent: 0, important: 1, normal: 2 } as const;
  return db.notices
    .filter((n) => isLive(n, today) && audience.includes(n.audience))
    .sort((a, b) => rank[a.priority] - rank[b.priority] || b.publishDate.localeCompare(a.publishDate));
}

function validate(input: NoticeInput) {
  required(input.title, 'Title', 'title');
  required(input.body, 'Description', 'body');
  required(input.publishDate, 'Publish date', 'publishDate');
  if (input.expiryDate) assertDateOrder(input.publishDate, input.expiryDate, 'Expiry date');
}

function announce(db: Database, notice: Notice) {
  if (!isLive(notice)) return;
  if (notice.audience === 'staff') {
    notify(db, 'staff', 'notice', `New notice: ${notice.title}`, notice.body.slice(0, 120), '/admin/notices');
    return;
  }
  const group = notice.audience === 'boys' || notice.audience === 'girls' ? notice.audience : 'students';
  notify(db, group, 'notice', `New notice: ${notice.title}`, notice.body.slice(0, 120), '/student/notices');
}

export function saveNotice(input: NoticeInput & { id?: string }) {
  return commit((db) => {
    validate(input);
    const actor = currentActor();
    if (input.id) {
      const n = findOrThrow(db.notices, input.id, 'Notice');
      const wasLive = isLive(n);
      Object.assign(n, { ...input, title: input.title.trim(), body: input.body.trim() });
      logActivity(db, 'Notice updated', 'Notice', n.id, n.title);
      if (!wasLive) announce(db, n);
      return n;
    }
    const n: Notice = { ...input, id: uid('nt'), title: input.title.trim(), body: input.body.trim(), createdBy: actor.name, createdAt: nowISO() };
    db.notices.unshift(n);
    logActivity(db, n.status === 'published' ? 'Notice published' : 'Notice drafted', 'Notice', n.id, n.title);
    announce(db, n);
    return n;
  });
}

export function setNoticeStatus(id: string, status: Notice['status']) {
  return commit((db) => {
    const n = findOrThrow(db.notices, id, 'Notice');
    if (n.status === status) throw new ServiceError(`Notice is already ${status}.`);
    const wasLive = isLive(n);
    n.status = status;
    if (status === 'published' && n.publishDate > todayKey()) n.publishDate = todayKey();
    logActivity(db, status === 'published' ? 'Notice published' : status === 'archived' ? 'Notice archived' : 'Notice unpublished', 'Notice', id, n.title);
    if (!wasLive) announce(db, n);
    return n;
  });
}

export function deleteNotice(id: string) {
  return commit((db) => {
    const n = findOrThrow(db.notices, id, 'Notice');
    db.notices = db.notices.filter((x) => x.id !== id);
    logActivity(db, 'Notice deleted', 'Notice', id, n.title);
  });
}
