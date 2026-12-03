'use client';

import { Printer } from 'lucide-react';
import { BrandLockup } from '@/components/art/Brand';
import { ModuleGuard } from '@/components/portal/ModuleGuard';
import { SectionCard } from '@/components/shared/Bits';
import { Button } from '@/components/ui/Button';
import { ColumnChart, HBarChart, Ring, StackBar } from '@/components/ui/Charts';
import { TableWrap } from '@/components/ui/Data';
import { PageHeader, Stat } from '@/components/ui/Display';
import { COMPLAINT_CATEGORY, COMPLAINT_STATUS, LEAVE_STATUS, LEAVE_TYPE, MAINTENANCE_STATUS, MEAL_LABEL, MEALS, PAYMENT_TYPE } from '@/lib/labels';
import { feedbackStats } from '@/lib/services/foodService';
import { mealSavings } from '@/lib/services/mealService';
import { isOpen } from '@/lib/services/complaintService';
import { paidAmount, paymentTotals } from '@/lib/services/paymentService';
import { activeAllocations, capacityStats, roomOccupancy, roomStatus } from '@/lib/services/roomService';
import { useDb } from '@/lib/store/store';
import type { ComplaintCategory, ComplaintStatus, LeaveStatus, LeaveType, MaintenanceStatus, PaymentType } from '@/lib/types';
import { avg, formatINR, groupCount, parseDate, pct, todayKey } from '@/lib/utils';

export default function ReportsPage() {
  return (
    <ModuleGuard module="reports">
      <Reports />
    </ModuleGuard>
  );
}

