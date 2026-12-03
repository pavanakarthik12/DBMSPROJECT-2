import { DAY_LABEL, dayKeyOf, MEAL_LABEL, MEALS } from '../labels';
import { commit } from '../store/store';
import type { DayKey, Database, FoodFeedback, MealKey, Settings } from '../types';
import { avg, nowISO, toDateKey, todayKey, uid } from '../utils';
import { findOrThrow, logActivity, notify, ServiceError } from './core';
import { mealPlanFor } from './mealService';

export function menuFor(db: Database, day: DayKey) {
  return db.menu[day];
}

export function minutes(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

/** The meal being served now, or the next one (possibly tomorrow's breakfast). */
export function mealNow(settings: Settings, now = new Date()) {
  const current = now.getHours() * 60 + now.getMinutes();
  for (const meal of MEALS) {
    const t = settings.mealTimings[meal];
    if (current >= minutes(t.start) && current < minutes(t.end)) return { meal, state: 'serving' as const, tomorrow: false };
    if (current < minutes(t.start)) return { meal, state: 'upcoming' as const, tomorrow: false };
  }
  return { meal: 'breakfast' as MealKey, state: 'upcoming' as const, tomorrow: true };
}

export function updateMenu(day: DayKey, meal: MealKey, items: string[], special?: string) {
  return commit((db) => {
    const clean = items.map((i) => i.trim()).filter(Boolean);
    if (!clean.length) throw new ServiceError('Add at least one item to the menu.', 'items');
    db.menu[day][meal] = { items: clean, special: special?.trim() || undefined };
    logActivity(db, 'Food schedule changed', 'Menu', `${day}-${meal}`, `${DAY_LABEL[day]} ${MEAL_LABEL[meal].toLowerCase()}: ${clean.join(', ')}`);
    if (day === dayKeyOf(new Date())) {
      // Tell students about same-day changes so they notice.
      notify(db, 'students', 'food', `Today's ${MEAL_LABEL[meal].toLowerCase()} updated`, clean.join(', '), '/student/food');
    }
  });
}

export function updateMealTimings(timings: Settings['mealTimings']) {
  return commit((db) => {
    for (const [i, meal] of MEALS.entries()) {
      const t = timings[meal];
      if (!t.start || !t.end || t.end <= t.start) throw new ServiceError(`${MEAL_LABEL[meal]} end time must be after its start time.`);
      const prev = MEALS[i - 1];
      if (prev && t.start < timings[prev].end) throw new ServiceError(`${MEAL_LABEL[meal]} must start after ${MEAL_LABEL[prev].toLowerCase()} ends.`);
    }
    db.settings.mealTimings = timings;
    logActivity(db, 'Meal timings updated', 'Settings', null, MEALS.map((m) => `${MEAL_LABEL[m]} ${timings[m].start}–${timings[m].end}`).join(', '));
  });
}

export function submitFeedback(input: Omit<FoodFeedback, 'id' | 'createdAt'>) {
  return commit((db) => {
    findOrThrow(db.students, input.studentId, 'Student');
    for (const k of ['taste', 'quality', 'quantity', 'hygiene', 'overall'] as const) {
      if (!input[k] || input[k] < 1 || input[k] > 5) throw new ServiceError('Rate every aspect from 1 to 5 stars.', k);
    }
    if (!input.date) throw new ServiceError('Choose the date of the meal.', 'date');
    if (input.date > todayKey()) throw new ServiceError('You can only rate meals that have been served.', 'date');
    if (input.date === todayKey() && new Date().getHours() * 60 + new Date().getMinutes() < minutes(db.settings.mealTimings[input.meal].start)) {
      throw new ServiceError(`Today's ${MEAL_LABEL[input.meal].toLowerCase()} hasn't been served yet.`, 'meal');
    }
    const earliest = new Date();
    earliest.setDate(earliest.getDate() - 7);
    if (input.date < toDateKey(earliest)) throw new ServiceError('Meals can be rated for up to 7 days.', 'date');
    if (input.comment.length > 500) throw new ServiceError('Keep comments under 500 characters.', 'comment');
    const plan = mealPlanFor(db, input.studentId, input.date, input.meal);
    if (plan.state !== 'eating') throw new ServiceError(plan.state === 'on_leave' ? 'You were on leave for this meal.' : 'You skipped this meal, so it can’t be rated.', 'meal');
    const dup = db.feedback.find((f) => f.studentId === input.studentId && f.date === input.date && f.meal === input.meal);
    if (dup) throw new ServiceError(`You already rated ${MEAL_LABEL[input.meal].toLowerCase()} for this day.`, 'meal');
    const fb: FoodFeedback = { ...input, comment: input.comment.trim(), id: uid('fb'), createdAt: nowISO() };
    db.feedback.unshift(fb);
    logActivity(db, 'Food feedback submitted', 'Feedback', fb.id, `${MEAL_LABEL[input.meal]} · ${input.overall}★`);
    return fb;
  });
}

export function feedbackStats(feedback: FoodFeedback[]) {
  const by = (meal?: MealKey) => {
    const list = meal ? feedback.filter((f) => f.meal === meal) : feedback;
    return {
      count: list.length,
      taste: avg(list.map((f) => f.taste)),
      quality: avg(list.map((f) => f.quality)),
      quantity: avg(list.map((f) => f.quantity)),
      hygiene: avg(list.map((f) => f.hygiene)),
      overall: avg(list.map((f) => f.overall)),
    };
  };
  const distribution = [1, 2, 3, 4, 5].map((star) => feedback.filter((f) => f.overall === star).length);
  return { all: by(), byMeal: Object.fromEntries(MEALS.map((m) => [m, by(m)])) as Record<MealKey, ReturnType<typeof by>>, distribution };
}
