import { commit, resetDatabase } from '../store/store';
import type { GateTimings, Settings } from '../types';
import { todayKey, uid } from '../utils';
import { isEmail, logActivity, required, ServiceError } from './core';

export function updateGeneralSettings(input: Pick<Settings, 'collegeName' | 'hostelName' | 'address' | 'supportEmail' | 'supportPhone' | 'emergencyPhone' | 'academicYear' | 'semester'>) {
  return commit((db) => {
    required(input.collegeName, 'College name', 'collegeName');
    required(input.hostelName, 'Hostel name', 'hostelName');
    required(input.supportEmail, 'Support email', 'supportEmail');
    if (!isEmail(input.supportEmail)) throw new ServiceError('Enter a valid support email.', 'supportEmail');
    required(input.supportPhone, 'Support phone', 'supportPhone');
    Object.assign(db.settings, input);
    logActivity(db, 'Settings updated', 'Settings', null, 'General details');
  });
}

export function updateGateTimings(gate: Omit<GateTimings, 'special'>) {
  return commit((db) => {
    if (gate.weekdayClose <= gate.weekdayOpen) throw new ServiceError('Weekday closing time must be after opening time.', 'weekdayClose');
    if (gate.weekendClose <= gate.weekendOpen) throw new ServiceError('Weekend closing time must be after opening time.', 'weekendClose');
    db.settings.gate = { ...db.settings.gate, ...gate };
    logActivity(db, 'Gate timings updated', 'Settings', null, `Weekdays ${gate.weekdayOpen}–${gate.weekdayClose}, weekends ${gate.weekendOpen}–${gate.weekendClose}`);
  });
}

export function addSpecialTiming(input: { date: string; label: string; close: string }) {
  return commit((db) => {
    required(input.date, 'Date', 'date');
    required(input.label, 'Occasion', 'label');
    required(input.close, 'Closing time', 'close');
    if (input.date < todayKey()) throw new ServiceError('Pick today or a future date.', 'date');
    if (db.settings.gate.special.some((s) => s.date === input.date)) throw new ServiceError('There is already a special timing on that date. Remove it first.', 'date');
    db.settings.gate.special.push({ id: uid('gs'), ...input, label: input.label.trim() });
    db.settings.gate.special.sort((a, b) => a.date.localeCompare(b.date));
    logActivity(db, 'Special gate timing added', 'Settings', null, `${input.label} · closes ${input.close}`);
  });
}

export function removeSpecialTiming(id: string) {
  return commit((db) => {
    db.settings.gate.special = db.settings.gate.special.filter((s) => s.id !== id);
    logActivity(db, 'Special gate timing removed', 'Settings', null, id);
  });
}

export function updateLists(input: Pick<Settings, 'complaintCategories' | 'leaveTypes' | 'foodPreferences'>) {
  return commit((db) => {
    if (!input.complaintCategories.length) throw new ServiceError('Keep at least one complaint category.');
    if (!input.leaveTypes.length) throw new ServiceError('Keep at least one leave type.');
    if (!input.foodPreferences.length) throw new ServiceError('Keep at least one food preference.');
    Object.assign(db.settings, input);
    logActivity(db, 'Settings updated', 'Settings', null, 'Categories and types');
  });
}

export function resetDemoData() {
  resetDatabase();
}
