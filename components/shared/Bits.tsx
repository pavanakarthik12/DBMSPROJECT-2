'use client';

import { Check } from 'lucide-react';
import { COMPLAINT_FLOW, COMPLAINT_STATUS, NOTICE_PRIORITY, NOTICE_AUDIENCE } from '@/lib/labels';
import type { Complaint, Notice } from '@/lib/types';
import { cn, formatDate, formatDateTime } from '@/lib/utils';
import { Badge, StatusBadge } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';

/** Horizontal progress through the complaint workflow. */
export function ComplaintStepper({ complaint }: { complaint: Complaint }) {
  const reopened = complaint.status === 'reopened';
  const currentIdx = reopened ? 0 : COMPLAINT_FLOW.indexOf(complaint.status);
  return (
    <ol className="flex items-center gap-1" aria-label={`Status: ${COMPLAINT_STATUS[complaint.status].label}`}>
      {COMPLAINT_FLOW.map((s, i) => {
        const done = !reopened && i <= currentIdx;
        return (
          <li key={s} className="flex flex-1 items-center gap-1" title={COMPLAINT_STATUS[s].label}>
            <span className={cn('h-1.5 flex-1 rounded-full', done ? (i === currentIdx ? 'bg-brand-600' : 'bg-ink-800') : 'bg-paper-200')} />
          </li>
        );
      })}
    </ol>
  );
}

export function ComplaintTimeline({ complaint }: { complaint: Complaint }) {
  return (
    <ol className="relative space-y-4 border-l-2 border-paper-200 pl-5">
      {[...complaint.timeline].reverse().map((e, i) => (
        <li key={`${e.status}-${e.at}-${i}`} className="relative">
          <span className={cn('absolute -left-[27px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-white', i === 0 ? 'bg-brand-600' : 'bg-ink-800')}>
            <Check className="h-2.5 w-2.5 text-white" aria-hidden />
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge meta={COMPLAINT_STATUS[e.status]} />
            <span className="text-xs text-ink-400">{formatDateTime(e.at)}</span>
          </div>
          <p className="mt-1 text-sm text-ink-700">
            <span className="font-medium">{e.by}</span>
            {e.note ? <span className="text-ink-500"> — {e.note}</span> : null}
          </p>
        </li>
      ))}
    </ol>
  );
}

export function NoticeList({ notices, showMeta = false, emptyText = 'No notices right now.' }: { notices: Notice[]; showMeta?: boolean; emptyText?: string }) {
  if (!notices.length) return <EmptyState compact art="notice" title={emptyText} description="New announcements from the hostel office will appear here." />;
  return (
    <ul className="divide-y divide-paper-100">
      {notices.map((n) => (
        <li key={n.id} className="flex gap-3 px-5 py-4">
          <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', n.priority === 'urgent' ? 'bg-brand-600' : n.priority === 'important' ? 'bg-marigold-500' : 'bg-ink-300')} aria-hidden />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-ink-900">{n.title}</h3>
              {n.priority !== 'normal' && <Badge tone={NOTICE_PRIORITY[n.priority].tone}>{NOTICE_PRIORITY[n.priority].label}</Badge>}
            </div>
            <p className="mt-1 text-sm leading-relaxed text-ink-600">{n.body}</p>
            <p className="mt-1.5 text-xs text-ink-400">
              {formatDate(n.publishDate)} · {n.createdBy}
              {showMeta && ` · ${NOTICE_AUDIENCE[n.audience]}`}
              {n.expiryDate && ` · until ${formatDate(n.expiryDate)}`}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function SectionCard({ title, action, children, className }: { title: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn('card min-w-0', className)}>
      <div className="flex items-center justify-between gap-3 border-b border-paper-100 px-5 py-3.5">
        <h2 className="text-sm font-semibold text-ink-900">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
