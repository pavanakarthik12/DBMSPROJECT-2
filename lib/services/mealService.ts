import { MEAL_LABEL, MEALS } from '../labels';
import { commit } from '../store/store';
import type { Database, FoodPreference, LeaveRequest, MealKey, MealOptOut, Settings } from '../types';
import { addDays, formatShortDate, nowISO, parseDate, toDateKey, todayKey, uid } from '../utils';
import { findOrThrow, logActivity, ServiceError } from './core';

/**
 * Meal opt-out & mess headcount.
 *
 * Students tell the mess ahead of time when they will skip a meal (up to a cut-off
 * before the meal starts). Meals that fall inside an approved leave are skipped
 * automatically. The mess team sees how many plates to prepare for every meal of
 * the coming week, split by food preference, and how much food the hostel saved.
 */

export const PLAN_DAYS = 7;
const KG_PER_PLATE = 0.45;

export type MealPlanState = 'eating' | 'opted_out' | 'on_leave';

function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

/** When a meal starts, as a Date. */
export function mealStartAt(settings: Settings, date: string, meal: MealKey) {
  const d = parseDate(date);
  const mins = toMinutes(settings.mealTimings[meal].start);
  d.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
  return d;
}

/** The last moment a meal can still be skipped or restored. */
export function optOutDeadline(settings: Settings, date: string, meal: MealKey) {
  return new Date(mealStartAt(settings, date, meal).getTime() - settings.mealOptOutCutoffMinutes * 60_000);
}

export function isMealLocked(settings: Settings, date: string, meal: MealKey, now = new Date()) {
  return now >= optOutDeadline(settings, date, meal);
}

/** The approved leave (if any) that has the student away when this meal starts. */
export function leaveCovering(leaves: LeaveRequest[], settings: Settings, date: string, meal: MealKey) {
  const at = `${date}T${settings.mealTimings[meal].start}`;
  return leaves.find((l) => l.status === 'approved' && `${l.startDate}T${l.departureTime}` <= at && at < `${l.endDate}T${l.returnTime}`);
}

export function mealPlanFor(db: Database, studentId: string, date: string, meal: MealKey): { state: MealPlanState; leave?: LeaveRequest; optOut?: MealOptOut } {
  const leave = leaveCovering(
    db.leaves.filter((l) => l.studentId === studentId),
    db.settings,
    date,
    meal,
  );
  if (leave) return { state: 'on_leave', leave };
  const optOut = db.mealOptOuts.find((o) => o.studentId === studentId && o.date === date && o.meal === meal);
  if (optOut) return { state: 'opted_out', optOut };
  return { state: 'eating' };
}

/** Dates shown in the planner: today and the next six days. */
export function planDates(from = new Date()) {
  return Array.from({ length: PLAN_DAYS }, (_, i) => toDateKey(addDays(from, i)));
}

function assertCanPlan(db: Database, studentId: string, date: string, meal: MealKey) {
  const student = findOrThrow(db.students, studentId, 'Student');
  if (student.status !== 'active') throw new ServiceError('Your account is inactive.');
  if (!db.allocations.some((a) => a.studentId === studentId && a.status === 'active')) {
    throw new ServiceError('Meal planning starts once you have been allocated a room.');
  }
  const today = todayKey();
  const last = planDates()[PLAN_DAYS - 1];
  if (date < today || date > last) throw new ServiceError(`You can plan meals from today up to ${formatShortDate(last)}.`);
  if (isMealLocked(db.settings, date, meal)) {
    throw new ServiceError(`${MEAL_LABEL[meal]} on ${formatShortDate(date)} is locked — changes close ${db.settings.mealOptOutCutoffMinutes / 60} hours before the meal.`);
  }
  const leave = leaveCovering(db.leaves.filter((l) => l.studentId === studentId), db.settings, date, meal);
  if (leave) throw new ServiceError(`You are on approved leave (${leave.code}) for this meal, so it is already skipped.`);
  return student;
}

/** Skip a meal, or undo a skip. Returns the new state. */
export function toggleMealOptOut(studentId: string, date: string, meal: MealKey): MealPlanState {
  return commit((db) => {
    assertCanPlan(db, studentId, date, meal);
    const existing = db.mealOptOuts.find((o) => o.studentId === studentId && o.date === date && o.meal === meal);
    if (existing) {
      db.mealOptOuts = db.mealOptOuts.filter((o) => o.id !== existing.id);
      return 'eating';
    }
    db.mealOptOuts.push({ id: uid('mo'), studentId, date, meal, createdAt: nowISO() });
    return 'opted_out';
  });
}

