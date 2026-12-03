'use client';

import { useEffect, useState } from 'react';
import { Archive, Pencil, Plus, Send, Trash2 } from 'lucide-react';
import { ModuleGuard } from '@/components/portal/ModuleGuard';
import { Button } from '@/components/ui/Button';
import { TableWrap, Tabs } from '@/components/ui/Data';
import { Badge, PageHeader } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { SelectInput, TextArea, TextInput } from '@/components/ui/Form';
import { ConfirmDialog, Modal } from '@/components/ui/Overlay';
import { useAction, useQueryParam } from '@/lib/hooks';
import { NOTICE_AUDIENCE, NOTICE_PRIORITY } from '@/lib/labels';
import { deleteNotice, isLive, saveNotice, setNoticeStatus, type NoticeInput } from '@/lib/services/noticeService';
import { useDb } from '@/lib/store/store';
import type { NoticeAudience, NoticePriority, NoticeStatus } from '@/lib/types';
import { addDays, formatDate, toDateKey, todayKey } from '@/lib/utils';

export default function AdminNoticesPage() {
  return (
    <ModuleGuard module="notices">
      <Notices />
    </ModuleGuard>
  );
}

function Notices() {
  const db = useDb();
  const newParam = useQueryParam('new');
  const [tab, setTab] = useState<'live' | 'scheduled' | 'draft' | 'archived'>('live');
  const [editing, setEditing] = useState<(NoticeInput & { id?: string }) | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const act = useAction();
  const t = todayKey();

  const blank = (): NoticeInput => ({ title: '', body: '', priority: 'normal', audience: 'students', publishDate: todayKey(), expiryDate: toDateKey(addDays(new Date(), 14)), status: 'published' });
  useEffect(() => {
    if (newParam) setEditing(blank());
  }, [newParam]);

  const lists = {
    live: db.notices.filter((n) => isLive(n, t)),
    scheduled: db.notices.filter((n) => n.status === 'published' && n.publishDate > t),
    draft: db.notices.filter((n) => n.status === 'draft'),
    archived: db.notices.filter((n) => n.status === 'archived' || (n.status === 'published' && n.expiryDate && n.expiryDate < t)),
  };

  const submit = async (e: React.FormEvent, status: NoticeStatus) => {
    e.preventDefault();
    if (!editing) return;
    const r = await act.run(() => saveNotice({ ...editing, status, expiryDate: editing.expiryDate || null }), status === 'published' ? 'Notice published. Students have been notified.' : 'Draft saved.');
    if (r) setEditing(null);
  };

  return (
    <>
      <PageHeader
        title="Notices"
        description="Publish announcements to students and staff."
        actions={
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing(blank())}>
            New notice
          </Button>
        }
      />
      <section className="card">
        <div className="px-4">
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'live', label: 'Live', count: lists.live.length },
              { value: 'scheduled', label: 'Scheduled', count: lists.scheduled.length },
              { value: 'draft', label: 'Drafts', count: lists.draft.length },
              { value: 'archived', label: 'Archived & expired', count: lists.archived.length },
            ]}
          />
        </div>
        {lists[tab].length === 0 ? (
          <EmptyState art="notice" title="No notices here" action={<Button variant="secondary" onClick={() => setEditing(blank())}>Write a notice</Button>} />
        ) : (
          <TableWrap>
            <table className="table-base">
              <thead>
                <tr>
                  <th>Notice</th>
                  <th>Priority</th>
                  <th>Audience</th>
                  <th>Publish</th>
                  <th>Expires</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {lists[tab].map((n) => (
                  <tr key={n.id}>
                    <td className="max-w-md">
                      <span className="block font-medium">{n.title}</span>
                      <span className="block truncate text-xs text-ink-500">{n.body}</span>
                      <span className="text-2xs text-ink-400">by {n.createdBy}</span>
                    </td>
                    <td>
                      <Badge tone={NOTICE_PRIORITY[n.priority].tone}>{NOTICE_PRIORITY[n.priority].label}</Badge>
                    </td>
                    <td className="whitespace-nowrap">{NOTICE_AUDIENCE[n.audience]}</td>
                    <td className="whitespace-nowrap">{formatDate(n.publishDate)}</td>
                    <td className="whitespace-nowrap">{n.expiryDate ? formatDate(n.expiryDate) : '—'}</td>
                    <td className="whitespace-nowrap text-right">
                      <button type="button" aria-label="Edit" title="Edit" onClick={() => { const { id, title, body, priority, audience, publishDate, expiryDate, status } = n; setEditing({ id, title, body, priority, audience, publishDate, expiryDate, status }); }} className="rounded p-1.5 text-ink-400 hover:bg-paper-100 hover:text-ink-800">
                        <Pencil className="h-4 w-4" />
                      </button>
                      {(n.status !== 'published' || n.publishDate > t) && (
                        <button type="button" aria-label="Publish" title="Publish now" onClick={() => act.run(() => setNoticeStatus(n.id, 'published'), 'Notice published.')} className="rounded p-1.5 text-ink-400 hover:bg-paper-100 hover:text-emerald-700">
                          <Send className="h-4 w-4" />
                        </button>
                      )}
                      {n.status !== 'archived' && (
                        <button type="button" aria-label="Archive" title="Archive" onClick={() => act.run(() => setNoticeStatus(n.id, 'archived'), 'Notice archived.')} className="rounded p-1.5 text-ink-400 hover:bg-paper-100 hover:text-ink-800">
                          <Archive className="h-4 w-4" />
                        </button>
                      )}
                      <button type="button" aria-label="Delete" title="Delete" onClick={() => setDeleteId(n.id)} className="rounded p-1.5 text-ink-400 hover:bg-paper-100 hover:text-brand-700">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )}
      </section>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Edit notice' : 'New notice'}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button variant="secondary" onClick={(e) => submit(e, 'draft')} disabled={act.pending}>
              Save as draft
            </Button>
            <Button onClick={(e) => submit(e, 'published')} loading={act.pending} icon={<Send className="h-4 w-4" />}>
              Publish
            </Button>
          </>
        }
      >
        {editing && (
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => submit(e, 'published')} noValidate>
            <TextInput label="Title" required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} error={act.errorFor('title')} wrapperClassName="sm:col-span-2" />
            <TextArea label="Description" required rows={5} value={editing.body} onChange={(e) => setEditing({ ...editing, body: e.target.value })} error={act.errorFor('body')} wrapperClassName="sm:col-span-2" />
            <SelectInput label="Priority" value={editing.priority} onChange={(e) => setEditing({ ...editing, priority: e.target.value as NoticePriority })} options={(Object.keys(NOTICE_PRIORITY) as NoticePriority[]).map((p) => ({ value: p, label: NOTICE_PRIORITY[p].label }))} />
            <SelectInput label="Audience" value={editing.audience} onChange={(e) => setEditing({ ...editing, audience: e.target.value as NoticeAudience })} options={(Object.keys(NOTICE_AUDIENCE) as NoticeAudience[]).map((a) => ({ value: a, label: NOTICE_AUDIENCE[a] }))} />
            <TextInput label="Publish date" type="date" required value={editing.publishDate} onChange={(e) => setEditing({ ...editing, publishDate: e.target.value })} error={act.errorFor('publishDate')} />
            <TextInput label="Expiry date" type="date" value={editing.expiryDate ?? ''} onChange={(e) => setEditing({ ...editing, expiryDate: e.target.value || null })} error={act.errorFor('endDate')} hint="Leave empty to keep it until archived." />
          </form>
        )}
      </Modal>
      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete this notice?"
        message="It will disappear for everyone. Archive it instead if you want to keep a record."
        confirmLabel="Delete"
        tone="danger"
        loading={act.pending}
        onConfirm={async () => {
          await act.run(() => deleteNotice(deleteId!), 'Notice deleted.');
          setDeleteId(null);
        }}
      />
    </>
  );
}
