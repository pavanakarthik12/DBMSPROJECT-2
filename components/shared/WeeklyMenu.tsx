'use client';

import { useEffect, useState } from 'react';
import { Coffee, Moon, Sun, Sunrise } from 'lucide-react';
import { Segmented } from '@/components/ui/Data';
import { DAY_LABEL, dayKeyOf, DAYS, MEAL_LABEL, MEALS } from '@/lib/labels';
import { useDb } from '@/lib/store/store';
import type { DayKey, MealKey } from '@/lib/types';
import { cn, formatClock } from '@/lib/utils';

const MEAL_ICON: Record<MealKey, typeof Sun> = { breakfast: Sunrise, lunch: Sun, snacks: Coffee, dinner: Moon };

export function WeeklyMenu({ highlightMeal }: { highlightMeal?: MealKey }) {
  const db = useDb();
  const [day, setDay] = useState<DayKey>('mon');
  const [today, setToday] = useState<DayKey | null>(null);
  useEffect(() => {
    const t = dayKeyOf(new Date());
    setDay(t);
    setToday(t);
  }, []);

  return (
    <div>
      <Segmented
        label="Day of week"
        value={day}
        onChange={setDay}
        options={DAYS.map((d) => ({ value: d, label: d === today ? `${DAY_LABEL[d].slice(0, 3)} · Today` : DAY_LABEL[d].slice(0, 3) }))}
      />
      <h3 className="mt-5 text-sm font-semibold text-ink-900">{DAY_LABEL[day]}</h3>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {MEALS.map((meal) => {
          const Icon = MEAL_ICON[meal];
          const entry = db.menu[day][meal];
          const hl = day === today && highlightMeal === meal;
          return (
            <li key={meal} className={cn('rounded-lg border bg-white p-4', hl ? 'border-brand-600 ring-1 ring-brand-600' : 'border-paper-200')}>
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink-900">
                  <Icon className="h-4 w-4 text-marigold-500" aria-hidden />
                  {MEAL_LABEL[meal]}
                </span>
                {hl && <span className="rounded bg-brand-600 px-1.5 py-0.5 text-2xs font-bold uppercase tracking-wide text-white">Next</span>}
              </div>
              <p className="mt-0.5 text-2xs tabular-nums text-ink-400">
                {formatClock(db.settings.mealTimings[meal].start)} – {formatClock(db.settings.mealTimings[meal].end)}
              </p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {entry.items.map((it) => (
                  <li key={it} className="rounded bg-paper-100 px-2 py-1 text-xs text-ink-700">
                    {it}
                  </li>
                ))}
              </ul>
              {entry.special && <p className="mt-2 text-xs font-semibold text-marigold-700">★ {entry.special}</p>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
