'use client';

import Link from 'next/link';
import { ArrowRight, BedDouble, CalendarCheck, ClipboardList, CreditCard, Plus, Utensils } from 'lucide-react';
import { RoomArt } from '@/components/art/Scenes';
import { useCurrentStudent } from '@/components/portal/useCurrent';
import { ComplaintStepper, NoticeList, SectionCard } from '@/components/shared/Bits';
import { GateStatus } from '@/components/shared/GateStatus';
import { ButtonLink } from '@/components/ui/Button';
import { Avatar, Badge, StatusBadge } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAction, useNow } from '@/lib/hooks';
import { COMPLAINT_STATUS, dayKeyOf, LEAVE_STATUS, LEAVE_TYPE, MEAL_LABEL } from '@/lib/labels';
import { complaintsFor, isOpen } from '@/lib/services/complaintService';
import { mealNow } from '@/lib/services/foodService';
import { isMealLocked, mealPlanFor, toggleMealOptOut } from '@/lib/services/mealService';
import type { Database, MealKey } from '@/lib/types';
import { leavesFor } from '@/lib/services/leaveService';
import { visibleNotices } from '@/lib/services/noticeService';
import { notificationsFor } from '@/lib/services/notificationService';
import { outstanding, paymentsFor, paymentStatus } from '@/lib/services/paymentService';
import { studentRoom } from '@/lib/services/studentService';
import { addDays, formatClock, formatDate, formatINR, formatShortDate, relativeTime, toDateKey, todayKey } from '@/lib/utils';

