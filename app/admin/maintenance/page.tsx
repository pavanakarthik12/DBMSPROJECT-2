'use client';

import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { ModuleGuard } from '@/components/portal/ModuleGuard';
import { Button } from '@/components/ui/Button';
import { Pagination, TableWrap, Tabs, Toolbar, usePagination } from '@/components/ui/Data';
import { Badge, PageHeader, Stat, StatusBadge } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterSelect, SearchInput, SelectInput, TextArea, TextInput } from '@/components/ui/Form';
import { ConfirmDialog, Modal } from '@/components/ui/Overlay';
import { useAction } from '@/lib/hooks';
import { MAINTENANCE_STATUS, PRIORITY, STAFF_ROLE_LABEL } from '@/lib/labels';
import { deleteTask, saveTask, setTaskStatus, type MaintenanceInput } from '@/lib/services/maintenanceService';
import { useDb } from '@/lib/store/store';
import type { MaintenanceStatus, Priority } from '@/lib/types';
import { addDays, cn, formatDate, includesQuery, toDateKey, todayKey } from '@/lib/utils';

export default function MaintenancePage() {
  return (
    <ModuleGuard module="maintenance">
      <Maintenance />
    </ModuleGuard>
  );
}

const NEXT: Record<MaintenanceStatus, MaintenanceStatus | null> = { pending: 'assigned', assigned: 'in_progress', in_progress: 'completed', completed: null };

