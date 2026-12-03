'use client';

import { useEffect, useMemo, useState } from 'react';
import { Pencil } from 'lucide-react';
import { MessHeadcount } from '@/components/admin/MessHeadcount';
import { ModuleGuard } from '@/components/portal/ModuleGuard';
import { SectionCard } from '@/components/shared/Bits';
import { Button } from '@/components/ui/Button';
import { ColumnChart, HBarChart } from '@/components/ui/Charts';
import { Pagination, Segmented, TableWrap, Tabs, Toolbar, usePagination } from '@/components/ui/Data';
import { PageHeader, Stat } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterSelect, StarRating, TextArea, TextInput } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Overlay';
import { useAction } from '@/lib/hooks';
import { DAY_LABEL, dayKeyOf, DAYS, FOOD_PREF, MEAL_LABEL, MEALS } from '@/lib/labels';
import { feedbackStats, mealNow, updateMealTimings, updateMenu } from '@/lib/services/foodService';
import { headcount, mealSavings } from '@/lib/services/mealService';
import { useDb } from '@/lib/store/store';
import type { DayKey, FoodPreference, MealKey, Settings } from '@/lib/types';
import { addDays, formatClock, formatDate, formatINR, groupCount, toDateKey, todayKey } from '@/lib/utils';

export default function AdminFoodPage() {
  return (
    <ModuleGuard module="food">
      <Food />
    </ModuleGuard>
  );
}

