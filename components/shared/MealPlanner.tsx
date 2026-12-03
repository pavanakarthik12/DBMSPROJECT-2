'use client';

import { Check, Lock, Plane, X } from 'lucide-react';
import { useAction, useNow } from '@/lib/hooks';
import { MEAL_LABEL, MEALS } from '@/lib/labels';
import { isMealLocked, mealPlanFor, optOutDeadline, planDates, setDayOptOut, studentPlanSummary, toggleMealOptOut } from '@/lib/services/mealService';
import type { Database, MealKey } from '@/lib/types';
import { cn, formatClock, parseDate, todayKey } from '@/lib/utils';

const dayFmt = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

/**
 * Seven-day meal plan for a student: tap a meal to skip it (or undo the skip)
 * until the cut-off. Meals during approved leave are skipped automatically.
 */
export function MealPlanner({ db, studentId }: { db: Database; studentId: string }) {
  const now = useNow(60_000);
  const { run, pending } = useAction({ latency: 120 });
  if (!now) return <div className="h-64 animate-shimmer rounded-lg bg-paper-100" />;

  const dates = planDates(now);
  const today = todayKey();
  const summary = studentPlanSummary(db, studentId);
  const cutoffHours = db.settings.mealOptOutCutoffMinutes / 60;

  const toggle = (date: string, meal: MealKey) =>
    run(() => toggleMealOptOut(studentId, date, meal), (state) => (state === 'opted_out' ? `${MEAL_LABEL[meal]} skipped. The mess will cook one plate less.` : `${MEAL_LABEL[meal]} restored. Your plate is back on.`));

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-500">
        <Legend className="border-emerald-200 bg-emerald-50 text-emerald-700" icon={<Check className="h-3 w-3" />} label="Eating" />
        <Legend className="border-brand-200 bg-brand-50 text-brand-700" icon={<X className="h-3 w-3" />} label="Skipping" />
        <Legend className="border-ink-100 bg-ink-50 text-ink-500" icon={<Plane className="h-3 w-3" />} label="On leave" />
        <Legend className="border-paper-200 bg-paper-100 text-ink-400" icon={<Lock className="h-3 w-3" />} label={`Locked (${cutoffHours} h before)`} />
        <span className="ml-auto font-medium text-ink-700">
          {summary.skipped} skipped · {summary.leave} on leave this week
        </span>
      </div>

      <div className="mt-4 overflow-x-auto scrollbar-thin">
        <table className="w-full min-w-[560px] border-separate border-spacing-1.5 text-sm">
          <thead>
            <tr>
              <th className="w-28 text-left text-2xs font-semibold uppercase tracking-wider text-ink-400">Day</th>
              {MEALS.map((m) => (
                <th key={m} className="text-left text-2xs font-semibold uppercase tracking-wider text-ink-400">
                  {MEAL_LABEL[m]} <span className="font-normal normal-case tracking-normal">{formatClock(db.settings.mealTimings[m].start)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dates.map((date) => {
              const plans = MEALS.map((meal) => ({ meal, plan: mealPlanFor(db, studentId, date, meal), locked: isMealLocked(db.settings, date, meal, now) }));
              const changeable = plans.filter((p) => !p.locked && p.plan.state !== 'on_leave');
              const allSkipped = changeable.length > 0 && changeable.every((p) => p.plan.state === 'opted_out');
              return (
                <tr key={date}>
                  <th scope="row" className="text-left align-middle font-normal">
                    <span className={cn('block text-sm font-semibold', date === today ? 'text-brand-700' : 'text-ink-900')}>{date === today ? 'Today' : dayFmt.format(parseDate(date)).split(',')[0]}</span>
                    <span className="block text-2xs text-ink-400">{dayFmt.format(parseDate(date))}</span>
                    {changeable.length > 0 && (
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => run(() => setDayOptOut(studentId, date, !allSkipped), (n) => (allSkipped ? `Restored ${n} meal(s).` : `Skipped ${n} meal(s).`))}
                        className="mt-0.5 text-2xs font-semibold text-ink-500 underline-offset-2 hover:text-ink-900 hover:underline"
                      >
                        {allSkipped ? 'Restore day' : 'Skip day'}
                      </button>
                    )}
                  </th>
                  {plans.map(({ meal, plan, locked }) => {
                    const state = plan.state;
                    const label =
                      state === 'on_leave'
                        ? `On leave (${plan.leave?.code})`
                        : state === 'opted_out'
                          ? locked
                            ? 'Skipped'
                            : 'Skipping · undo'
                          : locked
                            ? 'Eating'
                            : 'Eating · skip';
                    const deadline = optOutDeadline(db.settings, date, meal);
                    return (
                      <td key={meal}>
                        <button
                          type="button"
                          disabled={locked || state === 'on_leave' || pending}
                          onClick={() => toggle(date, meal)}
                          aria-label={`${MEAL_LABEL[meal]} on ${dayFmt.format(parseDate(date))}: ${label}`}
                          title={locked ? 'Changes closed for this meal' : state === 'on_leave' ? 'Skipped automatically during approved leave' : `Change until ${formatClock(`${String(deadline.getHours()).padStart(2, '0')}:${String(deadline.getMinutes()).padStart(2, '0')}`)}`}
                          className={cn(
                            'flex h-11 w-full items-center gap-1.5 rounded-md border px-2.5 text-left text-xs font-medium transition-colors',
                            state === 'on_leave' && 'cursor-default border-ink-100 bg-ink-50 text-ink-500',
                            state === 'opted_out' && 'border-brand-200 bg-brand-50 text-brand-700',
                            state === 'eating' && 'border-emerald-200 bg-emerald-50 text-emerald-800',
                            locked && state !== 'on_leave' && 'cursor-default opacity-60',
                            !locked && state === 'eating' && 'hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700',
                            !locked && state === 'opted_out' && 'hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800',
                          )}
                        >
                          {state === 'on_leave' ? <Plane className="h-3.5 w-3.5 shrink-0" /> : locked ? <Lock className="h-3.5 w-3.5 shrink-0" /> : state === 'opted_out' ? <X className="h-3.5 w-3.5 shrink-0" /> : <Check className="h-3.5 w-3.5 shrink-0" />}
                          <span className="truncate">{label}</span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-ink-500">
        Skipping helps the mess cook only what is eaten. Changes close {cutoffHours} hours before each meal. Approved leave skips meals automatically.
      </p>
    </div>
  );
}

function Legend({ className, icon, label }: { className: string; icon: React.ReactNode; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn('inline-flex h-4 w-4 items-center justify-center rounded border', className)}>{icon}</span>
      {label}
    </span>
  );
}
