'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ModuleGuard } from '@/components/portal/ModuleGuard';
import { ComplaintStepper, ComplaintTimeline } from '@/components/shared/Bits';
import { Button } from '@/components/ui/Button';
import { Pagination, TableWrap, Tabs, Toolbar, usePagination } from '@/components/ui/Data';
import { Badge, KeyValue, PageHeader, StatusBadge } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterSelect, SearchInput, SelectInput, TextArea } from '@/components/ui/Form';
import { ConfirmDialog, Drawer } from '@/components/ui/Overlay';
import { useAction, useQueryParam } from '@/lib/hooks';
import { COMPLAINT_CATEGORY, COMPLAINT_STATUS, PRIORITY, STAFF_ROLE_LABEL } from '@/lib/labels';
import { deleteComplaint, isOpen, nextStatuses, updateComplaintStatus } from '@/lib/services/complaintService';
import { saveTask } from '@/lib/services/maintenanceService';
import { useDb } from '@/lib/store/store';
import type { ComplaintCategory, ComplaintStatus, Priority } from '@/lib/types';
import { addDays, formatDateTime, includesQuery, relativeTime, toDateKey } from '@/lib/utils';

export default function AdminComplaintsPage() {
  return (
    <ModuleGuard module="complaints">
      <Complaints />
    </ModuleGuard>
  );
}

type Tab = 'open' | 'resolved' | 'closed' | 'all';