function Reports() {
  const db = useDb();
  const index = activeAllocations(db);
  const overall = capacityStats(db);
  const t = todayKey();

  // Occupancy & vacancy
  const byBlock = db.blocks.map((b) => ({ b, s: capacityStats(db, (r) => r.blockId === b.id) }));
  const vacantRooms = db.rooms
    .map((r) => ({ r, o: roomOccupancy(db, r, index), st: roomStatus(db, r, index) }))
    .filter((x) => x.st === 'available' || x.st === 'partial')
    .sort((a, b) => b.o.available - a.o.available);

  // Complaints
  const byCategory = groupCount(db.complaints, (c) => c.category);
  const resolutionHours = db.complaints
    .map((c) => {
      const resolved = c.timeline.find((e) => e.status === 'resolved');
      return resolved ? (parseDate(resolved.at).getTime() - parseDate(c.createdAt).getTime()) / 3_600_000 : null;
    })
    .filter((x): x is number => x !== null);

  // Leave
  const leaveByType = groupCount(db.leaves, (l) => l.type);
  const leaveByStatus = groupCount(db.leaves, (l) => l.status);

  // Food
  const fb = feedbackStats(db.feedback);
  const saved = mealSavings(db);

  // Payments
  const pay = paymentTotals(db.payments);
  const payByType = (Object.keys(PAYMENT_TYPE) as PaymentType[]).map((type) => {
    const list = db.payments.filter((p) => p.type === type);
    const billed = list.reduce((s, p) => s + p.amount, 0);
    const collected = list.reduce((s, p) => s + paidAmount(p), 0);
    return { type, billed, collected };
  });

  // Maintenance
  const mByStatus = groupCount(db.maintenance, (m) => m.status);
  const mOverdue = db.maintenance.filter((m) => m.status !== 'completed' && m.dueDate < t).length;

  return (
    <>
      <div className="mb-6 hidden items-end justify-between border-b border-paper-200 pb-4 print:flex">
        <BrandLockup className="!w-72" />
        <p className="text-xs text-ink-500">Hostel report · {t}</p>
      </div>
      <PageHeader
        title="Reports"
        description="Every figure below is calculated live from the current hostel records."
        actions={
          <Button variant="secondary" icon={<Printer className="h-4 w-4" />} onClick={() => window.print()}>
            Print report
          </Button>
        }
      />

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-brand-700">Occupancy & vacancy</h2>
      <div className="grid gap-4 lg:grid-cols-[1fr_2fr]">
        <section className="card flex flex-col items-center justify-center gap-3 p-6">
          <Ring value={overall.percent} size={150} stroke={14} label="Occupancy" sub={`${overall.occupied} of ${overall.usableBeds} beds`} />
          <p className="text-center text-xs text-ink-500">
            {overall.available} vacant beds · {overall.blockedBeds} beds out of service
          </p>
        </section>
        <SectionCard title="By block">
          <TableWrap>
            <table className="table-base">
              <thead>
                <tr>
                  <th>Block</th>
                  <th className="text-right">Rooms</th>
                  <th className="text-right">Beds in service</th>
                  <th className="text-right">Occupied</th>
                  <th className="text-right">Vacant</th>
                  <th className="w-40">Occupancy</th>
                </tr>
              </thead>
              <tbody>
                {byBlock.map(({ b, s }) => (
                  <tr key={b.id}>
                    <td className="whitespace-nowrap font-medium">
                      {b.name} <span className="text-xs text-ink-400">{db.hostels.find((h) => h.id === b.hostelId)?.code}</span>
                    </td>
                    <td className="text-right tabular-nums">{s.rooms}</td>
                    <td className="text-right tabular-nums">{s.usableBeds}</td>
                    <td className="text-right tabular-nums">{s.occupied}</td>
                    <td className="text-right tabular-nums text-emerald-700">{s.available}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 flex-1 rounded-full bg-paper-200">
                          <div className="h-full rounded-full bg-ink-800" style={{ width: `${s.percent}%` }} />
                        </div>
                        <span className="w-9 text-right text-xs tabular-nums">{s.percent}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        </SectionCard>
      </div>
      <SectionCard title={`Rooms with vacancy (${vacantRooms.length})`} className="mt-4">
        <div className="flex flex-wrap gap-2 p-5">
          {vacantRooms.map(({ r, o }) => (
            <span key={r.id} className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">
              {r.number} · {o.available} free
            </span>
          ))}
        </div>
      </SectionCard>

      <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wider text-brand-700">Complaints</h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Total complaints" value={db.complaints.length} />
        <Stat label="Open" value={db.complaints.filter(isOpen).length} tone="warning" />
        <Stat label="Resolution rate" value={`${pct(db.complaints.filter((c) => ['resolved', 'confirmed'].includes(c.status)).length, db.complaints.length)}%`} tone="success" />
        <Stat label="Avg. time to resolve" value={resolutionHours.length ? `${(avg(resolutionHours) / 24).toFixed(1)} days` : '—'} hint={`${resolutionHours.length} resolved`} />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <SectionCard title="By category">
          <div className="p-5">
            <HBarChart data={(Object.keys(COMPLAINT_CATEGORY) as ComplaintCategory[]).map((c) => ({ label: COMPLAINT_CATEGORY[c], value: byCategory[c] ?? 0 })).sort((a, b) => b.value - a.value)} />
          </div>
        </SectionCard>
        <SectionCard title="By status">
          <div className="p-5">
            <ColumnChart data={(Object.keys(COMPLAINT_STATUS) as ComplaintStatus[]).map((s) => ({ label: COMPLAINT_STATUS[s].label, value: db.complaints.filter((c) => c.status === s).length, tone: s === 'reopened' ? '#DC143C' : s === 'confirmed' || s === 'resolved' ? '#3F7D5C' : '#1C2951' }))} />
          </div>
        </SectionCard>
      </div>

      <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wider text-brand-700">Leave</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="By type">
          <div className="p-5">
            <HBarChart data={(Object.keys(LEAVE_TYPE) as LeaveType[]).map((x) => ({ label: LEAVE_TYPE[x], value: leaveByType[x] ?? 0 }))} />
          </div>
        </SectionCard>
        <SectionCard title="By decision">
          <div className="p-5">
            <StackBar
              parts={(Object.keys(LEAVE_STATUS) as LeaveStatus[]).map((s, i) => ({ label: LEAVE_STATUS[s].label, value: leaveByStatus[s] ?? 0, color: ['#EFA52B', '#3F7D5C', '#DC143C', '#7584AE', '#DCD2C0'][i] }))}
            />
            <p className="mt-4 text-sm text-ink-600">
              Approval rate: <span className="font-semibold">{pct(leaveByStatus.approved ?? 0, (leaveByStatus.approved ?? 0) + (leaveByStatus.rejected ?? 0))}%</span> of decided requests.
            </p>
          </div>
        </SectionCard>
      </div>

      <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wider text-brand-700">Food & mess</h2>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Plates not cooked · 30 days" value={saved.plates} hint={`${saved.fromOptOuts} from opt-outs`} tone="success" />
        <Stat label="Food saved" value={`~${saved.kg} kg`} />
        <Stat label="Cost saved" value={formatINR(saved.rupees)} hint={`at ${formatINR(db.settings.plateCost)} a plate`} />
        <Stat label="Food ratings" value={fb.all.count} hint={`${fb.all.overall.toFixed(2)}★ overall`} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Average by aspect">
          <div className="p-5">
            <HBarChart
              max={5}
              format={(v) => `${v.toFixed(2)}★`}
              data={[
                { label: 'Taste', value: fb.all.taste },
                { label: 'Quality', value: fb.all.quality },
                { label: 'Quantity', value: fb.all.quantity },
                { label: 'Hygiene', value: fb.all.hygiene },
                { label: 'Overall', value: fb.all.overall, tone: '#DC143C' },
              ]}
            />
          </div>
        </SectionCard>
        <SectionCard title="Overall by meal">
          <div className="p-5">
            <ColumnChart data={MEALS.map((m) => ({ label: MEAL_LABEL[m], value: Number(fb.byMeal[m].overall.toFixed(2)) }))} format={(v) => v.toFixed(1)} />
          </div>
        </SectionCard>
      </div>

      <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wider text-brand-700">Payments</h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Billed" value={formatINR(pay.billed)} />
        <Stat label="Collected" value={formatINR(pay.collected)} tone="success" hint={`${pct(pay.collected, pay.billed)}%`} />
        <Stat label="Outstanding" value={formatINR(pay.outstanding)} tone="warning" />
        <Stat label="Overdue" value={formatINR(pay.overdueAmount)} tone="brand" hint={`${pay.overdueCount} records`} />
      </div>
      <SectionCard title="Collection by fee type" className="mt-4">
        <div className="p-5">
          <HBarChart data={payByType.map((p) => ({ label: PAYMENT_TYPE[p.type], value: pct(p.collected, p.billed), hint: `${formatINR(p.collected)} / ${formatINR(p.billed)}` }))} max={100} format={(v) => `${v}%`} />
        </div>
      </SectionCard>

      <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wider text-brand-700">Maintenance</h2>
      <SectionCard title={`Tasks by status · ${mOverdue} overdue`}>
        <div className="p-5">
          <StackBar parts={(Object.keys(MAINTENANCE_STATUS) as MaintenanceStatus[]).map((s, i) => ({ label: MAINTENANCE_STATUS[s].label, value: mByStatus[s] ?? 0, color: ['#A2ADCB', '#4F5F90', '#EFA52B', '#3F7D5C'][i] }))} />
        </div>
      </SectionCard>
    </>
  );
}
