'use client';

import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { ModuleGuard } from '@/components/portal/ModuleGuard';
import { Button } from '@/components/ui/Button';
import { TableWrap, Toolbar } from '@/components/ui/Data';
import { Avatar, Badge, PageHeader, Stat } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterSelect, SearchInput, SelectInput, TextInput } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Overlay';
import { useAction } from '@/lib/hooks';
import { STAFF_ROLE_LABEL } from '@/lib/labels';
import { saveStaff, toggleStaff, type StaffInput } from '@/lib/services/staffService';
import { useDb } from '@/lib/store/store';
import type { StaffRole } from '@/lib/types';
import { formatDate, groupCount, includesQuery } from '@/lib/utils';

export default function StaffPage() {
  return (
    <ModuleGuard module="staff">
      <StaffList />
    </ModuleGuard>
  );
}

function StaffList() {
  const db = useDb();
  const [q, setQ] = useState('');
  const [role, setRole] = useState('all');
  const [editing, setEditing] = useState<(StaffInput & { id?: string }) | null>(null);
  const act = useAction();
  const rows = useMemo(() => db.staff.filter((s) => (role === 'all' || s.role === role) && includesQuery([s.name, s.phone, s.email, STAFF_ROLE_LABEL[s.role]], q)), [db, role, q]);
  const counts = groupCount(db.staff.filter((s) => s.status === 'active'), (s) => s.role);
  const openTasks = (id: string) => db.maintenance.filter((m) => m.assignedStaffId === id && m.status !== 'completed').length + db.complaints.filter((c) => c.assignedStaffId === id && ['assigned', 'in_progress'].includes(c.status)).length;

  return (
    <>
      <PageHeader
        title="Staff"
        description="Wardens, mess, maintenance, accounts, security and housekeeping."
        actions={
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ name: '', role: 'cleaning', phone: '', email: '', hostelId: null, shift: 'Day' })}>
            Add staff
          </Button>
        }
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Active staff" value={db.staff.filter((s) => s.status === 'active').length} />
        <Stat label="Wardens" value={(counts.warden ?? 0) + (counts.assistant_warden ?? 0)} />
        <Stat label="Maintenance team" value={(counts.electrician ?? 0) + (counts.plumber ?? 0) + (counts.maintenance_manager ?? 0)} />
        <Stat label="Security & housekeeping" value={(counts.security ?? 0) + (counts.cleaning ?? 0)} />
      </div>
      <section className="card mt-6">
        <Toolbar>
          <SearchInput value={q} onChange={setQ} placeholder="Name, phone, role…" className="sm:w-64" />
          <FilterSelect label="Role" value={role} onChange={setRole} options={[{ value: 'all', label: 'All roles' }, ...(Object.keys(STAFF_ROLE_LABEL) as StaffRole[]).map((r) => ({ value: r, label: STAFF_ROLE_LABEL[r] }))]} />
        </Toolbar>
        {rows.length === 0 ? (
          <EmptyState art="search" title="No staff match" />
        ) : (
          <TableWrap>
            <table className="table-base">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Hostel</th>
                  <th>Shift</th>
                  <th>Phone</th>
                  <th>Open work</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <span className="flex items-center gap-3">
                        <Avatar name={s.name} size="sm" tone="paper" />
                        <span>
                          <span className="block font-medium">{s.name}</span>
                          <span className="text-xs text-ink-400">Since {formatDate(s.joinedAt)}</span>
                        </span>
                      </span>
                    </td>
                    <td className="whitespace-nowrap">{STAFF_ROLE_LABEL[s.role]}</td>
                    <td className="whitespace-nowrap">{db.hostels.find((h) => h.id === s.hostelId)?.code ?? 'All'}</td>
                    <td>{s.shift}</td>
                    <td className="whitespace-nowrap tabular-nums">{s.phone}</td>
                    <td className="tabular-nums">{openTasks(s.id) || '—'}</td>
                    <td>
                      <Badge tone={s.status === 'active' ? 'success' : 'neutral'} dot>
                        {s.status}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap text-right">
                      <Button size="sm" variant="secondary" onClick={() => { const { id, name, role: r, phone, email, hostelId, shift } = s; setEditing({ id, name, role: r, phone, email, hostelId, shift }); }}>
                        Edit
                      </Button>{' '}
                      <Button size="sm" variant="ghost" onClick={() => act.run(() => toggleStaff(s.id), (x) => `${x.name} ${x.status === 'active' ? 'reactivated' : 'deactivated'}.`)}>
                        {s.status === 'active' ? 'Deactivate' : 'Reactivate'}
                      </Button>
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
        title={editing?.id ? 'Edit staff member' : 'Add staff member'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="submit" form="staff-form" loading={act.pending}>Save</Button>
          </>
        }
      >
        {editing && (
          <form
            id="staff-form"
            className="grid gap-4 sm:grid-cols-2"
            noValidate
            onSubmit={async (e) => {
              e.preventDefault();
              const r = await act.run(() => saveStaff(editing), (s) => `${s.name} saved.`);
              if (r) setEditing(null);
            }}
          >
            <TextInput label="Full name" required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} error={act.errorFor('name')} wrapperClassName="sm:col-span-2" />
            <SelectInput label="Role" value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value as StaffRole })} options={(Object.keys(STAFF_ROLE_LABEL) as StaffRole[]).map((r) => ({ value: r, label: STAFF_ROLE_LABEL[r] }))} />
            <SelectInput label="Hostel" value={editing.hostelId ?? ''} onChange={(e) => setEditing({ ...editing, hostelId: e.target.value || null })} options={[{ value: '', label: 'All hostels' }, ...db.hostels.map((h) => ({ value: h.id, label: h.name }))]} />
            <TextInput label="Phone" type="tel" required value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} error={act.errorFor('phone')} />
            <TextInput label="Email" type="email" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} error={act.errorFor('email')} />
            <SelectInput label="Shift" value={editing.shift} onChange={(e) => setEditing({ ...editing, shift: e.target.value as StaffInput['shift'] })} options={['Day', 'Night', 'General'].map((s) => ({ value: s, label: s }))} />
          </form>
        )}
      </Modal>
    </>
  );
}
