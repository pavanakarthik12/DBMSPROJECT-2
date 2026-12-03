'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, KeyRound } from 'lucide-react';
import { AllocationDialog, type AllocationMode } from '@/components/admin/AllocationDialog';
import { ModuleGuard } from '@/components/portal/ModuleGuard';
import { Button } from '@/components/ui/Button';
import { Pagination, TableWrap, Tabs, Toolbar, usePagination } from '@/components/ui/Data';
import { Badge, PageHeader, Stat } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterSelect, SearchInput } from '@/components/ui/Form';
import { useQueryParam } from '@/lib/hooks';
import { activeAllocations, capacityStats } from '@/lib/services/roomService';
import { useDb } from '@/lib/store/store';
import { formatDate, includesQuery } from '@/lib/utils';

export default function AllocationsPage() {
  return (
    <ModuleGuard module="allocations">
      <Allocations />
    </ModuleGuard>
  );
}

function Allocations() {
  const db = useDb();
  const newParam = useQueryParam('new');
  const studentParam = useQueryParam('student');
  const [tab, setTab] = useState<'active' | 'waiting' | 'history'>('active');
  const [q, setQ] = useState('');
  const [hostel, setHostel] = useState('all');
  const [dialog, setDialog] = useState<{ mode: AllocationMode; studentId: string | null } | null>(null);

  useEffect(() => {
    if (newParam) setDialog({ mode: 'allocate', studentId: studentParam });
  }, [newParam, studentParam]);

  const index = useMemo(() => activeAllocations(db), [db]);
  const stats = capacityStats(db);
  const studentById = useMemo(() => new Map(db.students.map((s) => [s.id, s])), [db]);
  const roomById = useMemo(() => new Map(db.rooms.map((r) => [r.id, r])), [db]);
  const bedById = useMemo(() => new Map(db.beds.map((b) => [b.id, b])), [db]);

  const active = useMemo(
    () =>
      db.allocations
        .filter((a) => a.status === 'active')
        .map((a) => ({ a, s: studentById.get(a.studentId)!, r: roomById.get(a.roomId)!, b: bedById.get(a.bedId)! }))
        .filter((x) => x.s && x.r && x.b)
        .filter((x) => (hostel === 'all' || x.r.hostelId === hostel) && includesQuery([x.s.name, x.s.code, x.r.number], q))
        .sort((x, y) => x.r.number.localeCompare(y.r.number) || x.b.label.localeCompare(y.b.label)),
    [db, studentById, roomById, bedById, hostel, q],
  );
  const waiting = db.students.filter((s) => s.status === 'active' && !index.byStudent.has(s.id) && includesQuery([s.name, s.code], q));
  const history = [...db.roomHistory].sort((a, b) => b.date.localeCompare(a.date)).filter((h) => includesQuery([studentById.get(h.studentId)?.name, roomById.get(h.toRoomId ?? '')?.number, roomById.get(h.fromRoomId ?? '')?.number], q));

  const pgActive = usePagination(active, 15, `${q}|${hostel}`);
  const pgHistory = usePagination(history, 15, q);

  return (
    <>
      <PageHeader
        title="Room allocations"
        description="Allocate, transfer and vacate beds. Vacancy updates everywhere instantly."
        actions={
          <Button icon={<KeyRound className="h-4 w-4" />} onClick={() => setDialog({ mode: 'allocate', studentId: null })}>
            Allocate room
          </Button>
        }
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Active allocations" value={stats.occupied} />
        <Stat label="Available beds" value={stats.available} tone="success" hint={`${stats.usableBeds} beds in service`} />
        <Stat label="Occupancy" value={`${stats.percent}%`} tone="brand" />
        <Stat label="Awaiting a room" value={db.students.filter((s) => s.status === 'active' && !index.byStudent.has(s.id)).length} tone="warning" />
      </div>

      <section className="card mt-6">
        <div className="px-4">
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'active', label: 'Active', count: active.length },
              { value: 'waiting', label: 'Awaiting room', count: waiting.length },
              { value: 'history', label: 'Movement history', count: history.length },
            ]}
          />
        </div>
        <Toolbar>
          <SearchInput value={q} onChange={setQ} placeholder="Search student or room…" className="sm:w-72" />
          {tab === 'active' && <FilterSelect label="Hostel" value={hostel} onChange={setHostel} options={[{ value: 'all', label: 'All hostels' }, ...db.hostels.map((h) => ({ value: h.id, label: h.name }))]} />}
        </Toolbar>

        {tab === 'active' &&
          (active.length ? (
            <>
              <TableWrap>
                <table className="table-base">
                  <thead>
                    <tr>
                      <th>Room · Bed</th>
                      <th>Student</th>
                      <th>Hostel</th>
                      <th>Since</th>
                      <th>Allocated by</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pgActive.slice.map(({ a, s, r, b }) => (
                      <tr key={a.id}>
                        <td className="whitespace-nowrap font-semibold">
                          {r.number} · <span className="font-normal text-ink-500">Bed {b.label}</span>
                        </td>
                        <td>
                          <Link href={`/admin/students/${s.id}`} className="font-medium hover:text-brand-700">
                            {s.name}
                          </Link>
                          <span className="block text-xs text-ink-400">{s.code}</span>
                        </td>
                        <td className="whitespace-nowrap">{db.hostels.find((h) => h.id === r.hostelId)?.code}</td>
                        <td className="whitespace-nowrap">{formatDate(a.startDate)}</td>
                        <td className="whitespace-nowrap text-ink-500">{a.allocatedBy}</td>
                        <td className="whitespace-nowrap text-right">
                          <Button size="sm" variant="secondary" onClick={() => setDialog({ mode: 'transfer', studentId: s.id })}>
                            Transfer
                          </Button>{' '}
                          <Button size="sm" variant="ghost" onClick={() => setDialog({ mode: 'vacate', studentId: s.id })}>
                            Vacate
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableWrap>
              <Pagination {...pgActive} />
            </>
          ) : (
            <EmptyState art="search" title="No allocations match" />
          ))}

        {tab === 'waiting' &&
          (waiting.length ? (
            <ul className="divide-y divide-paper-100">
              {waiting.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                  <div>
                    <Link href={`/admin/students/${s.id}`} className="text-sm font-medium hover:text-brand-700">
                      {s.name}
                    </Link>
                    <p className="text-xs text-ink-500">
                      {s.code} · {s.deptCode} Year {s.year} · {s.gender === 'female' ? 'Girls' : 'Boys'} hostel
                    </p>
                  </div>
                  <Button size="sm" onClick={() => setDialog({ mode: 'allocate', studentId: s.id })}>
                    Allocate
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState art="room" title="Everyone has a room" description="New students will appear here until they're allocated." />
          ))}

        {tab === 'history' && (
          <>
            <TableWrap>
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Student</th>
                    <th>Movement</th>
                    <th>Reason</th>
                    <th>By</th>
                  </tr>
                </thead>
                <tbody>
                  {pgHistory.slice.map((h) => (
                    <tr key={h.id}>
                      <td className="whitespace-nowrap">{formatDate(h.date)}</td>
                      <td>{studentById.get(h.studentId)?.name ?? '—'}</td>
                      <td className="whitespace-nowrap">
                        <Badge tone={h.kind === 'transferred' ? 'info' : h.kind === 'vacated' ? 'neutral' : 'success'}>{h.kind}</Badge>{' '}
                        <span className="inline-flex items-center gap-1 text-sm">
                          {h.fromRoomId && roomById.get(h.fromRoomId)?.number}
                          {h.fromRoomId && h.toRoomId && <ArrowRight className="h-3 w-3 text-ink-400" />}
                          {h.toRoomId && roomById.get(h.toRoomId)?.number}
                        </span>
                      </td>
                      <td className="max-w-xs truncate text-ink-600">{h.reason}</td>
                      <td className="whitespace-nowrap text-ink-500">{h.changedBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
            <Pagination {...pgHistory} />
          </>
        )}
      </section>

      <AllocationDialog open={!!dialog} mode={dialog?.mode ?? 'allocate'} studentId={dialog?.studentId} onClose={() => setDialog(null)} />
    </>
  );
}