/** Skip (or restore) every meal of a day that can still be changed. Returns how many meals changed. */
export function setDayOptOut(studentId: string, date: string, skip: boolean) {
  return commit((db) => {
    const student = findOrThrow(db.students, studentId, 'Student');
    let changed = 0;
    for (const meal of MEALS) {
      try {
        assertCanPlan(db, studentId, date, meal);
      } catch {
        continue; // locked or on leave — leave it as it is
      }
      const existing = db.mealOptOuts.find((o) => o.studentId === studentId && o.date === date && o.meal === meal);
      if (skip && !existing) {
        db.mealOptOuts.push({ id: uid('mo'), studentId, date, meal, createdAt: nowISO() });
        changed++;
      } else if (!skip && existing) {
        db.mealOptOuts = db.mealOptOuts.filter((o) => o.id !== existing.id);
        changed++;
      }
    }
    if (!changed) throw new ServiceError(skip ? 'There are no meals left to skip on this day.' : 'There are no skipped meals to restore on this day.');
    if (skip) logActivity(db, 'Meals skipped', 'Meal plan', studentId, `${student.name} skipped ${changed} meal(s) on ${formatShortDate(date)}`);
    return changed;
  });
}

// ───────────── mess headcount ─────────────

export interface Headcount {
  date: string;
  meal: MealKey;
  residents: number;
  onLeave: number;
  optedOut: number;
  expected: number;
  byPreference: Record<FoodPreference, number>;
  locked: boolean;
}

function residentsOn(db: Database, date: string) {
  const active = new Set(db.students.filter((s) => s.status === 'active').map((s) => s.id));
  return db.allocations.filter((a) => active.has(a.studentId) && a.startDate <= date && (a.endDate === null || a.endDate > date));
}

/** Plates to prepare for one meal. */
export function headcount(db: Database, date: string, meal: MealKey, now = new Date()): Headcount {
  const residentIds = [...new Set(residentsOn(db, date).map((a) => a.studentId))];
  const leavesByStudent = new Map<string, LeaveRequest[]>();
  for (const l of db.leaves) {
    if (l.status !== 'approved' || l.endDate < date || l.startDate > date) continue;
    const list = leavesByStudent.get(l.studentId) ?? [];
    list.push(l);
    leavesByStudent.set(l.studentId, list);
  }
  const skipped = new Set(db.mealOptOuts.filter((o) => o.date === date && o.meal === meal).map((o) => o.studentId));
  const prefOf = new Map(db.students.map((s) => [s.id, s.foodPreference]));
  const byPreference: Record<FoodPreference, number> = { veg: 0, non_veg: 0, jain: 0, other: 0 };
  let onLeave = 0;
  let optedOut = 0;
  for (const id of residentIds) {
    if (leaveCovering(leavesByStudent.get(id) ?? [], db.settings, date, meal)) {
      onLeave++;
      continue;
    }
    if (skipped.has(id)) {
      optedOut++;
      continue;
    }
    byPreference[prefOf.get(id) ?? 'other']++;
  }
  const residents = residentIds.length;
  return { date, meal, residents, onLeave, optedOut, expected: residents - onLeave - optedOut, byPreference, locked: isMealLocked(db.settings, date, meal, now) };
}

/** Headcount for every meal over the planning window. */
export function headcountForecast(db: Database, days = PLAN_DAYS) {
  return planDates()
    .slice(0, days)
    .map((date) => ({ date, meals: MEALS.map((meal) => headcount(db, date, meal)) }));
}

/** Plates not cooked over the last `days` days because students skipped meals or were on leave. */
export function mealSavings(db: Database, days = 30) {
  const now = new Date();
  let plates = 0;
  let fromOptOuts = 0;
  for (let i = days; i >= 0; i--) {
    const date = toDateKey(addDays(now, -i));
    for (const meal of MEALS) {
      if (mealStartAt(db.settings, date, meal) > now) continue; // only meals already served
      const h = headcount(db, date, meal, now);
      plates += h.onLeave + h.optedOut;
      fromOptOuts += h.optedOut;
    }
  }
  return { plates, fromOptOuts, kg: Math.round(plates * KG_PER_PLATE), rupees: plates * db.settings.plateCost };
}

/** How many of a student's meals in the window are skipped. */
export function studentPlanSummary(db: Database, studentId: string) {
  let skipped = 0;
  let leave = 0;
  for (const date of planDates()) {
    for (const meal of MEALS) {
      const p = mealPlanFor(db, studentId, date, meal);
      if (p.state === 'opted_out') skipped++;
      if (p.state === 'on_leave') leave++;
    }
  }
  return { skipped, leave, total: PLAN_DAYS * MEALS.length };
}

export function updateOptOutSettings(input: { mealOptOutCutoffMinutes: number; plateCost: number }) {
  return commit((db) => {
    if (!Number.isInteger(input.mealOptOutCutoffMinutes) || input.mealOptOutCutoffMinutes < 30 || input.mealOptOutCutoffMinutes > 24 * 60) {
      throw new ServiceError('The cut-off must be between 30 minutes and 24 hours.', 'mealOptOutCutoffMinutes');
    }
    if (!Number.isFinite(input.plateCost) || input.plateCost <= 0 || input.plateCost > 1000) throw new ServiceError('Enter a plate cost between ₹1 and ₹1,000.', 'plateCost');
    db.settings.mealOptOutCutoffMinutes = input.mealOptOutCutoffMinutes;
    db.settings.plateCost = Math.round(input.plateCost);
    logActivity(db, 'Meal plan settings updated', 'Settings', null, `Cut-off ${input.mealOptOutCutoffMinutes} min · ₹${Math.round(input.plateCost)} per plate`);
  });
}
