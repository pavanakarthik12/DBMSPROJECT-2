'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, BedDouble, CalendarCheck, ClipboardList, CreditCard, Megaphone, Settings2, Utensils, Wrench } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { markAllRead, markRead, notificationsFor } from '@/lib/services/notificationService';
import { useDb, useSession } from '@/lib/store/store';
import type { NotificationKind } from '@/lib/types';
import { cn, relativeTime } from '@/lib/utils';

const KIND_ICON: Record<NotificationKind, typeof Bell> = {
  complaint: ClipboardList,
  leave: CalendarCheck,
  notice: Megaphone,
  payment: CreditCard,
  food: Utensils,
  room: BedDouble,
  maintenance: Wrench,
  system: Settings2,
};

export function NotificationBell({ dark }: { dark?: boolean }) {
  const db = useDb();
  const session = useSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const list = notificationsFor(db, session);
  const unread = session ? list.filter((n) => !n.readBy.includes(session.userId)).length : 0;

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!session) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        aria-expanded={open}
        className={cn('relative inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors', dark ? 'text-ink-100 hover:bg-ink-700' : 'text-ink-600 hover:bg-paper-100 hover:text-ink-900')}
      >
        <Bell className="h-[18px] w-[18px]" />
        {unread > 0 && (
          <span className="absolute right-1 top-1 inline-flex min-w-[16px] items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold leading-4 text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-50 w-[min(92vw,380px)] animate-slide-up overflow-hidden rounded-lg border border-paper-200 bg-white shadow-pop">
          <div className="flex items-center justify-between border-b border-paper-100 px-4 py-3">
            <h2 className="text-sm font-semibold">Notifications</h2>
            {unread > 0 && (
              <button type="button" onClick={() => markAllRead(session)} className="text-xs font-semibold text-brand-700 hover:text-brand-800">
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-[60vh] overflow-y-auto">
            {list.length === 0 ? (
              <EmptyState compact art="bell" title="You're all caught up" description="Updates about your requests appear here." />
            ) : (
              <ul className="divide-y divide-paper-100">
                {list.slice(0, 12).map((n) => {
                  const Icon = KIND_ICON[n.kind];
                  const isUnread = !n.readBy.includes(session.userId);
                  return (
                    <li key={n.id}>
                      <button
                        type="button"
                        onClick={() => {
                          markRead(n.id, session.userId);
                          setOpen(false);
                          router.push(n.link);
                        }}
                        className={cn('flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-paper', isUnread && 'bg-brand-50/40')}
                      >
                        <span className={cn('mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md', isUnread ? 'bg-ink-800 text-white' : 'bg-paper-100 text-ink-500')}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-start justify-between gap-2">
                            <span className={cn('text-sm', isUnread ? 'font-semibold text-ink-900' : 'font-medium text-ink-700')}>{n.title}</span>
                            <span className="shrink-0 text-2xs text-ink-400">{relativeTime(n.createdAt)}</span>
                          </span>
                          <span className="mt-0.5 line-clamp-2 block text-xs text-ink-500">{n.body}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
