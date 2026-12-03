'use client';

import { useEffect, useMemo, useState } from 'react';
import { Paperclip, Plus } from 'lucide-react';
import { HelpArt } from '@/components/art/Scenes';
import { useCurrentStudent } from '@/components/portal/useCurrent';
import { ComplaintStepper, ComplaintTimeline } from '@/components/shared/Bits';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Data';
import { Badge, KeyValue, PageHeader, StatusBadge } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { SelectInput, TextArea, TextInput } from '@/components/ui/Form';
import { Drawer, Modal } from '@/components/ui/Overlay';
import { useAction, useQueryParam } from '@/lib/hooks';
import { COMPLAINT_CATEGORY, COMPLAINT_STATUS, PRIORITY } from '@/lib/labels';
import { confirmComplaint, createComplaint, isOpen, reopenComplaint } from '@/lib/services/complaintService';
import { studentRoom } from '@/lib/services/studentService';
import type { ComplaintCategory, Priority } from '@/lib/types';
import { formatDateTime, relativeTime } from '@/lib/utils';

type Tab = 'open' | 'resolved' | 'all';
const EMPTY = { title: '', description: '', category: '' as ComplaintCategory | '', priority: 'medium' as Priority, attachmentName: '' };

export default function StudentComplaintsPage() {
  const { db, student } = useCurrentStudent();
  const newParam = useQueryParam('new');
  const idParam = useQueryParam('id');
  const [tab, setTab] = useState<Tab>('open');
  const [creating, setCreating] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reopenText, setReopenText] = useState('');
  const [reopening, setReopening] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const create = useAction();
  const act = useAction();

  useEffect(() => {
    if (newParam) setCreating(true);
  }, [newParam]);
  useEffect(() => {
    if (idParam) setSelectedId(idParam);
  }, [idParam]);

  const all = useMemo(() => (student ? db.complaints.filter((c) => c.studentId === student.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)) : []), [db, student]);
  if (!student) return null;
  const room = studentRoom(db, student.id);
  const lists: Record<Tab, typeof all> = {
    open: all.filter(isOpen),
    resolved: all.filter((c) => !isOpen(c)),
    all,
  };
  const selected = all.find((c) => c.id === selectedId) ?? null;
  const staffName = (id: string | null) => db.staff.find((s) => s.id === id)?.name;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const c = await create.run(
      () =>
        createComplaint({
          studentId: student.id,
          title: form.title,
          description: form.description,
          category: form.category as ComplaintCategory,
          priority: form.priority,
          attachmentName: form.attachmentName || null,
        }),
      (c) => `Complaint ${c.code} submitted. The hostel office has been notified.`,
    );
    if (c) {
      setCreating(false);
      setForm(EMPTY);
      setTab('open');
      setSelectedId(c.id);
    }
  };

  return (
    <>
      <PageHeader
        title="Complaints"
        description="Report problems in your room or the hostel and follow them until they're fixed."
        actions={
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => setCreating(true)}>
            Raise complaint
          </Button>
        }
      />
      <section className="card">
        <div className="px-4">
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'open', label: 'Open', count: lists.open.length },
              { value: 'resolved', label: 'Resolved & closed', count: lists.resolved.length },
              { value: 'all', label: 'All', count: all.length },
            ]}
          />
        </div>
        {lists[tab].length === 0 ? (
          <EmptyState
            art="tools"
            title={tab === 'open' ? 'No open complaints' : 'Nothing here yet'}
            description={tab === 'open' ? "You don't have any active complaints. If something breaks, let us know." : 'Resolved complaints will be listed here.'}
            action={<Button variant="secondary" onClick={() => setCreating(true)}>Raise complaint</Button>}
          />
        ) : (
          <ul className="divide-y divide-paper-100">
            {lists[tab].map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => setSelectedId(c.id)} className="block w-full px-5 py-4 text-left transition-colors hover:bg-paper">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink-900">{c.title}</p>
                      <p className="mt-0.5 text-xs text-ink-500">
                        {c.code} · {COMPLAINT_CATEGORY[c.category]} · raised {relativeTime(c.createdAt)}
                        {c.assignedStaffId && ` · ${staffName(c.assignedStaffId)}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={PRIORITY[c.priority].tone}>{PRIORITY[c.priority].label}</Badge>
                      <StatusBadge meta={COMPLAINT_STATUS[c.status]} />
                    </div>
                  </div>
                  <div className="mt-3 max-w-md">
                    <ComplaintStepper complaint={c} />
                  </div>
                  {c.status === 'resolved' && <p className="mt-2 text-xs font-semibold text-emerald-700">Resolved — please confirm or reopen.</p>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Create */}
      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="Raise a complaint"
        description={room ? `Linked to ${room.room.number}, ${room.block?.name}` : 'You have no room yet — the complaint will go to the hostel office.'}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreating(false)}>
              Cancel
            </Button>
            <Button type="submit" form="complaint-form" loading={create.pending}>
              Submit complaint
            </Button>
          </>
        }
      >
        <form id="complaint-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-[1fr_160px]" noValidate>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <SelectInput
                label="Category"
                required
                placeholder="Choose…"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as ComplaintCategory })}
                options={db.settings.complaintCategories.map((c) => ({ value: c, label: COMPLAINT_CATEGORY[c] }))}
                error={create.errorFor('category')}
              />
              <SelectInput
                label="Priority"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}
                options={(Object.keys(PRIORITY) as Priority[]).map((p) => ({ value: p, label: PRIORITY[p].label }))}
              />
            </div>
            <TextInput label="Title" required placeholder="e.g. Tube light flickering" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} error={create.errorFor('title')} maxLength={80} />
            <TextArea label="Description" required placeholder="What's wrong, where exactly, and since when?" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} error={create.errorFor('description')} />
            <div>
              <span className="label">Attachment (optional)</span>
              <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-paper-300 bg-paper px-3 py-2.5 text-sm text-ink-600 hover:border-ink-300">
                <Paperclip className="h-4 w-4" aria-hidden />
                <span className="truncate">{form.attachmentName || 'Attach a photo (JPG/PNG)'}</span>
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => setForm({ ...form, attachmentName: e.target.files?.[0]?.name ?? '' })} />
              </label>
              <p className="mt-1 text-xs text-ink-400">Demo mode stores the file name only.</p>
            </div>
          </div>
          <div className="hidden sm:block">
            <HelpArt />
            <p className="mt-3 text-xs leading-relaxed text-ink-500">Clear titles and exact locations help the team fix things faster.</p>
          </div>
        </form>
      </Modal>

      {/* Detail */}
      <Drawer
        open={!!selected}
        onClose={() => {
          setSelectedId(null);
          setReopening(false);
        }}
        title={selected?.title ?? ''}
        description={selected && `${selected.code} · ${COMPLAINT_CATEGORY[selected.category]}`}
        footer={
          selected?.status === 'resolved' ? (
            reopening ? (
              <>
                <Button variant="secondary" onClick={() => setReopening(false)}>
                  Back
                </Button>
                <Button
                  loading={act.pending}
                  onClick={async () => {
                    const r = await act.run(() => reopenComplaint(selected.id, reopenText), 'Complaint reopened. The office has been notified.');
                    if (r) {
                      setReopening(false);
                      setReopenText('');
                    }
                  }}
                >
                  Reopen complaint
                </Button>
              </>
            ) : (
              <>
                <Button variant="secondary" onClick={() => setReopening(true)}>
                  Problem not fixed — reopen
                </Button>
                <Button variant="ink" loading={act.pending} onClick={() => act.run(() => confirmComplaint(selected.id), 'Thanks for confirming. Complaint closed.')}>
                  Confirm it&apos;s fixed
                </Button>
              </>
            )
          ) : undefined
        }
      >
        {selected && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              <StatusBadge meta={COMPLAINT_STATUS[selected.status]} />
              <Badge tone={PRIORITY[selected.priority].tone}>{PRIORITY[selected.priority].label} priority</Badge>
            </div>
            <ComplaintStepper complaint={selected} />
            <p className="whitespace-pre-line text-sm leading-relaxed text-ink-700">{selected.description}</p>
            <KeyValue
              items={[
                { label: 'Room', value: db.rooms.find((r) => r.id === selected.roomId)?.number ?? 'Common area' },
                { label: 'Assigned to', value: staffName(selected.assignedStaffId) ?? 'Not yet assigned' },
                { label: 'Raised', value: formatDateTime(selected.createdAt) },
                { label: 'Last update', value: formatDateTime(selected.updatedAt) },
                { label: 'Attachment', value: selected.attachmentName ?? 'None' },
              ]}
            />
            {reopening && (
              <TextArea label="What's still wrong?" required value={reopenText} onChange={(e) => setReopenText(e.target.value)} error={act.errorFor('reason')} placeholder="e.g. The light started flickering again last night." />
            )}
            <div>
              <h3 className="mb-3 text-sm font-semibold">Timeline</h3>
              <ComplaintTimeline complaint={selected} />
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}
