'use client';

import { useState } from 'react';
import { useCurrentStudent } from '@/components/portal/useCurrent';
import { NoticeList } from '@/components/shared/Bits';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Data';
import { PageHeader } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { visibleNotices } from '@/lib/services/noticeService';
import { markAllRead, markRead, notificationsFor } from '@/lib/services/notificationService';
import { cn, formatDateTime } from '@/lib/utils';
import Link from 'next/link';

export default function StudentNoticesPage() {
  const { db, session } = useCurrentStudent();
  const [tab, setTab] = useState<'notices' | 'notifications'>('notices');
  const notices = visibleNotices(db, session);
  const notifications = notificationsFor(db, session);
  const unread = session ? notifications.filter((n) => !n.readBy.includes(session.userId)).length : 0;

  return (
    <>
      <PageHeader title="Notices & notifications" description="Announcements from the hostel office and updates on your own requests." />
      <section className="card">
        <div className="flex items-end justify-between gap-3 px-4">
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'notices', label: 'Notices', count: notices.length },
              { value: 'notifications', label: 'Notifications', count: unread },
            ]}
          />
          {tab === 'notifications' && unread > 0 && session && (
            <Button size="sm" variant="ghost" className="mb-1.5" onClick={() => markAllRead(session)}>
              Mark all read
            </Button>
          )}
        </div>
        {tab === 'notices' ? (
          <NoticeList notices={notices} />
        ) : notifications.length ? (
          <ul className="divide-y divide-paper-100">
            {notifications.map((n) => {
              const isUnread = session ? !n.readBy.includes(session.userId) : false;
              return (
                <li key={n.id}>
                  <Link href={n.link} onClick={() => session && markRead(n.id, session.userId)} className={cn('flex gap-3 px-5 py-4 hover:bg-paper', isUnread && 'bg-brand-50/40')}>
                    <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', isUnread ? 'bg-brand-600' : 'bg-paper-300')} aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className={cn('block text-sm', isUnread ? 'font-semibold' : 'font-medium')}>{n.title}</span>
                      <span className="block text-sm text-ink-600">{n.body}</span>
                      <span className="mt-1 block text-xs text-ink-400">{formatDateTime(n.createdAt)}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState art="bell" title="No notifications" description="Updates about your complaints, leave and payments appear here." />
        )}
      </section>
    </>
  );
}