function greeting(d: Date | null) {
  if (!d) return 'Welcome';
  const h = d.getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default function StudentDashboard() {
  const { db, session, student } = useCurrentStudent();
  const now = useNow(60_000);
  if (!student) return <EmptyState art="lock" title="Student record not found" description="Your account is not linked to a student record. Contact the hostel office." />;

  const room = studentRoom(db, student.id);
  const complaints = complaintsFor(db, student.id);
  const openComplaints = complaints.filter(isOpen);
  const leaves = leavesFor(db, student.id);
  const payments = paymentsFor(db, student.id);
  const due = payments.filter((p) => outstanding(p) > 0);
  const totalDue = due.reduce((s, p) => s + outstanding(p), 0);
  const nextDue = [...due].sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
  const notices = visibleNotices(db, session).slice(0, 3);
  const notifications = notificationsFor(db, session).slice(0, 5);

  const meal = now ? mealNow(db.settings, now) : null;
  const mealDay = now && meal ? dayKeyOf(meal.tomorrow ? addDays(now, 1) : now) : null;
  const mealEntry = meal && mealDay ? db.menu[mealDay][meal.meal] : null;

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <section className="card overflow-hidden">
        <div className="grid items-center md:grid-cols-[1.4fr_1fr]">
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-ink-400">{now ? formatDate(now.toISOString()) : ' '}</p>
            <h1 className="mt-1 text-2xl font-bold">
              {greeting(now)}, {student.name.split(' ')[0]}
            </h1>
            <p className="mt-1 text-sm text-ink-500">
              {student.code} · {student.department} · Year {student.year}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {room ? (
                <Badge tone="ink">
                  <BedDouble className="h-3 w-3" /> {room.room.number} · Bed {room.bed.label}
                </Badge>
              ) : (
                <Badge tone="warning">Room allocation pending</Badge>
              )}
              {openComplaints.length > 0 && <Badge tone="info">{openComplaints.length} open complaint{openComplaints.length > 1 ? 's' : ''}</Badge>}
              {totalDue > 0 && <Badge tone={due.some((p) => paymentStatus(p) === 'overdue') ? 'danger' : 'warning'}>{formatINR(totalDue)} due</Badge>}
            </div>
          </div>
          <div className="hidden h-full border-l border-paper-100 bg-paper-100 p-4 md:block">
            <RoomArt className="mx-auto max-w-[280px]" />
          </div>
        </div>
      </section>

      {/* Room / meal / gate */}
      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="My room" action={<Link href="/student/hostel" className="text-xs font-semibold text-brand-700 hover:text-brand-800">Details →</Link>}>
          {room ? (
            <div className="p-5">
              <p className="text-3xl font-bold tracking-tight text-ink-900">{room.room.number}</p>
              <p className="mt-1 text-sm text-ink-500">
                Bed {room.bed.label} · {room.floor?.label} floor · {room.block?.name}, {room.hostel?.name}
              </p>
              <div className="mt-4">
                <p className="text-2xs font-semibold uppercase tracking-wider text-ink-400">Roommates</p>
                {room.roommates.length ? (
                  <ul className="mt-2 space-y-2">
                    {room.roommates.map((r) => (
                      <li key={r.student.id} className="flex items-center gap-2 text-sm">
                        <Avatar name={r.student.name} size="sm" tone="paper" />
                        <span className="min-w-0 flex-1 truncate">{r.student.name}</span>
                        <span className="text-xs text-ink-400">Bed {r.bed.label}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-ink-500">No roommates yet.</p>
                )}
              </div>
            </div>
          ) : (
            <EmptyState compact art="room" title="No room yet" description="The warden office will allocate your room soon. You'll be notified." />
          )}
        </SectionCard>

        <SectionCard title={meal ? (meal.state === 'serving' ? `Now serving · ${MEAL_LABEL[meal.meal]}` : `Next meal · ${MEAL_LABEL[meal.meal]}${meal.tomorrow ? ' (tomorrow)' : ''}`) : 'Next meal'} action={<Link href="/student/food" className="text-xs font-semibold text-brand-700 hover:text-brand-800">Menu →</Link>}>
          <div className="p-5">
            {meal && mealEntry ? (
              <>
                <p className="text-xs font-medium text-ink-500">
                  {formatClock(db.settings.mealTimings[meal.meal].start)} – {formatClock(db.settings.mealTimings[meal.meal].end)}
                </p>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {mealEntry.items.map((i) => (
                    <li key={i} className="rounded bg-paper-100 px-2 py-1 text-xs text-ink-700">
                      {i}
                    </li>
                  ))}
                </ul>
                {mealEntry.special && <p className="mt-3 text-xs font-semibold text-marigold-700">★ {mealEntry.special}</p>}
                <NextMealPlan db={db} studentId={student.id} meal={meal.meal} tomorrow={meal.tomorrow} />
                <Link href="/student/food?rate=1" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-ink-600 hover:text-ink-900">
                  <Utensils className="h-3.5 w-3.5" /> Rate a meal
                </Link>
              </>
            ) : (
              <div className="h-24 animate-shimmer rounded bg-paper-100" />
            )}
          </div>
        </SectionCard>

        <div className="space-y-4">
          <GateStatus />
          <div className="grid grid-cols-2 gap-3">
            <ButtonLink href="/student/complaints?new=1" variant="secondary" icon={<Plus className="h-4 w-4" />}>
              Complaint
            </ButtonLink>
            <ButtonLink href="/student/leave?new=1" variant="secondary" icon={<Plus className="h-4 w-4" />}>
              Leave
            </ButtonLink>
          </div>
        </div>
      </div>

      {/* Complaints / leave / payments */}
      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="Complaints" action={<Link href="/student/complaints" className="text-xs font-semibold text-brand-700 hover:text-brand-800">All →</Link>}>
          {complaints.length ? (
            <ul className="divide-y divide-paper-100">
              {complaints.slice(0, 3).map((c) => (
                <li key={c.id} className="px-5 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <Link href={`/student/complaints?id=${c.id}`} className="min-w-0 text-sm font-medium text-ink-900 hover:text-brand-700">
                      <span className="block truncate">{c.title}</span>
                    </Link>
                    <StatusBadge meta={COMPLAINT_STATUS[c.status]} />
                  </div>
                  <ComplaintStepper complaint={c} />
                  <p className="mt-1.5 text-2xs text-ink-400">
                    {c.code} · updated {relativeTime(c.updatedAt)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState compact art="tools" title="No complaints" description="Everything working? Great." />
          )}
        </SectionCard>

        <SectionCard title="Leave" action={<Link href="/student/leave" className="text-xs font-semibold text-brand-700 hover:text-brand-800">All →</Link>}>
          {leaves.length ? (
            <ul className="divide-y divide-paper-100">
              {leaves.slice(0, 3).map((l) => (
                <li key={l.id} className="flex items-start justify-between gap-2 px-5 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink-900">
                      {LEAVE_TYPE[l.type]} · {l.destination.split(',')[0]}
                    </p>
                    <p className="text-xs text-ink-400">
                      {formatShortDate(l.startDate)} – {formatShortDate(l.endDate)}
                    </p>
                  </div>
                  <StatusBadge meta={LEAVE_STATUS[l.status]} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState compact art="calendar" title="No leave requests" action={<ButtonLink href="/student/leave?new=1" size="sm" variant="secondary">Apply for leave</ButtonLink>} />
          )}
        </SectionCard>

        <SectionCard title="Payments" action={<Link href="/student/payments" className="text-xs font-semibold text-brand-700 hover:text-brand-800">Statement →</Link>}>
          <div className="p-5">
            <p className="text-xs text-ink-500">Outstanding</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{formatINR(totalDue)}</p>
            {nextDue ? (
              <p className="mt-2 text-sm text-ink-600">
                Next: <span className="font-medium">{nextDue.title}</span>
                <br />
                <span className={paymentStatus(nextDue) === 'overdue' ? 'font-semibold text-brand-700' : 'text-ink-500'}>
                  {formatINR(outstanding(nextDue))} {paymentStatus(nextDue) === 'overdue' ? 'overdue since' : 'due by'} {formatDate(nextDue.dueDate)}
                </span>
              </p>
            ) : (
              <p className="mt-2 text-sm text-emerald-700">All fees paid. Thank you!</p>
            )}
            <div className="mt-4 flex items-center gap-3 text-xs text-ink-500">
              <CreditCard className="h-4 w-4" /> {payments.length} fee records
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Notices + notifications */}
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <SectionCard title="Notices" action={<Link href="/student/notices" className="text-xs font-semibold text-brand-700 hover:text-brand-800">All notices →</Link>}>
          <NoticeList notices={notices} />
        </SectionCard>
        <SectionCard title="Recent updates">
          {notifications.length ? (
            <ul className="divide-y divide-paper-100">
              {notifications.map((n) => (
                <li key={n.id}>
                  <Link href={n.link} className="flex items-start gap-3 px-5 py-3 hover:bg-paper">
                    <span className="mt-0.5 text-ink-400">
                      {n.kind === 'complaint' ? <ClipboardList className="h-4 w-4" /> : n.kind === 'leave' ? <CalendarCheck className="h-4 w-4" /> : n.kind === 'payment' ? <CreditCard className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-ink-900">{n.title}</span>
                      <span className="block truncate text-xs text-ink-500">{n.body}</span>
                    </span>
                    <span className="shrink-0 text-2xs text-ink-400">{relativeTime(n.createdAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState compact art="bell" title="No updates yet" />
          )}
        </SectionCard>
      </div>
    </div>
  );
}

function NextMealPlan({ db, studentId, meal, tomorrow }: { db: Database; studentId: string; meal: MealKey; tomorrow: boolean }) {
  const { run, pending } = useAction({ latency: 120 });
  if (!db.allocations.some((a) => a.studentId === studentId && a.status === 'active')) return null;
  const date = tomorrow ? toDateKey(addDays(new Date(), 1)) : todayKey();
  const plan = mealPlanFor(db, studentId, date, meal);
  const locked = isMealLocked(db.settings, date, meal);
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-md bg-paper-100 px-3 py-2 text-xs">
      <span className="font-medium text-ink-700">
        {plan.state === 'on_leave' ? `Skipped · you're on leave (${plan.leave?.code})` : plan.state === 'opted_out' ? 'You are skipping this meal' : 'Your plate is counted'}
      </span>
      {plan.state !== 'on_leave' &&
        (locked ? (
          <span className="text-ink-400">Changes closed</span>
        ) : (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => toggleMealOptOut(studentId, date, meal), (s) => (s === 'opted_out' ? `${MEAL_LABEL[meal]} skipped.` : `${MEAL_LABEL[meal]} restored.`))}
            className="font-semibold text-brand-700 hover:text-brand-800"
          >
            {plan.state === 'opted_out' ? 'Undo skip' : 'Skip this meal'}
          </button>
        ))}
    </div>
  );
}
