'use client';

import { useMemo, useState } from 'react';
import { ModuleGuard } from '@/components/portal/ModuleGuard';
import { Pagination, TableWrap, Toolbar, usePagination } from '@/components/ui/Data';
import { Badge, PageHeader } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterSelect, SearchInput } from '@/components/ui/Form';
import { ROLE_LABEL } from '@/lib/labels';
import { useDb } from '@/lib/store/store';
import type { Role } from '@/lib/types';
import { formatDate, formatTime, includesQuery } from '@/lib/utils';

export default function ActivityPage() {
  return (
    <ModuleGuard module="activity">
      <ActivityLog />
    </ModuleGuard>
  );
}

function ActivityLog() {
  const db = useDb();
  const [q, setQ] = useState('');
  const [entity, setEntity] = useState('all');
  const [role, setRole] = useState('all');
  const entities = Array.from(new Set(db.activity.map((a) => a.entity))).sort();
  const rows = useMemo(() => db.activity.filter((a) => (entity === 'all' || a.entity === entity) && (role === 'all' || (role === 'student' ? a.actorRole === 'student' : a.actorRole !== 'student')) && includesQuery([a.actorName, a.action, a.details], q)), [db, entity, role, q]);
  const pg = usePagination(rows, 25, `${q}|${entity}|${role}`);

  return (
    <>
      <PageHeader title="Activity log" description="An audit trail of meaningful actions across the hostel." />
      <section className="card">
        <Toolbar>
          <SearchInput value={q} onChange={setQ} placeholder="User, action, details…" className="sm:w-72" />
          <FilterSelect label="Entity" value={entity} onChange={setEntity} options={[{ value: 'all', label: 'All entities' }, ...entities.map((e) => ({ value: e, label: e }))]} />
          <FilterSelect label="Who" value={role} onChange={setRole} options={[{ value: 'all', label: 'Everyone' }, { value: 'staff', label: 'Staff & admin' }, { value: 'student', label: 'Students' }]} />
          <span className="text-xs text-ink-400 sm:ml-auto">{rows.length} entries</span>
        </Toolbar>
        {rows.length === 0 ? (
          <EmptyState art="search" title="No activity matches" />
        ) : (
          <>
            <TableWrap>
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Time</th>
                    <th>User</th>
                    <th>Action</th>
                    <th>Entity</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {pg.slice.map((a) => (
                    <tr key={a.id}>
                      <td className="whitespace-nowrap">{formatDate(a.at)}</td>
                      <td className="whitespace-nowrap tabular-nums text-ink-500">{formatTime(a.at)}</td>
                      <td className="whitespace-nowrap">
                        <span className="block font-medium">{a.actorName}</span>
                        <span className="text-xs text-ink-400">{a.actorRole === 'system' ? 'System' : ROLE_LABEL[a.actorRole as Role]}</span>
                      </td>
                      <td className="whitespace-nowrap font-medium">{a.action}</td>
                      <td>
                        <Badge>{a.entity}</Badge>
                      </td>
                      <td className="max-w-md text-ink-600">{a.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
            <Pagination {...pg} />
          </>
        )}
      </section>
    </>
  );
}
