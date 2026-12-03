'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Check, HelpCircle, X } from 'lucide-react';
import { ModuleGuard } from '@/components/portal/ModuleGuard';
import { Button } from '@/components/ui/Button';
import { Pagination, TableWrap, Tabs, Toolbar, usePagination } from '@/components/ui/Data';
import { KeyValue, PageHeader, Stat, StatusBadge } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterSelect, SearchInput, TextArea } from '@/components/ui/Form';
import { Drawer } from '@/components/ui/Overlay';
import { useAction, useQueryParam } from '@/lib/hooks';
import { LEAVE_STATUS, LEAVE_TYPE } from '@/lib/labels';
import { onLeaveToday, reviewLeave } from '@/lib/services/leaveService';
import { useDb } from '@/lib/store/store';
import type { LeaveType } from '@/lib/types';
import { daysBetween, formatClock, formatDate, formatDateTime, formatShortDate, includesQuery, relativeTime, todayKey } from '@/lib/utils';

export default function AdminLeavePage() {
  return (
    <ModuleGuard module="leave">
      <Leave />
    </ModuleGuard>
  );
}

type Tab = 'pending' | 'clarification' | 'approved' | 'rejected' | 'all';

function Leave() {
  const db = useDb();
  const idParam = useQueryParam('id');
  const [tab, setTab] = useState<Tab>('pending');
  const [q, setQ] = useState('');
  const [type, setType] = useState('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const act = useAction();

  useEffect(() => {
    if (idParam) setSelectedId(idParam);
  }, [idParam]);
  useEffect(() => setNote(''), [selectedId]);

  const studentById = useMemo(() => new Map(db.students.map((s) => [s.id, s])), [db]);
  const filtered = db.leaves.filter((l) => (type === 'all' || l.type === type) && includesQuery([l.code, l.destination, l.reason, studentById.get(l.studentId)?.name, studentById.get(l.studentId)?.code], q));
  const lists: Record<Tab, typeof filtered> = {
    pending: filtered.filter((l) => l.status === 'pending').sort((a, b) => a.startDate.localeCompare(b.startDate)),
    clarification: filtered.filter((l) => l.status === 'clarification'),
    approved: filtered.filter((l) => l.status === 'approved'),
    rejected: filtered.filter((l) => l.status === 'rejected' || l.status === 'cancelled'),
    all: filtered,
  };
  const pg = usePagination(lists[tab], 15, `${tab}|${q}|${type}`);
  const selected = db.leaves.find((l) => l.id === selectedId);
  const away = onLeaveToday(db);
  const t = todayKey();

  const decide = async (decision: 'approved' | 'rejected' | 'clarification') => {
    if (!selected) return;
    const s = studentById.get(selected.studentId);
    const msg = decision === 'approved' ? `Leave approved for ${s?.name}.` : decision === 'rejected' ? `Leave rejected for ${s?.name}.` : `Clarification requested from ${s?.name}.`;
    const r = await act.run(() => reviewLeave(selected.id, decision, note), msg);
    if (r) setSelectedId(null);
  };

  return (
    <>
      <PageHeader title="Leave requests" description="Approve, reject or ask for clarification. Students are notified immediately." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Pending review" value={db.leaves.filter((l) => l.status === 'pending').length} tone="warning" />
        <Stat label="Away today" value={away.length} hint="On approved leave" />
        <Stat label="Leaving in 7 days" value={db.leaves.filter((l) => l.status === 'approved' && l.startDate > t && daysBetween(t, l.startDate) <= 7).length} />
        <Stat label="Approved this term" value={db.leaves.filter((l) => l.status === 'approved').length} tone="success" />
      </div>
      <section className="card mt-6">
        <div className="px-4">
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'pending', label: 'Pending', count: lists.pending.length },
              { value: 'clarification', label: 'Clarification', count: lists.clarification.length },
              { value: 'approved', label: 'Approved', count: lists.approved.length },
              { value: 'rejected', label: 'Rejected / cancelled', count: lists.rejected.length },
              { value: 'all', label: 'All', count: lists.all.length },
            ]}
          />
        </div>
        <Toolbar>
          <SearchInput value={q} onChange={setQ} placeholder="Student, code, destination…" className="sm:w-72" />
          <FilterSelect label="Type" value={type} onChange={setType} options={[{ value: 'all', label: 'All types' }, ...(Object.keys(LEAVE_TYPE) as LeaveType[]).map((x) => ({ value: x, label: LEAVE_TYPE[x] }))]} />
        </Toolbar>
        {lists[tab].length === 0 ? (
          <EmptyState art="calendar" title={tab === 'pending' ? 'No pending requests' : 'Nothing here'} description={tab === 'pending' ? 'All leave requests have been reviewed.' : undefined} />
        ) : (
          <>
            <TableWrap>
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Type</th>
                    <th>Dates</th>
                    <th>Destination</th>
                    <th className="hidden xl:table-cell">Requested</th>
                    <th>Status</th>
                    <th className="text-right">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {pg.slice.map((l) => {
                    const s = studentById.get(l.studentId);
                    return (
                      <tr key={l.id}>
                        <td>
                          <span className="block font-medium">{s?.name}</span>
                          <span className="text-xs text-ink-400">{l.code}</span>
                        </td>
                        <td className="whitespace-nowrap">{LEAVE_TYPE[l.type]}</td>
                        <td className="whitespace-nowrap">
                          {formatShortDate(l.startDate)} – {formatShortDate(l.endDate)}
                          <span className="block text-xs text-ink-400">{daysBetween(l.startDate, l.endDate) + 1} day(s)</span>
                        </td>
                        <td className="max-w-[180px] truncate">{l.destination}</td>
                        <td className="hidden whitespace-nowrap text-xs text-ink-500 xl:table-cell">{relativeTime(l.createdAt)}</td>
                        <td>
                          <StatusBadge meta={LEAVE_STATUS[l.status]} />
                        </td>
                        <td className="whitespace-nowrap text-right">
                          {l.status === 'pending' || l.status === 'clarification' ? (
                            <>
                              <Button size="sm" variant="ink" icon={<Check className="h-3.5 w-3.5" />} onClick={() => act.run(() => reviewLeave(l.id, 'approved', ''), `Leave approved for ${s?.name}.`)}>
                                Approve
                              </Button>{' '}
                              <Button size="sm" variant="secondary" onClick={() => setSelectedId(l.id)}>
                                Review
                              </Button>
                            </>
                          ) : (
                            <Button size="sm" variant="ghost" onClick={() => setSelectedId(l.id)}>
                              View
                            </Button>
                          )}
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

      <Drawer
        open={!!selected}
        onClose={() => setSelectedId(null)}
        title={selected ? `${LEAVE_TYPE[selected.type]} · ${studentById.get(selected.studentId)?.name}` : ''}
        description={selected && `${selected.code} · requested ${formatDateTime(selected.createdAt)}`}
        footer={
          selected && ['pending', 'clarification'].includes(selected.status) ? (
            <>
              <Button variant="secondary" icon={<HelpCircle className="h-4 w-4" />} onClick={() => decide('clarification')} disabled={act.pending}>
                Ask clarification
              </Button>
              <Button variant="secondary" icon={<X className="h-4 w-4" />} onClick={() => decide('rejected')} disabled={act.pending}>
                Reject
              </Button>
              <Button variant="ink" icon={<Check className="h-4 w-4" />} onClick={() => decide('approved')} loading={act.pending}>
                Approve
              </Button>
            </>
          ) : undefined
        }
      >
        {selected && (
          <div className="space-y-6">
            <StatusBadge meta={LEAVE_STATUS[selected.status]} />
            <KeyValue
              items={[
                { label: 'Student', value: <Link href={`/admin/students/${selected.studentId}`} className="text-brand-700 hover:underline">{studentById.get(selected.studentId)?.name} · {studentById.get(selected.studentId)?.code}</Link> },
                { label: 'Room', value: db.rooms.find((r) => r.id === db.allocations.find((a) => a.studentId === selected.studentId && a.status === 'active')?.roomId)?.number ?? '—' },
                { label: 'Departure', value: `${formatDate(selected.startDate)} · ${formatClock(selected.departureTime)}` },
                { label: 'Return', value: `${formatDate(selected.endDate)} · ${formatClock(selected.returnTime)}` },
                { label: 'Destination', value: selected.destination },
                { label: 'Emergency contact', value: selected.emergencyContact },
                { label: 'Document', value: selected.documentName ?? 'None' },
                { label: 'Duration', value: `${daysBetween(selected.startDate, selected.endDate) + 1} day(s)` },
              ]}
            />
            <div>
              <p className="label">Reason</p>
              <p className="rounded-md bg-paper-100 px-3 py-2 text-sm text-ink-700">{selected.reason}</p>
            </div>
            {selected.reviewNote && (
              <div>
                <p className="label">Review</p>
                <p className="text-sm text-ink-700">
                  {selected.reviewNote} <span className="text-ink-400">— {selected.reviewedBy}, {formatDateTime(selected.reviewedAt)}</span>
                </p>
              </div>
            )}
            {['pending', 'clarification'].includes(selected.status) && (
              <TextArea label="Remarks to student" hint="Required when rejecting or asking for clarification." rows={3} value={note} onChange={(e) => setNote(e.target.value)} error={act.errorFor('note')} />
            )}
          </div>
        )}
      </Drawer>
    </>
  );
}
