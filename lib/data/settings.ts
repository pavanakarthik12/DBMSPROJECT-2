import type { Settings } from '../types';
import { addDays, nextOccurrence, toDateKey } from '../utils';

export function buildSettings(today: Date): Settings {
  return {
    collegeName: 'Vidya Jyothi Institute of Technology',
    hostelName: 'VJIT Hostel',
    address: 'Aziz Nagar Gate, C.B. Post, Hyderabad, Telangana 500075',
    supportEmail: 'hostel.office@demo.vjit.local',
    supportPhone: '+91 40 4567 8900',
    emergencyPhone: '+91 40 4567 8911',
    academicYear: '2026–27',
    semester: 'Odd semester',
    mealTimings: {
      breakfast: { start: '07:30', end: '09:00' },
      lunch: { start: '12:30', end: '14:00' },
      snacks: { start: '16:30', end: '17:30' },
      dinner: { start: '19:30', end: '21:00' },
    },
    mealOptOutCutoffMinutes: 120,
    plateCost: 55,
    gate: {
      weekdayOpen: '06:00',
      weekdayClose: '21:30',
      weekendOpen: '06:00',
      weekendClose: '22:00',
      holidayNote: 'On declared holidays the gate follows weekend timings. Students staying back must sign the holiday register by 8:00 PM.',
      special: [
        { id: 'gs_1', date: toDateKey(addDays(today, 9)), label: 'College annual day', close: '23:00' },
        { id: 'gs_2', date: toDateKey(nextOccurrence(12, 24, today)), label: 'Christmas eve', close: '22:30' },
      ],
    },
    complaintCategories: ['electrical', 'plumbing', 'cleaning', 'food', 'internet', 'room', 'furniture', 'laundry', 'security', 'other'],
    leaveTypes: ['home_visit', 'personal', 'medical', 'emergency', 'other'],
    foodPreferences: ['veg', 'non_veg', 'jain', 'other'],
  };
}
