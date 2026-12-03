'use client';

import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { ThaliArt } from '@/components/art/Scenes';
import { useCurrentStudent } from '@/components/portal/useCurrent';
import { SectionCard } from '@/components/shared/Bits';
import { MealPlanner } from '@/components/shared/MealPlanner';
import { WeeklyMenu } from '@/components/shared/WeeklyMenu';
import { Button } from '@/components/ui/Button';
import { Badge, PageHeader } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { SelectInput, StarRating, TextArea, TextInput } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Overlay';
import { useAction, useNow, useQueryParam } from '@/lib/hooks';
import { FOOD_PREF, MEAL_LABEL, MEALS } from '@/lib/labels';
import { mealNow, submitFeedback } from '@/lib/services/foodService';
import type { MealKey } from '@/lib/types';
import { formatClock, formatDate, todayKey } from '@/lib/utils';

const ASPECTS = ['taste', 'quality', 'quantity', 'hygiene', 'overall'] as const;
type Aspect = (typeof ASPECTS)[number];

export default function StudentFoodPage() {
  const { db, student } = useCurrentStudent();
  const now = useNow(60_000);
  const rateParam = useQueryParam('rate');
  const [open, setOpen] = useState(false);
  const { run, pending, errorFor } = useAction();
  const [form, setForm] = useState({ date: '', meal: 'lunch' as MealKey, comment: '', taste: 0, quality: 0, quantity: 0, hygiene: 0, overall: 0 });

  useEffect(() => {
    if (rateParam) openForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rateParam]);

  if (!student) return null;
  const meal = now ? mealNow(db.settings, now) : null;
  const mine = db.feedback.filter((f) => f.studentId === student.id);
  const studentRoomExists = db.allocations.some((a) => a.studentId === student.id && a.status === 'active');

  function openForm() {
    const n = new Date();
    const current = mealNow(db.settings, n);
    // default to the most recently served meal
    const idx = MEALS.indexOf(current.meal);
    const last: MealKey = current.state === 'serving' ? current.meal : current.tomorrow ? 'dinner' : MEALS[Math.max(0, idx - 1)];
    setForm({ date: todayKey(), meal: last, comment: '', taste: 0, quality: 0, quantity: 0, hygiene: 0, overall: 0 });
    setOpen(true);
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await run(() => submitFeedback({ studentId: student.id, ...form }), 'Thanks! Your feedback was sent to the mess team.');
    if (ok) setOpen(false);
  };

  const label: Record<Aspect, string> = { taste: 'Taste', quality: 'Quality', quantity: 'Quantity', hygiene: 'Hygiene', overall: 'Overall' };

  return (
    <>
      <PageHeader
        title="Food & mess"
        description={`Your preference: ${FOOD_PREF[student.foodPreference]}. Menu changes by the mess team show up here instantly.`}
        actions={
          <Button icon={<Star className="h-4 w-4" />} onClick={openForm}>
            Rate a meal
          </Button>
        }
      />
      <SectionCard title="My meal plan · next 7 days" className="mb-6">
        <div className="p-5">
          {studentRoomExists ? (
            <MealPlanner db={db} studentId={student.id} />
          ) : (
            <EmptyState compact art="bowl" title="Meal planning starts after room allocation" description="Once the warden allocates your room you can skip meals here ahead of time." />
          )}
        </div>
      </SectionCard>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="card p-5">
          <WeeklyMenu highlightMeal={meal && !meal.tomorrow ? meal.meal : undefined} />
        </section>
        <div className="space-y-6">
          <section className="card p-5">
            <ThaliArt className="mx-auto max-w-[200px]" />
            <h2 className="mt-4 text-sm font-semibold">Meal timings</h2>
            <ul className="mt-2 divide-y divide-paper-100 text-sm">
              {MEALS.map((m) => (
                <li key={m} className="flex justify-between py-2">
                  <span className="text-ink-600">{MEAL_LABEL[m]}</span>
                  <span className="tabular-nums font-medium">
                    {formatClock(db.settings.mealTimings[m].start)} – {formatClock(db.settings.mealTimings[m].end)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <SectionCard title="Your feedback">
            {mine.length ? (
              <ul className="divide-y divide-paper-100">
                {mine.slice(0, 8).map((f) => (
                  <li key={f.id} className="px-5 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium">
                        {MEAL_LABEL[f.meal]} · {formatDate(f.date)}
                      </span>
                      <StarRating value={f.overall} label="Overall" size="sm" />
                    </div>
                    {f.comment && <p className="mt-1 text-xs text-ink-500">“{f.comment}”</p>}
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState compact art="bowl" title="No feedback yet" description="Rate today's meals to help the mess improve." action={<Button size="sm" variant="secondary" onClick={openForm}>Rate a meal</Button>} />
            )}
          </SectionCard>
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Rate a meal"
        description="Your ratings go straight to the mess manager."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="feedback-form" loading={pending}>
              Submit feedback
            </Button>
          </>
        }
      >
        <form id="feedback-form" onSubmit={submit} className="space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-3">
            <TextInput label="Date" type="date" max={todayKey()} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} error={errorFor('date')} required />
            <SelectInput label="Meal" value={form.meal} onChange={(e) => setForm({ ...form, meal: e.target.value as MealKey })} options={MEALS.map((m) => ({ value: m, label: MEAL_LABEL[m] }))} error={errorFor('meal')} />
          </div>
          <div className="divide-y divide-paper-100 rounded-lg border border-paper-200">
            {ASPECTS.map((a) => (
              <div key={a} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <span className="text-sm font-medium text-ink-700">
                  {label[a]}
                  {a === 'overall' && <Badge tone="brand" className="ml-2">Required</Badge>}
                </span>
                <StarRating value={form[a]} onChange={(v) => setForm({ ...form, [a]: v })} label={label[a]} />
              </div>
            ))}
          </div>
          {ASPECTS.some((a) => errorFor(a)) && <p className="text-xs font-medium text-brand-700">Rate every aspect from 1 to 5 stars.</p>}
          <TextArea label="Comments" rows={3} placeholder="What did you like? What could be better?" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
        </form>
      </Modal>
    </>
  );
}
