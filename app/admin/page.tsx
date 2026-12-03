'use client';

import Link from 'next/link';
import { BedDouble, CalendarCheck, ClipboardList, CreditCard, KeyRound, UserCheck, Users, Wrench } from 'lucide-react';
import { SectionCard } from '@/components/shared/Bits';
import { HBarChart, Ring, StackBar } from '@/components/ui/Charts';
import { Badge, PageHeader, Stat } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { ButtonLink } from '@/components/ui/Button';
import { canAccess } from '@/lib/auth/permissions';
import { COMPLAINT_STATUS, LEAVE_TYPE, PRIORITY, ROLE_LABEL } from '@/lib/labels';
import { isOpen } from '@/lib/services/complaintService';
import { onLeaveToday } from '@/lib/services/leaveService';
import { paymentStatus, paymentTotals } from '@/lib/services/paymentService';
import { activeAllocations, capacityStats } from '@/lib/services/roomService';
import { useDb, useSession } from '@/lib/store/store';
import { formatINR, formatNumber, formatShortDate, relativeTime, todayKey } from '@/lib/utils';

export default function AdminDashboard() {
  const db = useDb();
  const session = useSession();
  const role = session?.role;
  const stats = capacityStats(db);
  const index = activeAllocations(db);
  const activeStudents = db.students.filter((s) => s.status === 'active');
  const unallocated = activeStudents.filter((s) => !index.byStudent.has(s.id));
  const openComplaints = db.complaints.filter(isOpen);
  const pendingLeave = db.leaves.filter((l) => l.status === 'pending');
  const maintenance = db.maintenance.filter((m) => m.status !== 'completed');
  const pay = paymentTotals(db.payments);
  const away = onLeaveToday(db);
  const studentName = (id: string) => db.students.find((s) => s.id === id)?.name ?? 'Unknown';

  const blockRows = db.blocks.map((b) => {
    const s = capacityStats(db, (r) => r.blockId === b.id);
    const hostel = db.hostels.find((h) => h.id === b.hostelId);
    return { label: `${b.name} · ${hostel?.code}`, value: s.percent, hint: `${s.occupied}/${s.usableBeds}` };
  });

  const complaintParts = (['submitted', 'reviewed', 'assigned', 'in_progress', 'reopened'] as const).map((s, i) => ({
    label: COMPLAINT_STATUS[s].label,
    value: db.complaints.filter((c) => c.status === s).length,
    color: ['#A2ADCB', '#4F5F90', '#1C2951', '#EFA52B', '#DC143C'][i],
  }));

  return (
    <>
      <PageHeader
        title={`Hostel overview`}
        description={`${db.settings.academicYear} · ${db.settings.semester} · signed in as ${role ? ROLE_LABEL[role] : ''}`}
        actions={
          <>
            {canAccess(role, 'allocations') && (
              <ButtonLink href="/admin/allocations?new=1" icon={<KeyRound className="h-4 w-4" />}>
                Allocate room
              </ButtonLink>
            )}
            {canAccess(role, 'notices') && (
              <ButtonLink href="/admin/notices?new=1" variant="secondary">
                New notice
              </ButtonLink>
            )}
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat label="Total students" value={formatNumber(activeStudents.length)} hint={`${unallocated.length} awaiting a room`} icon={<Users className="h-4 w-4" />} href={canAccess(role, 'students') ? '/admin/students' : undefined} />
        <Stat label="Total beds" value={formatNumber(stats.totalBeds)} hint={`${stats.blockedBeds} out of service`} icon={<BedDouble className="h-4 w-4" />} href={canAccess(role, 'rooms') ? '/admin/rooms' : undefined} />
        <Stat label="Occupied beds" value={formatNumber(stats.occupied)} hint={`${stats.percent}% occupancy`} icon={<UserCheck className="h-4 w-4" />} tone="brand" />
        <Stat label="Available beds" value={formatNumber(stats.available)} hint={`${stats.statusCounts.available + stats.statusCounts.partial} rooms with space`} icon={<BedDouble className="h-4 w-4" />} tone="success" href={canAccess(role, 'allocations') ? '/admin/allocations' : undefined} />
        <Stat label="Open complaints" value={openComplaints.length} hint={`${openComplaints.filter((c) => c.priority === 'urgent' || c.priority === 'high').length} high priority`} icon={<ClipboardList className="h-4 w-4" />} tone="warning" href={canAccess(role, 'complaints') ? '/admin/complaints' : undefined} />
        <Stat label="Pending leave" value={pendingLeave.length} hint={`${away.length} students away today`} icon={<CalendarCheck className="h-4 w-4" />} href={canAccess(role, 'leave') ? '/admin/leave' : undefined} />
        <Stat label="Maintenance" value={maintenance.length} hint={`${maintenance.filter((m) => m.dueDate < todayKey()).length} overdue`} icon={<Wrench className="h-4 w-4" />} href={canAccess(role, 'maintenance') ? '/admin/maintenance' : undefined} />
        <Stat label="Pending payments" value={pay.pendingCount} hint={`${formatINR(pay.overdueAmount)} overdue`} icon={<CreditCard className="h-4 w-4" />} tone="warning" href={canAccess(role, 'payments') ? '/admin/payments' : undefined} />
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-3">
        <SectionCard title="Occupancy" action={canAccess(role, 'rooms') ? <Link href="/admin/rooms" className="text-xs font-semibold text-brand-700">Rooms →</Link> : undefined}>
          <div className="flex flex-col items-center gap-6 p-5 sm:flex-row sm:items-start">
            <Ring value={stats.percent} label="Overall occupancy" sub={`${stats.occupied}/${stats.usableBeds} beds`} />
            <div className="w-full flex-1">
              <HBarChart data={blockRows} format={(v) => `${v}%`} max={100} />
            </div>
          </div>
          <div className="border-t border-paper-100 px-5 py-3">
            <StackBar
              parts={[
                { label: 'Available', value: stats.statusCounts.available, color: '#3F7D5C' },
                { label: 'Partial', value: stats.statusCounts.partial, color: '#7584AE' },
                { label: 'Full', value: stats.statusCounts.full, color: '#1C2951' },
                { label: 'Maintenance', value: stats.statusCounts.maintenance, color: '#EFA52B' },
                { label: 'Reserved', value: stats.statusCounts.reserved, color: '#DC143C' },
                { label: 'Inactive', value: stats.statusCounts.inactive, color: '#DCD2C0' },
              ]}
            />
          </div>
        </SectionCard>

        <SectionCard title="Pending leave requests" action={canAccess(role, 'leave') ? <Link href="/admin/leave" className="text-xs font-semibold text-brand-700">Review →</Link> : undefined}>
          {pendingLeave.length ? (
            <ul className="divide-y divide-paper-100">
              {pendingLeave.slice(0, 6).map((l) => (
                <li key={l.id}>
                  <Link href={`/admin/leave?id=${l.id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-paper">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{studentName(l.studentId)}</span>
                      <span className="block truncate text-xs text-ink-500">
                        {LEAVE_TYPE[l.type]} · {formatShortDate(l.startDate)}–{formatShortDate(l.endDate)} · {l.destination.split(',')[0]}
                      </span>
                    </span>
                    <span className="shrink-0 text-2xs text-ink-400">{relativeTime(l.createdAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState compact art="calendar" title="No pending leave" description="All caught up." />
          )}
        </SectionCard>

        <SectionCard title="Complaints in progress" action={canAccess(role, 'complaints') ? <Link href="/admin/complaints" className="text-xs font-semibold text-brand-700">Manage →</Link> : undefined}>
          <div className="px-5 pt-4">
            <StackBar parts={complaintParts} />
          </div>
          {openComplaints.length ? (
            <ul className="mt-3 divide-y divide-paper-100 border-t border-paper-100">
              {[...openComplaints]
                .sort((a, b) => ['urgent', 'high', 'medium', 'low'].indexOf(a.priority) - ['urgent', 'high', 'medium', 'low'].indexOf(b.priority))
                .slice(0, 5)
                .map((c) => (
                  <li key={c.id}>
                    <Link href={`/admin/complaints?id=${c.id}`} className="flex items-center gap-3 px-5 py-2.5 hover:bg-paper">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{c.title}</span>
                        <span className="block truncate text-xs text-ink-500">
                          {c.code} · {studentName(c.studentId)}
                        </span>
                      </span>
                      <Badge tone={PRIORITY[c.priority].tone}>{PRIORITY[c.priority].label}</Badge>
                    </Link>
                  </li>
                ))}
            </ul>
          ) : (
            <EmptyState compact art="tools" title="No open complaints" />
          )}
        </SectionCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_1.3fr]">
        <SectionCard title="Students awaiting a room" action={canAccess(role, 'allocations') ? <Link href="/admin/allocations" className="text-xs font-semibold text-brand-700">Allocate →</Link> : undefined}>
          {unallocated.length ? (
            <ul className="divide-y divide-paper-100">
              {unallocated.slice(0, 6).map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 px-5 py-2.5">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{s.name}</span>
                    <span className="block text-xs text-ink-500">
                      {s.code} · {s.gender === 'female' ? 'Girls' : 'Boys'} hostel
                    </span>
                  </span>
                  {canAccess(role, 'allocations') && (
                    <ButtonLink href={`/admin/allocations?new=1&student=${s.id}`} size="sm" variant="secondary">
                      Allocate
                    </ButtonLink>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState compact art="room" title="Everyone has a room" />
          )}
        </SectionCard>
        <SectionCard title="Recent activity" action={canAccess(role, 'activity') ? <Link href="/admin/activity" className="text-xs font-semibold text-brand-700">Full log →</Link> : undefined}>
          <ul className="divide-y divide-paper-100">
            {db.activity.slice(0, 7).map((a) => (
              <li key={a.id} className="flex items-start gap-3 px-5 py-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" aria-hidden />
                <span className="min-w-0 flex-1 text-sm">
                  <span className="font-medium">{a.actorName}</span> <span className="text-ink-500">· {a.action}</span>
                  <span className="block truncate text-xs text-ink-500">{a.details}</span>
                </span>
                <span className="shrink-0 text-2xs text-ink-400">{relativeTime(a.at)}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      {canAccess(role, 'payments') && (
        <p className="mt-4 text-xs text-ink-400">
          Collected {formatINR(pay.collected)} of {formatINR(pay.billed)} billed this year ·{' '}
          {db.payments.filter((p) => paymentStatus(p) === 'paid').length} of {db.payments.length} fee records fully paid.
        </p>
      )}
    </>
  );
}
