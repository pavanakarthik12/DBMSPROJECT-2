'use client';

import { useState } from 'react';
import { Lock } from 'lucide-react';
import { StackBar } from '@/components/ui/Charts';
import { TableWrap } from '@/components/ui/Data';
import { TextInput } from '@/components/ui/Form';
import { Button } from '@/components/ui/Button';
import { useAction, useNow } from '@/lib/hooks';
import { FOOD_PREF, MEAL_LABEL, MEALS } from '@/lib/labels';
import { mealNow } from '@/lib/services/foodService';
import { headcountForecast, updateOptOutSettings, type Headcount } from '@/lib/services/mealService';
import type { Database, FoodPreference } from '@/lib/types';
import { cn, formatClock, formatShortDate, parseDate, todayKey } from '@/lib/utils';

const PREF_COLOR: Record<FoodPreference, string> = { veg: '#3F7D5C', non_veg: '#DC143C', jain: '#EFA52B', other: '#7584AE' };
const weekday = new Intl.DateTimeFormat('en-IN', { weekday: 'short' });

/** How many plates the mess should prepare, meal by meal, for the coming week. */
export function MessHeadcount({ db, canEditSettings = true }: { db: Database; canEditSettings?: boolean }) {
  const now = useNow(60_000);
  const forecast = headcountForecast(db);
  const today = todayKey();
  const todayMeals = forecast[0].meals;
  const next = now ? mealNow(db.settings, now) : null;
  const highlight = next ? (next.tomorrow ? forecast[1]?.meals.find((h) => h.meal === next.meal) : todayMeals.find((h) => h.meal === next.meal)) : undefined;
  const [cfg, setCfg] = useState({ cutoff: String(db.settings.mealOptOutCutoffMinutes), cost: String(db.settings.plateCost) });
  const save = useAction();

  return (
    <div className="space-y-6 p-5">
      <div>
        <h3 className="text-sm font-semibold text-ink-900">Today · plates to prepare</h3>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {todayMeals.map((h) => (
            <MealCard key={h.meal} h={h} start={db.settings.mealTimings[h.meal].start} highlighted={highlight === h} />
          ))}
        </ul>
      </div>

      <div>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h3 className="text-sm font-semibold text-ink-900">Next 7 days</h3>
          <p className="text-xs text-ink-500">Expected plates · skipped (opt-outs + leave) in brackets</p>
        </div>
        <TableWrap className="mt-3 rounded-lg border border-paper-200">
          <table className="table-base">
            <thead>
              <tr>
                <th>Day</th>
                {MEALS.map((m) => (
                  <th key={m} className="text-right">
                    {MEAL_LABEL[m]}
                  </th>
                ))}
                <th className="text-right">Day total</th>
              </tr>
            </thead>
            <tbody>
              {forecast.map((d) => (
                <tr key={d.date}>
                  <td className="whitespace-nowrap font-medium">
                    {d.date === today ? 'Today' : weekday.format(parseDate(d.date))} <span className="text-xs font-normal text-ink-400">{formatShortDate(d.date)}</span>
                  </td>
                  {d.meals.map((h) => (
                    <td key={h.meal} className="whitespace-nowrap text-right tabular-nums">
                      <span className="font-semibold">{h.expected}</span>{' '}
                      <span className="text-xs text-ink-400">({h.onLeave + h.optedOut})</span>
                      {h.locked && d.date === today && <Lock className="ml-1 inline h-3 w-3 text-ink-300" aria-label="locked" />}
                    </td>
                  ))}
                  <td className="text-right font-semibold tabular-nums">{d.meals.reduce((s, h) => s + h.expected, 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
        <p className="mt-2 text-xs text-ink-500">
          Counts lock {db.settings.mealOptOutCutoffMinutes / 60} hours before each meal — after that the number is final for the kitchen.
        </p>
      </div>

      {canEditSettings && (
        <form
          className="flex flex-wrap items-end gap-3 border-t border-paper-100 pt-5"
          onSubmit={(e) => {
            e.preventDefault();
            save.run(() => updateOptOutSettings({ mealOptOutCutoffMinutes: Math.round(Number(cfg.cutoff)), plateCost: Number(cfg.cost) }), 'Meal plan settings saved.');
          }}
          noValidate
        >
          <TextInput label="Opt-out cut-off (minutes before meal)" type="number" min={30} max={1440} step={15} value={cfg.cutoff} onChange={(e) => setCfg({ ...cfg, cutoff: e.target.value })} error={save.errorFor('mealOptOutCutoffMinutes')} wrapperClassName="w-60" />
          <TextInput label="Cost per plate (₹)" type="number" min={1} max={1000} value={cfg.cost} onChange={(e) => setCfg({ ...cfg, cost: e.target.value })} error={save.errorFor('plateCost')} wrapperClassName="w-40" />
          <Button type="submit" variant="ink" loading={save.pending}>
            Save
          </Button>
        </form>
      )}
    </div>
  );
}

function MealCard({ h, start, highlighted }: { h: Headcount; start: string; highlighted: boolean }) {
  const prefs = (Object.keys(FOOD_PREF) as FoodPreference[]).filter((p) => h.byPreference[p] > 0);
  return (
    <li className={cn('rounded-lg border bg-white p-4', highlighted ? 'border-brand-600 ring-1 ring-brand-600' : 'border-paper-200')}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">{MEAL_LABEL[h.meal]}</span>
        <span className="text-2xs tabular-nums text-ink-400">
          {formatClock(start)} {h.locked && <Lock className="ml-0.5 inline h-3 w-3" aria-label="final" />}
        </span>
      </div>
      <p className="mt-2 text-3xl font-extrabold tabular-nums text-ink-900">{h.expected}</p>
      <p className="text-xs text-ink-500">
        of {h.residents} residents · {h.optedOut} skipped · {h.onLeave} on leave
      </p>
      <StackBar className="mt-3" parts={prefs.map((p) => ({ label: FOOD_PREF[p], value: h.byPreference[p], color: PREF_COLOR[p] }))} />
    </li>
  );
}