function Food() {
  const db = useDb();
  const [tab, setTab] = useState<'headcount' | 'menu' | 'feedback' | 'timings'>('headcount');
  const [day, setDay] = useState<DayKey>('mon');
  const [edit, setEdit] = useState<{ meal: MealKey; items: string; special: string } | null>(null);
  const [timings, setTimings] = useState<Settings['mealTimings']>(db.settings.mealTimings);
  const [mealFilter, setMealFilter] = useState('all');
  const save = useAction();

  useEffect(() => setDay(dayKeyOf(new Date())), []);
  useEffect(() => setTimings(db.settings.mealTimings), [db.settings.mealTimings]);

  const fb = useMemo(() => feedbackStats(db.feedback), [db.feedback]);
  const savings = useMemo(() => mealSavings(db), [db]);
  const nextMeal = mealNow(db.settings);
  const nextHc = headcount(db, nextMeal.tomorrow ? toDateKey(addDays(new Date(), 1)) : todayKey(), nextMeal.meal);
  const comments = db.feedback.filter((f) => (mealFilter === 'all' || f.meal === mealFilter) && f.comment);
  const pg = usePagination(comments, 10, mealFilter);
  const prefs = groupCount(db.students.filter((s) => s.status === 'active'), (s) => s.foodPreference);
  const studentName = (id: string) => db.students.find((s) => s.id === id)?.name ?? '—';

  const saveMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!edit) return;
    const r = await save.run(() => updateMenu(day, edit.meal, edit.items.split(/\n|,/), edit.special), `${DAY_LABEL[day]} ${MEAL_LABEL[edit.meal].toLowerCase()} updated. Students see it now.`);
    if (r) setEdit(null);
  };

  return (
    <>
      <PageHeader title="Food & mess" description="Plan the weekly menu, set meal timings and read what students think." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        <Stat label={`Plates · ${MEAL_LABEL[nextHc.meal].toLowerCase()}${nextMeal?.tomorrow ? ' tomorrow' : ''}`} value={nextHc.expected} hint={`${nextHc.optedOut + nextHc.onLeave} skipping`} tone="brand" />
        <Stat label="Food saved · 30 days" value={formatINR(savings.rupees)} hint={`${savings.plates} plates · ~${savings.kg} kg`} tone="success" />
        <Stat label="Overall rating" value={`${fb.all.overall.toFixed(2)}`} hint={`${fb.all.count} ratings`} />
        <Stat label="Taste" value={fb.all.taste.toFixed(2)} />
        <Stat label="Quantity" value={fb.all.quantity.toFixed(2)} />
        <Stat label="Hygiene" value={fb.all.hygiene.toFixed(2)} tone={fb.all.hygiene < 3.5 ? 'warning' : 'ink'} />
      </div>

      <section className="card mt-6">
        <div className="px-4">
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'headcount', label: 'Headcount' },
              { value: 'menu', label: 'Weekly menu' },
              { value: 'feedback', label: 'Feedback', count: db.feedback.length },
              { value: 'timings', label: 'Meal timings' },
            ]}
          />
        </div>

        {tab === 'headcount' && <MessHeadcount db={db} />}

        {tab === 'menu' && (
          <div className="p-5">
            <Segmented label="Day" value={day} onChange={setDay} options={DAYS.map((d) => ({ value: d, label: DAY_LABEL[d].slice(0, 3) }))} />
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {MEALS.map((meal) => {
                const entry = db.menu[day][meal];
                return (
                  <div key={meal} className="rounded-lg border border-paper-200 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold">{MEAL_LABEL[meal]}</p>
                        <p className="text-2xs text-ink-400">
                          {formatClock(db.settings.mealTimings[meal].start)} – {formatClock(db.settings.mealTimings[meal].end)}
                        </p>
                      </div>
                      <Button size="sm" variant="secondary" icon={<Pencil className="h-3.5 w-3.5" />} onClick={() => setEdit({ meal, items: entry.items.join('\n'), special: entry.special ?? '' })}>
                        Edit
                      </Button>
                    </div>
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {entry.items.map((i) => (
                        <li key={i} className="rounded bg-paper-100 px-2 py-1 text-xs">
                          {i}
                        </li>
                      ))}
                    </ul>
                    {entry.special && <p className="mt-2 text-xs font-semibold text-marigold-700">★ {entry.special}</p>}
                    <p className="mt-3 text-2xs text-ink-400">
                      Rated {fb.byMeal[meal].overall.toFixed(1)}★ on average across {fb.byMeal[meal].count} reviews
                    </p>
                  </div>
                );
              })}
            </div>
            <div className="mt-5 rounded-lg bg-paper-100 p-4 text-sm text-ink-600">
              Plan for active residents: {(Object.keys(FOOD_PREF) as FoodPreference[]).map((k) => `${FOOD_PREF[k]} ${prefs[k] ?? 0}`).join(' · ')}
            </div>
          </div>
        )}

        {tab === 'feedback' && (
          <div>
            <div className="grid gap-6 p-5 lg:grid-cols-2">
              <div>
                <h3 className="mb-4 text-sm font-semibold">Average overall rating by meal</h3>
                <HBarChart data={MEALS.map((m) => ({ label: MEAL_LABEL[m], value: Number(fb.byMeal[m].overall.toFixed(2)), hint: `· ${fb.byMeal[m].count}` }))} max={5} format={(v) => `${v.toFixed(2)}★`} />
              </div>
              <div>
                <h3 className="mb-4 text-sm font-semibold">Distribution of overall ratings</h3>
                <ColumnChart data={fb.distribution.map((v, i) => ({ label: `${i + 1}★`, value: v, tone: i < 2 ? '#DC143C' : i === 2 ? '#EFA52B' : '#1C2951' }))} />
              </div>
            </div>
            <Toolbar className="border-t">
              <span className="text-sm font-semibold">Comments</span>
              <FilterSelect label="Meal" value={mealFilter} onChange={setMealFilter} options={[{ value: 'all', label: 'All meals' }, ...MEALS.map((m) => ({ value: m, label: MEAL_LABEL[m] }))]} className="sm:ml-auto" />
            </Toolbar>
            {comments.length ? (
              <>
                <TableWrap>
                  <table className="table-base">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Meal</th>
                        <th>Student</th>
                        <th>Rating</th>
                        <th>Comment</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pg.slice.map((f) => (
                        <tr key={f.id}>
                          <td className="whitespace-nowrap">{formatDate(f.date)}</td>
                          <td>{MEAL_LABEL[f.meal]}</td>
                          <td className="whitespace-nowrap">{studentName(f.studentId)}</td>
                          <td>
                            <StarRating value={f.overall} label="Overall" size="sm" />
                          </td>
                          <td className="text-ink-600">{f.comment}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </TableWrap>
                <Pagination {...pg} />
              </>
            ) : (
              <EmptyState compact art="bowl" title="No comments yet" />
            )}
          </div>
        )}

        {tab === 'timings' && (
          <form
            className="max-w-xl space-y-4 p-5"
            onSubmit={(e) => {
              e.preventDefault();
              save.run(() => updateMealTimings(timings), 'Meal timings updated.');
            }}
          >
            {MEALS.map((m) => (
              <div key={m} className="grid grid-cols-[110px_1fr_1fr] items-end gap-3">
                <span className="pb-2 text-sm font-medium">{MEAL_LABEL[m]}</span>
                <TextInput label="Starts" type="time" value={timings[m].start} onChange={(e) => setTimings({ ...timings, [m]: { ...timings[m], start: e.target.value } })} />
                <TextInput label="Ends" type="time" value={timings[m].end} onChange={(e) => setTimings({ ...timings, [m]: { ...timings[m], end: e.target.value } })} />
              </div>
            ))}
            <Button type="submit" variant="ink" loading={save.pending}>
              Save timings
            </Button>
          </form>
        )}
      </section>

      <SectionCard title="Lowest-rated recent meals" className="mt-6">
        {(() => {
          const low = db.feedback.filter((f) => f.overall <= 2).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
          return low.length ? (
            <ul className="divide-y divide-paper-100">
              {low.map((f) => (
                <li key={f.id} className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm">
                  <span>
                    {MEAL_LABEL[f.meal]} · {formatDate(f.date)} <span className="text-ink-500">— {f.comment || 'no comment'}</span>
                  </span>
                  <StarRating value={f.overall} label="Overall" size="sm" />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState compact art="bowl" title="No low ratings recently" />
          );
        })()}
      </SectionCard>

      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit ? `${DAY_LABEL[day]} · ${MEAL_LABEL[edit.meal]}` : ''}
        description="One item per line. Changes appear in the student portal and public Food page immediately."
        footer={
          <>
            <Button variant="secondary" onClick={() => setEdit(null)}>
              Cancel
            </Button>
            <Button type="submit" form="menu-form" loading={save.pending}>
              Save menu
            </Button>
          </>
        }
      >
        {edit && (
          <form id="menu-form" onSubmit={saveMeal} className="space-y-4">
            <TextArea label="Items" rows={7} value={edit.items} onChange={(e) => setEdit({ ...edit, items: e.target.value })} error={save.errorFor('items')} />
            <TextInput label="Special tag (optional)" placeholder="e.g. Sunday special" value={edit.special} onChange={(e) => setEdit({ ...edit, special: e.target.value })} />
          </form>
        )}
      </Modal>
    </>
  );
}