function Complaints() {
  const db = useDb();
  const idParam = useQueryParam('id');
  const [tab, setTab] = useState<Tab>('open');
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('all');
  const [priority, setPriority] = useState('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [nextStatus, setNextStatus] = useState<ComplaintStatus | ''>('');
  const [staffId, setStaffId] = useState('');
  const [note, setNote] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const act = useAction();

  useEffect(() => {
    if (idParam) setSelectedId(idParam);
  }, [idParam]);

  const studentById = useMemo(() => new Map(db.students.map((s) => [s.id, s])), [db]);
  const filtered = useMemo(
    () =>
      db.complaints
        .filter((c) => (category === 'all' || c.category === category) && (priority === 'all' || c.priority === priority))
        .filter((c) => includesQuery([c.code, c.title, studentById.get(c.studentId)?.name, db.rooms.find((r) => r.id === c.roomId)?.number], q))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [db, category, priority, q, studentById],
  );
  const lists: Record<Tab, typeof filtered> = {
    open: filtered.filter(isOpen),
    resolved: filtered.filter((c) => c.status === 'resolved'),
    closed: filtered.filter((c) => c.status === 'confirmed'),
    all: filtered,
  };
  const pg = usePagination(lists[tab], 15, `${tab}|${q}|${category}|${priority}`);
  const selected = db.complaints.find((c) => c.id === selectedId) ?? null;
  const linkedTask = selected ? db.maintenance.find((m) => m.complaintId === selected.id) : null;

  useEffect(() => {
    if (!selected) return;
    setNextStatus(nextStatuses(selected.status)[0] ?? '');
    setStaffId(selected.assignedStaffId ?? '');
    setNote('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.id, selected?.status]);

  const staffOptions = db.staff.filter((s) => s.status === 'active' && ['electrician', 'plumber', 'cleaning', 'maintenance_manager', 'mess_manager', 'security', 'assistant_warden', 'admin'].includes(s.role));

  const apply = async () => {
    if (!selected || !nextStatus) return;
    const r = await act.run(
      () => updateComplaintStatus(selected.id, nextStatus, { note, assignedStaffId: staffId || null }),
      `${selected.code} marked ${COMPLAINT_STATUS[nextStatus].label.toLowerCase()}. The student has been notified.`,
    );
    if (r) setNote('');
  };

  const createTask = () =>
    selected &&
    act.run(
      () =>
        saveTask({
          title: selected.title.split(' — ')[0],
          description: selected.description,
          location: db.rooms.find((r) => r.id === selected.roomId)?.number ?? 'Common area',
          roomId: selected.roomId,
          priority: selected.priority,
          assignedStaffId: selected.assignedStaffId,
          dueDate: toDateKey(addDays(new Date(), 2)),
          status: selected.assignedStaffId ? 'assigned' : 'pending',
          complaintId: selected.id,
        }),
      (t) => `Maintenance task ${t.code} created.`,
    );

  return (
    <>
      <PageHeader title="Complaints" description="Review, assign and resolve student complaints. Every update is visible to the student." />
      <section className="card">
        <div className="px-4">
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'open', label: 'Open', count: lists.open.length },
              { value: 'resolved', label: 'Awaiting confirmation', count: lists.resolved.length },
              { value: 'closed', label: 'Closed', count: lists.closed.length },
              { value: 'all', label: 'All', count: lists.all.length },
            ]}
          />
        </div>
        <Toolbar>
          <SearchInput value={q} onChange={setQ} placeholder="Code, title, student, room…" className="sm:w-72" />
          <FilterSelect label="Category" value={category} onChange={setCategory} options={[{ value: 'all', label: 'All categories' }, ...(Object.keys(COMPLAINT_CATEGORY) as ComplaintCategory[]).map((c) => ({ value: c, label: COMPLAINT_CATEGORY[c] }))]} />
          <FilterSelect label="Priority" value={priority} onChange={setPriority} options={[{ value: 'all', label: 'Any priority' }, ...(Object.keys(PRIORITY) as Priority[]).map((p) => ({ value: p, label: PRIORITY[p].label }))]} />
        </Toolbar>
        {lists[tab].length === 0 ? (
          <EmptyState art="tools" title="No complaints here" description="Nothing matches the current tab and filters." />
        ) : (
          <>
            <TableWrap>
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Complaint</th>
                    <th>Student</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Assigned</th>
                    <th>Status</th>
                    <th>Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {pg.slice.map((c) => {
                    const s = studentById.get(c.studentId);
                    return (
                      <tr key={c.id} className="cursor-pointer" onClick={() => setSelectedId(c.id)}>
                        <td className="max-w-xs">
                          <span className="block truncate font-medium text-ink-900">{c.title}</span>
                          <span className="text-xs text-ink-400">{c.code}</span>
                        </td>
                        <td className="whitespace-nowrap">{s?.name ?? '—'}</td>
                        <td>{COMPLAINT_CATEGORY[c.category]}</td>
                        <td>
                          <Badge tone={PRIORITY[c.priority].tone}>{PRIORITY[c.priority].label}</Badge>
                        </td>
                        <td className="whitespace-nowrap text-ink-600">{db.staff.find((x) => x.id === c.assignedStaffId)?.name ?? '—'}</td>
                        <td>
                          <StatusBadge meta={COMPLAINT_STATUS[c.status]} />
                        </td>
                        <td className="whitespace-nowrap text-xs text-ink-500">{relativeTime(c.updatedAt)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </TableWrap>
            <Pagination {...pg} />
          </>
        )}
      </section>

      <Drawer
        open={!!selected}
        onClose={() => setSelectedId(null)}
        title={selected?.title ?? ''}
        description={selected && `${selected.code} · raised ${formatDateTime(selected.createdAt)}`}
        footer={
          selected && (
            <Button variant="ghost" icon={<Trash2 className="h-4 w-4" />} onClick={() => setConfirmDelete(true)}>
              Delete complaint
            </Button>
          )
        }
      >
        {selected && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              <StatusBadge meta={COMPLAINT_STATUS[selected.status]} />
              <Badge tone={PRIORITY[selected.priority].tone}>{PRIORITY[selected.priority].label} priority</Badge>
              <Badge>{COMPLAINT_CATEGORY[selected.category]}</Badge>
            </div>
            <ComplaintStepper complaint={selected} />
            <p className="text-sm leading-relaxed text-ink-700">{selected.description}</p>
            <KeyValue
              items={[
                {
                  label: 'Student',
                  value: (
                    <Link href={`/admin/students/${selected.studentId}`} className="text-brand-700 hover:underline">
                      {studentById.get(selected.studentId)?.name}
                    </Link>
                  ),
                },
                { label: 'Room', value: db.rooms.find((r) => r.id === selected.roomId)?.number ?? 'Common area' },
                { label: 'Attachment', value: selected.attachmentName ?? 'None' },
                { label: 'Maintenance task', value: linkedTask ? <Link href="/admin/maintenance" className="text-brand-700 hover:underline">{linkedTask.code} · {linkedTask.status.replace('_', ' ')}</Link> : 'None' },
              ]}
            />

            {nextStatuses(selected.status).length > 0 ? (
              <div className="rounded-lg border border-paper-200 bg-paper p-4">
                <h3 className="text-sm font-semibold">Update status</h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <SelectInput label="Move to" value={nextStatus} onChange={(e) => setNextStatus(e.target.value as ComplaintStatus)} options={nextStatuses(selected.status).map((s) => ({ value: s, label: COMPLAINT_STATUS[s].label }))} />
                  <SelectInput
                    label="Assigned staff"
                    placeholder="Not assigned"
                    value={staffId}
                    onChange={(e) => setStaffId(e.target.value)}
                    options={staffOptions.map((s) => ({ value: s.id, label: `${s.name} · ${STAFF_ROLE_LABEL[s.role]}` }))}
                    error={act.errorFor('assignedStaffId')}
                  />
                  <TextArea label="Note to student (optional)" rows={2} value={note} onChange={(e) => setNote(e.target.value)} wrapperClassName="sm:col-span-2" placeholder="e.g. Electrician will visit between 4 and 6 PM." />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button variant="ink" loading={act.pending} onClick={apply} disabled={!nextStatus}>
                    Update status
                  </Button>
                  {!linkedTask && selected.roomId && (
                    <Button variant="secondary" onClick={createTask}>
                      Create maintenance task
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <p className="rounded-lg bg-paper-100 px-4 py-3 text-sm text-ink-600">This complaint is closed. The student confirmed the fix.</p>
            )}
            <div>
              <h3 className="mb-3 text-sm font-semibold">Timeline</h3>
              <ComplaintTimeline complaint={selected} />
            </div>
          </div>
        )}
      </Drawer>
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete this complaint?"
        message="It will be removed for the student too. Use this only for duplicates or spam."
        confirmLabel="Delete"
        tone="danger"
        loading={act.pending}
        onConfirm={async () => {
          if (!selected) return;
          const r = await act.run(() => deleteComplaint(selected.id), 'Complaint deleted.');
          setConfirmDelete(false);
          if (r) setSelectedId(null);
        }}
      />
    </>
  );
}