function Maintenance() {
  const db = useDb();
  const [tab, setTab] = useState<'active' | 'completed' | 'all'>('active');
  const [q, setQ] = useState('');
  const [priority, setPriority] = useState('all');
  const [staff, setStaff] = useState('all');
  const [editing, setEditing] = useState<(MaintenanceInput & { id?: string }) | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const act = useAction();

  const filtered = useMemo(
    () =>
      db.maintenance
        .filter((m) => (priority === 'all' || m.priority === priority) && (staff === 'all' || m.assignedStaffId === staff) && includesQuery([m.code, m.title, m.location], q))
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [db, priority, staff, q],
  );
  const lists = { active: filtered.filter((m) => m.status !== 'completed'), completed: filtered.filter((m) => m.status === 'completed'), all: filtered };
  const pg = usePagination(lists[tab], 15, `${tab}|${q}|${priority}|${staff}`);
  const team = db.staff.filter((s) => s.status === 'active' && ['electrician', 'plumber', 'cleaning', 'maintenance_manager', 'admin'].includes(s.role));
  const t = todayKey();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const r = await act.run(() => saveTask(editing), (task) => `${task.code} ${editing.id ? 'updated' : 'created'}.`);
    if (r) setEditing(null);
  };

  return (
    <>
      <PageHeader
        title="Maintenance"
        description="Plan and track repair work across the hostel."
        actions={
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ title: '', description: '', location: '', roomId: null, priority: 'medium', assignedStaffId: null, dueDate: toDateKey(addDays(new Date(), 3)), status: 'pending' })}>
            New task
          </Button>
        }
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {(['pending', 'assigned', 'in_progress', 'completed'] as MaintenanceStatus[]).map((s) => (
          <Stat key={s} label={MAINTENANCE_STATUS[s].label} value={db.maintenance.filter((m) => m.status === s).length} tone={s === 'completed' ? 'success' : s === 'in_progress' ? 'warning' : 'ink'} />
        ))}
      </div>
      <section className="card mt-6">
        <div className="px-4">
          <Tabs value={tab} onChange={setTab} tabs={[{ value: 'active', label: 'Active', count: lists.active.length }, { value: 'completed', label: 'Completed', count: lists.completed.length }, { value: 'all', label: 'All', count: lists.all.length }]} />
        </div>
        <Toolbar>
          <SearchInput value={q} onChange={setQ} placeholder="Task, code, location…" className="sm:w-64" />
          <FilterSelect label="Priority" value={priority} onChange={setPriority} options={[{ value: 'all', label: 'Any priority' }, ...(Object.keys(PRIORITY) as Priority[]).map((p) => ({ value: p, label: PRIORITY[p].label }))]} />
          <FilterSelect label="Staff" value={staff} onChange={setStaff} options={[{ value: 'all', label: 'All staff' }, ...team.map((s) => ({ value: s.id, label: s.name }))]} />
        </Toolbar>
        {lists[tab].length === 0 ? (
          <EmptyState art="tools" title="No tasks here" />
        ) : (
          <>
            <TableWrap>
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Task</th>
                    <th>Location</th>
                    <th>Priority</th>
                    <th>Assigned</th>
                    <th>Due</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pg.slice.map((m) => {
                    const next = NEXT[m.status];
                    const overdue = m.status !== 'completed' && m.dueDate < t;
                    return (
                      <tr key={m.id}>
                        <td className="max-w-xs">
                          <button type="button" onClick={() => setEditing({ ...m })} className="block truncate text-left font-medium hover:text-brand-700">
                            {m.title}
                          </button>
                          <span className="text-xs text-ink-400">
                            {m.code}
                            {m.complaintId && ` · from ${db.complaints.find((c) => c.id === m.complaintId)?.code}`}
                          </span>
                        </td>
                        <td>{m.location}</td>
                        <td>
                          <Badge tone={PRIORITY[m.priority].tone}>{PRIORITY[m.priority].label}</Badge>
                        </td>
                        <td className="whitespace-nowrap">{db.staff.find((s) => s.id === m.assignedStaffId)?.name ?? <span className="text-ink-400">Unassigned</span>}</td>
                        <td className={cn('whitespace-nowrap', overdue && 'font-semibold text-brand-700')}>
                          {formatDate(m.dueDate)}
                          {overdue && <span className="block text-2xs">Overdue</span>}
                        </td>
                        <td>
                          <StatusBadge meta={MAINTENANCE_STATUS[m.status]} />
                        </td>
                        <td className="whitespace-nowrap text-right">
                          {next && (
                            <Button size="sm" variant="secondary" onClick={() => (next === 'assigned' && !m.assignedStaffId ? setEditing({ ...m, status: 'assigned' }) : act.run(() => setTaskStatus(m.id, next), `${m.code} → ${MAINTENANCE_STATUS[next].label}.`))}>
                              {next === 'assigned' ? 'Assign' : next === 'in_progress' ? 'Start' : 'Complete'}
                            </Button>
                          )}{' '}
                          <button type="button" aria-label={`Delete ${m.code}`} onClick={() => setDeleteId(m.id)} className="rounded p-1.5 text-ink-400 hover:bg-paper-100 hover:text-brand-700">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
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

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Edit task' : 'New maintenance task'}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" form="task-form" loading={act.pending}>
              Save task
            </Button>
          </>
        }
      >
        {editing && (
          <form id="task-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
            <TextInput label="Title" required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} error={act.errorFor('title')} wrapperClassName="sm:col-span-2" />
            <SelectInput
              label="Room (optional)"
              placeholder="Not a specific room"
              value={editing.roomId ?? ''}
              onChange={(e) => {
                const room = db.rooms.find((r) => r.id === e.target.value);
                setEditing({ ...editing, roomId: room?.id ?? null, location: room ? `${room.number}, ${db.blocks.find((b) => b.id === room.blockId)?.name}` : editing.location });
              }}
              options={db.rooms.map((r) => ({ value: r.id, label: r.number }))}
            />
            <TextInput label="Location" required value={editing.location} onChange={(e) => setEditing({ ...editing, location: e.target.value })} error={act.errorFor('location')} placeholder="e.g. Mess kitchen" />
            <SelectInput label="Priority" value={editing.priority} onChange={(e) => setEditing({ ...editing, priority: e.target.value as Priority })} options={(Object.keys(PRIORITY) as Priority[]).map((p) => ({ value: p, label: PRIORITY[p].label }))} />
            <TextInput label="Due date" type="date" required value={editing.dueDate} onChange={(e) => setEditing({ ...editing, dueDate: e.target.value })} error={act.errorFor('dueDate')} />
            <SelectInput label="Assigned staff" placeholder="Unassigned" value={editing.assignedStaffId ?? ''} onChange={(e) => setEditing({ ...editing, assignedStaffId: e.target.value || null })} options={team.map((s) => ({ value: s.id, label: `${s.name} · ${STAFF_ROLE_LABEL[s.role]}` }))} error={act.errorFor('assignedStaffId')} />
            <SelectInput label="Status" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as MaintenanceStatus })} options={(Object.keys(MAINTENANCE_STATUS) as MaintenanceStatus[]).map((s) => ({ value: s, label: MAINTENANCE_STATUS[s].label }))} />
            <TextArea label="Description" rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} wrapperClassName="sm:col-span-2" />
          </form>
        )}
      </Modal>
      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete this task?"
        message="This removes the maintenance task. Linked complaints are not affected."
        confirmLabel="Delete"
        tone="danger"
        loading={act.pending}
        onConfirm={async () => {
          await act.run(() => deleteTask(deleteId!), 'Task deleted.');
          setDeleteId(null);
        }}
      />
    </>
  );
}
