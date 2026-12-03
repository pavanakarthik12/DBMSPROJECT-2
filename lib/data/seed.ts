/**
 * Builds the complete, interconnected demo dataset.
 *
 * Everything is generated deterministically from a fixed seed, with dates
 * expressed relative to the day the data is seeded so the demo always feels
 * current. "Reset demo data" simply calls buildSeed() again.
 */
import type {
  MealOptOut,
  ActivityEntry,
  Allocation,
  AppNotification,
  BloodGroup,
  Complaint,
  ComplaintCategory,
  ComplaintStatus,
  Database,
  FoodFeedback,
  FoodPreference,
  LeaveRequest,
  LeaveStatus,
  LeaveType,
  MaintenanceTask,
  MealKey,
  Notice,
  Payment,
  PaymentTransaction,
  Priority,
  RoomHistoryEntry,
  Student,
  StudentDocument,
  TimelineEvent,
  User,
} from '../types';
import { addDays, nextOccurrence, toDateKey } from '../utils';
import { buildCampus, buildStaff, HOSTELS } from './campus';
import { DEFAULT_MENU } from './menu';
import {
  BOY_FIRST,
  CITIES,
  DEPARTMENTS,
  FEATURED_BOYS,
  GIRL_FIRST,
  LAST_NAMES,
  PARENT_FEMALE,
  PARENT_MALE,
  STREETS,
} from './people';
import { createRandom } from './random';
import { buildSettings } from './settings';

export const DB_VERSION = 5;

const OTHER_FEES = [
  { title: 'Laundry service — Semester', amount: 1800 },
  { title: 'Replacement room key', amount: 250 },
  { title: 'Damaged chair recovery', amount: 900 },
];

const BLOOD: BloodGroup[] = ['O+', 'B+', 'A+', 'AB+', 'O-', 'B-', 'A-', 'AB-'];

interface FixedStudent {
  first: string;
  last: string;
  dept: string;
  year: number;
  serial: number;
  bed?: string;
  city?: [string, string];
  food?: FoodPreference;
}

/** Recognisable demo identities used throughout the docs and quick logins. */
const FIXED: FixedStudent[] = [
  { first: 'Raj', last: 'Kumar', dept: 'IT', year: 2026, serial: 1, bed: 'bed_B-203_03', city: ['Warangal', 'Telangana'], food: 'non_veg' },
  { first: 'Prem', last: 'Kumar', dept: 'CSE', year: 2026, serial: 14, bed: 'bed_A-108_02', city: ['Karimnagar', 'Telangana'], food: 'veg' },
  { first: 'Sai', last: 'Kiran', dept: 'ECE', year: 2026, serial: 22, bed: 'bed_C-304_01', city: ['Vijayawada', 'Andhra Pradesh'], food: 'non_veg' },
  { first: 'Arjun', last: 'Reddy', dept: 'EEE', year: 2026, serial: 9, bed: 'bed_B-203_01', city: ['Nalgonda', 'Telangana'], food: 'non_veg' },
];

/** Roommates for Raj in B-203 so the room feels lived-in. */
const RAJ_ROOMMATE_BED = 'bed_B-203_02';

export function buildSeed(): Database {
  const rnd = createRandom(20260703);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const day = (offset: number) => toDateKey(addDays(today, offset));
  // Timestamps never land in the future: "today, 6 PM" seeded at 9 AM becomes "a few minutes ago".
  const latest = Date.now() - 5 * 60_000;
  const at = (offset: number, hour = 10, minute = 0) => {
    const d = addDays(today, offset);
    d.setHours(hour, minute, 0, 0);
    return new Date(Math.min(d.getTime(), latest)).toISOString();
  };

  const settings = buildSettings(today);
  const { blocks, floors, rooms, beds } = buildCampus();
  const staff = buildStaff((daysAgo) => day(-daysAgo));
  const academicStart = -140; // the term started ~20 weeks ago

  // ───────────────────────────── Students ─────────────────────────────
  const students: Student[] = [];
  const users: User[] = [];
  const usedNames = new Set<string>();
  const deptSerial: Record<string, number> = {};
  const emailCount: Record<string, number> = {};

  const makeStudent = (
    first: string,
    last: string,
    gender: 'male' | 'female',
    deptCode: string,
    admissionYear: number,
    fixedSerial?: number,
    fixedCity?: [string, string],
    fixedFood?: FoodPreference,
  ) => {
    const dept = DEPARTMENTS.find((d) => d.code === deptCode) ?? DEPARTMENTS[0];
    const key = `${admissionYear}${dept.code}`;
    // Fixed demo identities use serials below 30; generated ones start at 031.
    const serial = fixedSerial ?? (deptSerial[key] = (deptSerial[key] ?? 30) + 1);
    const code = `VJIT${admissionYear}${dept.code}${String(serial).padStart(3, '0')}`;
    const yy = String(admissionYear).slice(2);
    const rollNumber = `${yy}911A${dept.jntu}${String(serial).padStart(2, '0').slice(-2)}`;
    const yearOfStudy = Math.min(4, Math.max(1, 2027 - admissionYear));
    const [city, state] = fixedCity ?? rnd.pick(CITIES);
    const base = `${first}.${last}`.toLowerCase().replace(/\s+/g, '');
    emailCount[base] = (emailCount[base] ?? 0) + 1;
    const email = `${base}${emailCount[base] > 1 ? emailCount[base] : ''}@demo.vjit.local`;
    const fatherFirst = rnd.pick(PARENT_MALE);
    const motherFirst = rnd.pick(PARENT_FEMALE);
    const guardianIsMother = rnd.chance(0.25);
    const phone = () => `+91 9${rnd.int(1, 9)}${rnd.int(100, 999)} ${rnd.int(10000, 99999)}`;
    const address = `H.No. ${rnd.int(1, 24)}-${rnd.int(1, 180)}, ${rnd.pick(STREETS)}, ${city}, ${state} ${rnd.int(500001, 534999)}`;
    const guardianName = guardianIsMother ? `${motherFirst} ${last}` : `${fatherFirst} ${last}`;
    const id = `stu_${code.toLowerCase()}`;
    const student: Student = {
      id,
      code,
      rollNumber,
      name: `${first} ${last}`,
      gender,
      dob: toDateKey(new Date(admissionYear - 18, rnd.int(0, 11), rnd.int(1, 28))),
      bloodGroup: rnd.pick(BLOOD),
      phone: phone(),
      email,
      address,
      city,
      state,
      college: settings.collegeName,
      department: dept.name,
      deptCode: dept.code,
      course: 'B.Tech',
      year: yearOfStudy,
      semester: yearOfStudy * 2 - 1,
      section: rnd.pick(['A', 'B', 'C']),
      admissionYear,
      guardian: {
        name: guardianName,
        relationship: guardianIsMother ? 'Mother' : 'Father',
        phone: phone(),
        altPhone: phone(),
        email: `${(guardianIsMother ? motherFirst : fatherFirst).toLowerCase().replace(/\s+/g, '')}.${last.toLowerCase()}@demo-mail.in`,
        address,
      },
      emergencyContact: {
        name: guardianIsMother ? `${fatherFirst} ${last}` : `${motherFirst} ${last}`,
        phone: phone(),
        relationship: guardianIsMother ? 'Father' : 'Mother',
      },
      foodPreference: fixedFood ?? rnd.weighted<FoodPreference>([['non_veg', 62], ['veg', 32], ['jain', 3], ['other', 3]]),
      status: 'active',
      joinedAt: day(admissionYear === 2026 ? academicStart + 6 : -(2026 - admissionYear) * 365 + academicStart),
    };
    students.push(student);
    users.push({ id: `usr_${id}`, email, password: 'demo123', role: 'student', name: student.name, studentId: id, active: true });
    usedNames.add(student.name);
    return student;
  };

  for (const f of FIXED) makeStudent(f.first, f.last, 'male', f.dept, f.year, f.serial, f.city, f.food);

  const yearPool = [2026, 2026, 2025, 2025, 2024, 2023];
  for (const [first, last] of FEATURED_BOYS) {
    if (usedNames.has(`${first} ${last}`)) continue;
    makeStudent(first, last, 'male', rnd.pick(DEPARTMENTS).code, rnd.pick(yearPool));
  }
  while (students.filter((s) => s.gender === 'male').length < 132) {
    const name = `${rnd.pick(BOY_FIRST)} ${rnd.pick(LAST_NAMES)}`;
    if (usedNames.has(name)) continue;
    const [first, ...rest] = name.split(' ');
    makeStudent(first, rest.join(' '), 'male', rnd.pick(DEPARTMENTS).code, rnd.pick(yearPool));
  }
  while (students.filter((s) => s.gender === 'female').length < 28) {
    const first = rnd.pick(GIRL_FIRST);
    const last = rnd.pick(LAST_NAMES);
    if (usedNames.has(`${first} ${last}`)) continue;
    makeStudent(first, last, 'female', rnd.pick(DEPARTMENTS).code, rnd.pick(yearPool));
  }

  // A couple of inactive (passed-out / withdrawn) records keep filters honest.
  const inactiveIds = new Set([students[150].id, students[95].id]);
  for (const s of students) if (inactiveIds.has(s.id)) s.status = 'inactive';

  // ───────────────────────────── Staff & admin users ─────────────────────────────
  users.push(
    { id: 'usr_admin', email: 'admin@demo.vjit.local', password: 'admin123', role: 'admin', name: 'Suresh Babu', staffId: 'st_admin', active: true },
    { id: 'usr_super', email: 'superadmin@demo.vjit.local', password: 'super123', role: 'super_admin', name: 'Dr. A. Padma Rao', active: true },
    { id: 'usr_warden', email: 'warden@demo.vjit.local', password: 'warden123', role: 'warden', name: 'Dr. K. Srinivas Rao', staffId: 'st_warden_boys', active: true },
    { id: 'usr_asst_warden', email: 'asst.warden@demo.vjit.local', password: 'warden123', role: 'assistant_warden', name: 'M. Ravi Shankar', staffId: 'st_asst_warden', active: true },
    { id: 'usr_mess', email: 'mess@demo.vjit.local', password: 'mess123', role: 'mess_manager', name: 'Ramesh Goud', staffId: 'st_mess', active: true },
    { id: 'usr_maint', email: 'maintenance@demo.vjit.local', password: 'maint123', role: 'maintenance_manager', name: 'Venkatesh Naidu', staffId: 'st_maint', active: true },
    { id: 'usr_accounts', email: 'accounts@demo.vjit.local', password: 'accounts123', role: 'accountant', name: 'S. Padmavathi', staffId: 'st_accounts', active: true },
  );

  // ───────────────────────────── Allocations ─────────────────────────────
  const allocations: Allocation[] = [];
  const roomHistory: RoomHistoryEntry[] = [];
  const takenBeds = new Set<string>();
  const roomById = new Map(rooms.map((r) => [r.id, r]));
  const bedById = new Map(beds.map((b) => [b.id, b]));

  const allocate = (studentId: string, bedId: string, startOffset: number, by: string, reason = 'Annual room allocation') => {
    const bed = bedById.get(bedId)!;
    takenBeds.add(bedId);
    const allocation: Allocation = {
      id: `alc_${allocations.length + 1}`,
      studentId,
      roomId: bed.roomId,
      bedId,
      startDate: day(startOffset),
      endDate: null,
      status: 'active',
      allocatedBy: by,
    };
    allocations.push(allocation);
    roomHistory.push({
      id: `rh_${roomHistory.length + 1}`,
      studentId,
      kind: 'allocated',
      fromRoomId: null,
      fromBedId: null,
      toRoomId: bed.roomId,
      toBedId: bedId,
      date: day(startOffset),
      reason,
      changedBy: by,
    });
    return allocation;
  };

  // Raj Kumar: first placed in A-204, then transferred to B-203 — demonstrates room history.
  const raj = students[0];
  const rajFirst = allocate(raj.id, 'bed_A-204_01', academicStart + 6, 'Dr. K. Srinivas Rao', 'First-year allocation');
  rajFirst.status = 'transferred';
  rajFirst.endDate = day(-38);
  takenBeds.delete('bed_A-204_01');
  const rajNow: Allocation = {
    id: `alc_${allocations.length + 1}`,
    studentId: raj.id,
    roomId: 'room_B-203',
    bedId: 'bed_B-203_03',
    startDate: day(-38),
    endDate: null,
    status: 'active',
    allocatedBy: 'Suresh Babu',
  };
  allocations.push(rajNow);
  takenBeds.add('bed_B-203_03');
  roomHistory.push({
    id: `rh_${roomHistory.length + 1}`,
    studentId: raj.id,
    kind: 'transferred',
    fromRoomId: 'room_A-204',
    fromBedId: 'bed_A-204_01',
    toRoomId: 'room_B-203',
    toBedId: 'bed_B-203_03',
    date: day(-38),
    reason: 'Requested to move closer to IT department study group',
    changedBy: 'Suresh Babu',
  });

  for (const f of FIXED.slice(1)) {
    const s = students.find((st) => st.name === `${f.first} ${f.last}`)!;
    allocate(s.id, f.bed!, f.year === 2026 ? academicStart + 6 : academicStart, 'Dr. K. Srinivas Rao');
  }

  const blockedRoomIds = new Set(rooms.filter((r) => r.statusOverride).map((r) => r.id));
  const freeBeds = (hostelId: string) =>
    rnd.shuffle(
      beds.filter((b) => {
        const room = roomById.get(b.roomId)!;
        return room.hostelId === hostelId && !blockedRoomIds.has(room.id) && !takenBeds.has(b.id) && b.id !== 'bed_B-203_04';
      }),
    );

  const boys = students.filter((s) => s.gender === 'male' && s.status === 'active' && !allocations.some((a) => a.studentId === s.id));
  const girls = students.filter((s) => s.gender === 'female' && s.status === 'active');
  // Leave a handful of newly admitted students waiting for allocation.
  const waitingBoys = new Set(boys.slice(-9).map((s) => s.id));
  const waitingGirls = new Set(girls.slice(-3).map((s) => s.id));

  // Seat one named student as Raj's roommate first.
  const roommate = boys.find((s) => s.name === 'Karthik Varma');
  if (roommate) allocate(roommate.id, RAJ_ROOMMATE_BED, academicStart + 6, 'Dr. K. Srinivas Rao');

  const boyBeds = freeBeds('h_boys');
  for (const s of boys) {
    if (waitingBoys.has(s.id) || s.id === roommate?.id) continue;
    const bed = boyBeds.shift();
    if (!bed) break;
    allocate(s.id, bed.id, s.admissionYear === 2026 ? academicStart + rnd.int(4, 12) : academicStart + rnd.int(0, 5), rnd.pick(['Dr. K. Srinivas Rao', 'Suresh Babu']));
  }
  const girlBeds = freeBeds('h_girls');
  for (const s of girls) {
    if (waitingGirls.has(s.id)) continue;
    const bed = girlBeds.shift();
    if (!bed) break;
    allocate(s.id, bed.id, academicStart + rnd.int(0, 10), 'Dr. P. Lakshmi Devi');
  }

  // A few more historical transfers for realism.
  const transferCandidates = allocations.filter((a) => a.status === 'active' && a.studentId !== raj.id).slice(20, 24);
  for (const a of transferCandidates) {
    roomHistory.push({
      id: `rh_${roomHistory.length + 1}`,
      studentId: a.studentId,
      kind: 'transferred',
      fromRoomId: 'room_C-106',
      fromBedId: 'bed_C-106_01',
      toRoomId: a.roomId,
      toBedId: a.bedId,
      date: a.startDate,
      reason: 'Moved out of C-106 for electrical rewiring',
      changedBy: 'Venkatesh Naidu',
    });
  }

  const activeAlloc = new Map(allocations.filter((a) => a.status === 'active').map((a) => [a.studentId, a]));
  const allocatedStudents = students.filter((s) => activeAlloc.has(s.id));

  // ───────────────────────────── Complaints ─────────────────────────────
  const COMPLAINT_TEMPLATES: Record<ComplaintCategory, [string, string][]> = {
    electrical: [
      ['Tube light flickering', 'The tube light near the study table keeps flickering in the evening and switches off completely after a few minutes.'],
      ['Fan regulator not working', 'The ceiling fan only runs at full speed. The regulator knob turns but nothing changes.'],
      ['Power socket sparking', 'The plug point beside bed 2 sparked when I connected my laptop charger. We have stopped using it.'],
    ],
    plumbing: [
      ['Leaking tap in washroom', 'The washbasin tap does not close fully and water keeps dripping through the night.'],
      ['Low water pressure in shower', 'The shower in our washroom has very low pressure every morning between 6 and 8 AM.'],
      ['Blocked drain', 'Water collects on the washroom floor because the drain is blocked.'],
    ],
    cleaning: [
      ['Corridor not cleaned', 'The second-floor corridor has not been mopped for three days and the dustbin is overflowing.'],
      ['Washroom needs deep cleaning', 'The common washroom on our floor needs a deep clean; there is a bad smell since yesterday.'],
    ],
    food: [
      ['Rice undercooked at dinner', 'Rice served at dinner was undercooked on two consecutive days.'],
      ['Less quantity of curry', 'Curry ran out by 8:15 PM at dinner and late students got only rasam.'],
      ['Drinking water cooler not cold', 'The water cooler in the mess is not cooling for the past week.'],
    ],
    internet: [
      ['Wi-Fi disconnects frequently', 'The hostel Wi-Fi keeps disconnecting every 10–15 minutes on our floor, making online classes difficult.'],
      ['No Wi-Fi signal in room', 'Our room gets almost no Wi-Fi signal; we have to sit in the corridor to connect.'],
    ],
    room: [
      ['Window latch broken', 'The window latch is broken and the window does not close, which lets mosquitoes in at night.'],
      ['Wall seepage near cupboard', 'There is damp seepage on the wall next to the cupboard and our clothes smell musty.'],
    ],
    furniture: [
      ['Broken study chair', 'One leg of the study chair is cracked and it is not safe to sit on.'],
      ['Cupboard lock jammed', 'The cupboard lock is jammed and I cannot open it with my key.'],
    ],
    laundry: [
      ['Washing machine out of order', 'The second washing machine in the laundry room shows an error and does not start.'],
    ],
    security: [
      ['Corridor light near stairs off', 'The light near the staircase on our floor has been off for days; it is very dark at night.'],
    ],
    other: [
      ['Request for extra dustbin', 'Our room needs an additional dustbin since four of us share one small bin.'],
    ],
  };

  const STAFF_FOR: Record<ComplaintCategory, string[]> = {
    electrical: ['st_elec_1', 'st_elec_2'],
    plumbing: ['st_plumb_1', 'st_plumb_2'],
    cleaning: ['st_clean_1', 'st_clean_2', 'st_clean_3'],
    food: ['st_mess'],
    internet: ['st_it'],
    room: ['st_maint'],
    furniture: ['st_maint'],
    laundry: ['st_maint'],
    security: ['st_sec_1', 'st_asst_warden'],
    other: ['st_asst_warden'],
  };

  const complaints: Complaint[] = [];
  const staffName = (id: string | null) => staff.find((s) => s.id === id)?.name ?? 'Hostel office';

  const buildTimeline = (status: ComplaintStatus, createdOffset: number, studentName: string, assigned: string | null): TimelineEvent[] => {
    const flow: ComplaintStatus[] = ['submitted', 'reviewed', 'assigned', 'in_progress', 'resolved', 'confirmed'];
    const target = status === 'reopened' ? 'resolved' : status;
    const idx = flow.indexOf(target);
    const events: TimelineEvent[] = [];
    for (let i = 0; i <= idx; i++) {
      const s = flow[i];
      const offset = Math.min(0, createdOffset + Math.floor(i * 0.8));
      events.push({
        status: s,
        at: at(offset, 9 + i * 2, (i * 17) % 60),
        by: s === 'submitted' || s === 'confirmed' ? studentName : s === 'in_progress' || s === 'resolved' ? staffName(assigned) : 'Suresh Babu',
        note:
          s === 'assigned' ? `Assigned to ${staffName(assigned)}` : s === 'resolved' ? 'Work completed and checked.' : s === 'confirmed' ? 'Confirmed as fixed.' : undefined,
      });
    }
    if (status === 'reopened') {
      events.push({ status: 'reopened', at: at(Math.min(0, createdOffset + idx + 1), 8, 40), by: studentName, note: 'The problem started again the next day.' });
    }
    // Keep events in order and in the past: walk backwards, each at least 25 minutes before the next.
    let cap = latest;
    for (let i = events.length - 1; i >= 0; i--) {
      const t = Math.min(new Date(events[i].at).getTime(), cap);
      events[i].at = new Date(t).toISOString();
      cap = t - 25 * 60_000;
    }
    return events;
  };

  const pushComplaint = (
    studentId: string,
    category: ComplaintCategory,
    tplIndex: number,
    status: ComplaintStatus,
    priority: Priority,
    createdOffset: number,
  ) => {
    const s = students.find((st) => st.id === studentId)!;
    const [title, description] = COMPLAINT_TEMPLATES[category][tplIndex % COMPLAINT_TEMPLATES[category].length];
    const room = activeAlloc.get(studentId);
    const assigned = ['assigned', 'in_progress', 'resolved', 'confirmed', 'reopened'].includes(status) ? rnd.pick(STAFF_FOR[category]) : null;
    const timeline = buildTimeline(status, createdOffset, s.name, assigned);
    const roomNumber = room ? roomById.get(room.roomId)?.number : null;
    complaints.push({
      id: `cmp_${complaints.length + 1}`,
      code: `CMP-${2400 + complaints.length + 1}`,
      studentId,
      roomId: category === 'food' || category === 'laundry' ? null : room?.roomId ?? null,
      title: roomNumber && ['electrical', 'plumbing', 'room', 'furniture'].includes(category) ? `${title} — ${roomNumber}` : title,
      description,
      category,
      priority,
      status,
      assignedStaffId: assigned,
      attachmentName: rnd.chance(0.3) ? `IMG_2026${rnd.int(1000, 9999)}.jpg` : null,
      createdAt: timeline[0].at,
      updatedAt: timeline[timeline.length - 1].at,
      timeline,
    });
  };

  pushComplaint(raj.id, 'electrical', 0, 'in_progress', 'high', -3);
  pushComplaint(raj.id, 'internet', 0, 'resolved', 'medium', -12);
  pushComplaint(raj.id, 'furniture', 0, 'submitted', 'low', 0);
  const prem = students[1];
  pushComplaint(prem.id, 'plumbing', 0, 'assigned', 'medium', -2);
  pushComplaint(prem.id, 'food', 1, 'confirmed', 'low', -20);
  pushComplaint(students[2].id, 'room', 0, 'reviewed', 'medium', -1);

  const categories = Object.keys(COMPLAINT_TEMPLATES) as ComplaintCategory[];
  for (let i = 0; i < 40; i++) {
    const s = rnd.pick(allocatedStudents.slice(4));
    const createdOffset = -rnd.int(0, 34);
    const status = createdOffset > -4
      ? rnd.weighted<ComplaintStatus>([['submitted', 4], ['reviewed', 3], ['assigned', 2], ['in_progress', 1]])
      : rnd.weighted<ComplaintStatus>([['in_progress', 2], ['resolved', 3], ['confirmed', 5], ['reopened', 1], ['assigned', 1]]);
    pushComplaint(s.id, rnd.pick(categories), rnd.int(0, 2), status, rnd.weighted<Priority>([['low', 3], ['medium', 5], ['high', 3], ['urgent', 1]]), createdOffset);
  }
  complaints.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  // ───────────────────────────── Leave ─────────────────────────────
  const leaves: LeaveRequest[] = [];
  const DESTINATION_REASON: Record<LeaveType, string[]> = {
    home_visit: ['Going home for the weekend', 'Visiting family for a cousin’s wedding', 'Home visit during the long weekend'],
    personal: ['Attending a passport appointment', 'Bank and Aadhaar update work', 'Attending a friend’s engagement'],
    medical: ['Dental treatment follow-up', 'Eye check-up at LV Prasad Eye Institute', 'Recovering from viral fever at home'],
    emergency: ['Grandfather hospitalised', 'Family emergency at home'],
    other: ['Attending inter-college hackathon at IIIT Hyderabad', 'NSS camp participation'],
  };
  /** The warden reviews a request the next morning, or within the hour if it came in today. */
  const reviewedAfter = (createdAt: string) => {
    const created = new Date(createdAt).getTime();
    const nextMorning = new Date(created);
    nextMorning.setDate(nextMorning.getDate() + 1);
    nextMorning.setHours(11, 20, 0, 0);
    const t = nextMorning.getTime() <= latest ? nextMorning.getTime() : Math.min(created + 40 * 60_000, latest);
    return new Date(Math.max(t, created + 60_000)).toISOString();
  };
  const pushLeave = (studentId: string, type: LeaveType, startOffset: number, length: number, status: LeaveStatus, createdOffset: number) => {
    const s = students.find((st) => st.id === studentId)!;
    const reviewed = status !== 'pending' && status !== 'cancelled';
    leaves.push({
      id: `lv_${leaves.length + 1}`,
      code: `LV-${1800 + leaves.length + 1}`,
      studentId,
      type,
      startDate: day(startOffset),
      endDate: day(startOffset + length),
      departureTime: rnd.pick(['16:30', '17:00', '18:00', '07:00']),
      returnTime: rnd.pick(['19:00', '20:00', '20:30', '18:00']),
      destination: type === 'other' ? 'Hyderabad' : `${s.city}, ${s.state}`,
      reason: rnd.pick(DESTINATION_REASON[type]),
      emergencyContact: `${s.guardian.name} (${s.guardian.relationship}) · ${s.guardian.phone}`,
      documentName: type === 'medical' ? 'medical_certificate.pdf' : null,
      status,
      reviewNote:
        status === 'approved'
          ? 'Approved. Sign the movement register at the gate.'
          : status === 'rejected'
            ? 'Mid-semester examinations scheduled on these dates.'
            : status === 'clarification'
              ? 'Please attach a letter from your parent confirming the travel.'
              : null,
      reviewedBy: reviewed ? 'Dr. K. Srinivas Rao' : null,
      reviewedAt: reviewed ? reviewedAfter(at(createdOffset, 18, 5)) : null,
      createdAt: at(createdOffset, 18, 5),
    });
  };
  pushLeave(raj.id, 'home_visit', -26, 2, 'approved', -29);
  pushLeave(raj.id, 'home_visit', 9, 3, 'pending', -1);
  pushLeave(prem.id, 'medical', -8, 1, 'approved', -10);
  pushLeave(prem.id, 'personal', 4, 1, 'clarification', -2);
  pushLeave(students[2].id, 'home_visit', 2, 2, 'pending', 0);
  pushLeave(students[3].id, 'emergency', -4, 3, 'approved', -4);
  for (let i = 0; i < 30; i++) {
    const s = rnd.pick(allocatedStudents.slice(4));
    const type = rnd.weighted<LeaveType>([['home_visit', 6], ['personal', 2], ['medical', 2], ['emergency', 1], ['other', 1]]);
    const startOffset = rnd.int(-35, 15);
    const createdOffset = Math.min(0, startOffset - rnd.int(1, 4));
    const status: LeaveStatus = startOffset > 0
      ? rnd.weighted<LeaveStatus>([['pending', 6], ['approved', 3], ['clarification', 1]])
      : rnd.weighted<LeaveStatus>([['approved', 8], ['rejected', 1], ['cancelled', 1]]);
    pushLeave(s.id, type, startOffset, rnd.int(1, 4), status, createdOffset);
  }
  leaves.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  // ───────────────────────────── Food feedback ─────────────────────────────
  const meals: MealKey[] = ['breakfast', 'lunch', 'snacks', 'dinner'];
  const COMMENTS = [
    'Sambar was tasty today.',
    'Chapatis were hard by the time I reached.',
    'Good quantity, please keep it this way.',
    'Curry was too spicy.',
    'Biryani was excellent!',
    'Plates were not clean at the counter.',
    'Please add more vegetables in the curry.',
    'Tea was cold.',
    '',
    '',
    'Loved the double ka meetha.',
    'Rice was slightly undercooked.',
  ];
  const sankranti = nextOccurrence(1, 14, today);
  const sankrantiNotice = toDateKey(addDays(sankranti, -10));
  const sankrantiEnd = toDateKey(addDays(sankranti, 3));
  const nowMinutes = new Date().getHours() * 60 + new Date().getMinutes();
  const mealStarted = (meal: MealKey) => {
    const [h, m] = settings.mealTimings[meal].start.split(':').map(Number);
    return h * 60 + m <= nowMinutes;
  };

  const feedback: FoodFeedback[] = [];
  for (let i = 0; i < 96; i++) {
    const s = rnd.pick(allocatedStudents);
    let offset = -rnd.int(0, 20);
    const meal = rnd.pick(meals);
    // only meals that have actually been served can be rated
    if (offset === 0 && !mealStarted(meal)) offset = -1;
    const base = rnd.weighted<number>([[5, 3], [4, 6], [3, 3], [2, 1]]);
    const jitter = () => Math.max(1, Math.min(5, base + rnd.int(-1, 1)));
    feedback.push({
      id: `fb_${i + 1}`,
      studentId: s.id,
      date: day(offset),
      meal,
      taste: jitter(),
      quality: jitter(),
      quantity: jitter(),
      hygiene: jitter(),
      overall: base,
      comment: rnd.pick(COMMENTS),
      createdAt: at(offset, rnd.int(8, 21), rnd.int(0, 59)),
    });
  }
  feedback.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  // ───────────────────────────── Notices ─────────────────────────────
  const notices: Notice[] = [
    {
      id: 'nt_1',
      title: 'Hostel fee for Term 2 due this month',
      body: 'Term 2 hostel and mess fees are due by the date shown in your Payments page. Pay online through the college fee portal or at the accounts section (Room 104, Admin block) between 10 AM and 4 PM.',
      priority: 'important',
      audience: 'students',
      publishDate: day(-2),
      expiryDate: day(30),
      status: 'published',
      createdBy: 'S. Padmavathi',
      createdAt: at(-2, 10, 15),
    },
    {
      id: 'nt_2',
      title: 'Water supply interruption — Block B and C',
      body: 'Due to overhead tank cleaning, water supply to Blocks B and C will be interrupted on Saturday from 10 AM to 2 PM. Please store water in advance.',
      priority: 'urgent',
      audience: 'boys',
      publishDate: day(-1),
      expiryDate: day(4),
      status: 'published',
      createdBy: 'Venkatesh Naidu',
      createdAt: at(-1, 17, 30),
    },
    {
      id: 'nt_3',
      title: 'Revised mess menu from this week',
      body: 'Based on your feedback, the Wednesday dinner now has veg biryani and Sunday lunch includes double ka meetha. Keep sharing feedback through the Food page.',
      priority: 'normal',
      audience: 'all',
      publishDate: day(-4),
      expiryDate: day(10),
      status: 'published',
      createdBy: 'Ramesh Goud',
      createdAt: at(-4, 12, 0),
    },
    {
      id: 'nt_4',
      title: 'Room inspection on Friday',
      body: 'Wardens will carry out a routine room inspection on Friday evening between 6 and 8 PM. Keep your rooms tidy and electrical appliances other than laptops unplugged.',
      priority: 'important',
      audience: 'students',
      publishDate: day(-3),
      expiryDate: day(3),
      status: 'published',
      createdBy: 'Dr. K. Srinivas Rao',
      createdAt: at(-3, 9, 40),
    },
    {
      id: 'nt_5',
      title: 'Wi-Fi maintenance window',
      body: 'Hostel Wi-Fi access points will be upgraded on Sunday between 6 AM and 9 AM. Expect brief disconnections during this window.',
      priority: 'normal',
      audience: 'all',
      publishDate: day(-6),
      expiryDate: day(2),
      status: 'published',
      createdBy: 'Kiran Kumar (Network)',
      createdAt: at(-6, 15, 0),
    },
    {
      id: 'nt_6',
      title: 'Fire safety drill',
      body: 'A fire safety drill will be held next Tuesday at 7 AM. Assemble at the basketball court when the alarm sounds. Attendance is mandatory.',
      priority: 'important',
      audience: 'all',
      publishDate: day(-5),
      expiryDate: day(6),
      status: 'published',
      createdBy: 'Suresh Babu',
      createdAt: at(-5, 11, 0),
    },
    {
      id: 'nt_7',
      title: 'Inter-hostel sports week registrations',
      body: 'Register for cricket, volleyball, carrom and chess with your floor representative. The sports week begins after the mid-semester exams.',
      priority: 'normal',
      audience: 'students',
      publishDate: day(-9),
      expiryDate: day(12),
      status: 'published',
      createdBy: 'M. Ravi Shankar',
      createdAt: at(-9, 16, 0),
    },
    {
      id: 'nt_8',
      title: 'Sankranti holiday hostel schedule',
      body: 'Draft: hostel will remain open during Sankranti holidays. Students staying back must register with the warden office.',
      priority: 'normal',
      audience: 'students',
      publishDate: sankrantiNotice,
      expiryDate: sankrantiEnd,
      status: 'draft',
      createdBy: 'Dr. K. Srinivas Rao',
      createdAt: at(-1, 10, 0),
    },
    {
      id: 'nt_11',
      title: 'Pest control in Block B — keep rooms open',
      body: 'Pest control will be carried out in Block B rooms. Please keep cupboards closed and leave rooms unlocked between 10 AM and 1 PM. Students in other blocks are not affected.',
      priority: 'important',
      audience: 'boys',
      publishDate: day(2),
      expiryDate: day(4),
      status: 'published',
      createdBy: 'Venkatesh Naidu',
      createdAt: at(0, 9, 30),
    },
    {
      id: 'nt_9',
      title: 'Staff meeting — monthly review',
      body: 'All hostel staff to attend the monthly review meeting in the warden office on Monday at 4 PM.',
      priority: 'normal',
      audience: 'staff',
      publishDate: day(-2),
      expiryDate: day(5),
      status: 'published',
      createdBy: 'Suresh Babu',
      createdAt: at(-2, 9, 0),
    },
    {
      id: 'nt_10',
      title: 'Dussehra holiday gate timings',
      body: 'Gate will close at 10 PM during the Dussehra holidays.',
      priority: 'normal',
      audience: 'all',
      publishDate: day(-60),
      expiryDate: day(-50),
      status: 'archived',
      createdBy: 'Dr. K. Srinivas Rao',
      createdAt: at(-60, 10, 0),
    },
  ];

  // ───────────────────────────── Payments ─────────────────────────────
  const payments: Payment[] = [];
  const methods: PaymentTransaction['method'][] = ['UPI', 'Net Banking', 'Card', 'DD', 'Cash'];
  const txn = (amount: number, offset: number): PaymentTransaction => ({
    id: `txn_${payments.length}_${rnd.int(1000, 9999)}`,
    amount,
    date: day(offset),
    method: rnd.pick(methods),
    reference: `VJ${rnd.int(10000000, 99999999)}`,
    recordedBy: 'S. Padmavathi',
  });
  for (const s of allocatedStudents) {
    const isRaj = s.id === raj.id;
    const term1Paid = isRaj ? 'full' : rnd.weighted<'full' | 'partial' | 'none'>([['full', 88], ['partial', 8], ['none', 4]]);
    const term2Paid = isRaj ? 'none' : rnd.weighted<'full' | 'partial' | 'none'>([['full', 22], ['partial', 14], ['none', 64]]);
    const plan: [Payment['type'], string, number, number, 'full' | 'partial' | 'none'][] = [
      ['hostel', 'Hostel fee — Term 1 (2026–27)', 42500, academicStart + 20, term1Paid],
      ['mess', 'Mess fee — Term 1 (2026–27)', 24000, academicStart + 20, term1Paid],
      ['hostel', 'Hostel fee — Term 2 (2026–27)', 42500, 18, term2Paid],
      ['mess', 'Mess fee — Term 2 (2026–27)', 24000, 18, isRaj ? 'partial' : term2Paid],
    ];
    for (const [type, title, amount, due, paid] of plan) {
      const transactions: PaymentTransaction[] = [];
      if (paid === 'full') transactions.push(txn(amount, Math.min(-1, due - rnd.int(1, 12))));
      if (paid === 'partial') transactions.push(txn(Math.round(amount * rnd.pick([0.4, 0.5, 0.6]) / 500) * 500, Math.min(-1, due - rnd.int(2, 15))));
      payments.push({ id: `pay_${payments.length + 1}`, studentId: s.id, type, title, amount, dueDate: day(due), transactions });
    }
    if (rnd.chance(0.12) || isRaj) {
      payments.push({
        id: `pay_${payments.length + 1}`,
        studentId: s.id,
        type: 'other',
        ...(isRaj ? OTHER_FEES[0] : rnd.pick(OTHER_FEES)),
        dueDate: day(isRaj ? 5 : rnd.int(-10, 20)),
        transactions: [],
      });
    }
  }

  // ───────────────────────────── Maintenance ─────────────────────────────
  const maintenance: MaintenanceTask[] = [];
  const pushTask = (t: Omit<MaintenanceTask, 'id' | 'code'>) =>
    maintenance.push({ ...t, id: `mt_${maintenance.length + 1}`, code: `MNT-${600 + maintenance.length + 1}` });

  for (const c of complaints.filter((c) => ['assigned', 'in_progress'].includes(c.status) && c.roomId).slice(0, 8)) {
    const room = roomById.get(c.roomId!)!;
    pushTask({
      title: c.title.split(' — ')[0],
      description: c.description,
      location: `${room.number}, ${blocks.find((b) => b.id === room.blockId)?.name}`,
      roomId: room.id,
      priority: c.priority,
      assignedStaffId: c.assignedStaffId,
      dueDate: day(rnd.int(0, 3)),
      status: c.status === 'in_progress' ? 'in_progress' : 'assigned',
      complaintId: c.id,
      createdAt: c.timeline[Math.min(2, c.timeline.length - 1)].at,
      completedAt: null,
    });
  }
  const planned: [string, string, string, string | null, Priority, string | null, number, MaintenanceTask['status']][] = [
    ['Seepage repair and repainting', 'Fix terrace seepage above A-305 and repaint the room.', 'A-305, Block A', 'room_A-305', 'high', 'st_maint', 6, 'in_progress'],
    ['Replace bathroom tiles', 'Remove cracked tiles and re-tile the attached bathroom.', 'B-306, Block B', 'room_B-306', 'medium', 'st_plumb_1', 10, 'in_progress'],
    ['Rewire electrical circuit', 'Complete rewiring of room circuit and replace MCB.', 'C-106, Block C', 'room_C-106', 'high', 'st_elec_1', 4, 'assigned'],
    ['Overhead tank cleaning', 'Clean and disinfect overhead tanks of Blocks B and C.', 'Terrace, Blocks B & C', null, 'medium', 'st_plumb_2', 3, 'pending'],
    ['Mess exhaust fan service', 'Service and clean exhaust fans in the mess kitchen.', 'Mess kitchen', null, 'low', 'st_elec_1', 8, 'pending'],
    ['Wi-Fi access point upgrade', 'Replace six access points with dual-band units.', 'All blocks', null, 'medium', 'st_it', 2, 'assigned'],
    ['Pest control — quarterly', 'Quarterly pest control for all rooms and the mess.', 'All blocks', null, 'low', 'st_maint', -6, 'completed'],
    ['Washing machine repair', 'Repair control board of washing machine #2.', 'Laundry room, Block A', null, 'medium', 'st_maint', -2, 'completed'],
  ];
  for (const [title, description, location, roomId, priority, assignedStaffId, due, status] of planned) {
    pushTask({
      title,
      description,
      location,
      roomId,
      priority,
      assignedStaffId,
      dueDate: day(due),
      status,
      complaintId: null,
      createdAt: at(Math.min(-1, due - 9), 10, 0),
      completedAt: status === 'completed' ? at(due, 15, 0) : null,
    });
  }

  // ───────────────────────────── Documents ─────────────────────────────
  const documents: StudentDocument[] = [];
  const pushDoc = (studentId: string, type: StudentDocument['type'], name: string, fileName: string, status: StudentDocument['status'], offset: number) =>
    documents.push({ id: `doc_${documents.length + 1}`, studentId, type, name, fileName, sizeKb: rnd.int(120, 2400), status, uploadedAt: at(offset, 14, 0) });
  pushDoc(raj.id, 'agreement', 'Hostel agreement 2026–27', 'hostel_agreement_signed.pdf', 'verified', academicStart + 6);
  pushDoc(raj.id, 'id_proof', 'Aadhaar card', 'aadhaar_raj_kumar.pdf', 'verified', academicStart + 6);
  pushDoc(raj.id, 'photo', 'Passport photograph', 'photo_raj.jpg', 'verified', academicStart + 6);
  pushDoc(raj.id, 'medical', 'Medical fitness certificate', 'medical_fitness.pdf', 'pending', -5);
  for (const s of allocatedStudents.slice(1, 70)) {
    pushDoc(s.id, 'agreement', 'Hostel agreement 2026–27', 'hostel_agreement_signed.pdf', rnd.chance(0.9) ? 'verified' : 'pending', academicStart + rnd.int(4, 14));
    pushDoc(s.id, 'id_proof', rnd.pick(['Aadhaar card', 'Voter ID', 'PAN card']), 'id_proof.pdf', rnd.chance(0.85) ? 'verified' : 'pending', academicStart + rnd.int(4, 14));
  }

  // ───────────────────────────── Notifications ─────────────────────────────
  const notifications: AppNotification[] = [];
  const notify = (recipient: string, kind: AppNotification['kind'], title: string, body: string, link: string, offset: number, read = false) =>
    notifications.push({
      id: `ntf_${notifications.length + 1}`,
      recipient,
      kind,
      title,
      body,
      link,
      readBy: read ? [recipient] : [],
      createdAt: at(offset, 11, notifications.length % 60),
    });
  const rajUser = `usr_${raj.id}`;
  const premUser = `usr_${prem.id}`;
  notify(rajUser, 'complaint', 'Complaint in progress', `${complaints.find((c) => c.studentId === raj.id && c.status === 'in_progress')?.code} — an electrician is working on your tube light.`, '/student/complaints', 0);
  notify(rajUser, 'notice', 'New notice: Hostel fee for Term 2', 'Term 2 hostel and mess fees are due this month.', '/student/notices', -2);
  notify(rajUser, 'payment', 'Payment pending', 'Hostel fee — Term 2 is due soon.', '/student/payments', -1);
  notify(rajUser, 'room', 'Room transfer completed', 'You have moved to B-203, Bed 03.', '/student/hostel', -38, true);
  notify(rajUser, 'leave', 'Leave approved', 'Your home-visit leave was approved.', '/student/leave', -28, true);
  notify(rajUser, 'complaint', 'Complaint resolved', 'Your Wi-Fi complaint was marked resolved. Please confirm.', '/student/complaints', -9, true);
  notify(premUser, 'leave', 'Clarification requested', 'Please attach a letter from your parent confirming the travel.', '/student/leave', -1);
  notify(premUser, 'complaint', 'Complaint assigned', 'A plumber has been assigned to your complaint.', '/student/complaints', -1);
  notify('staff', 'complaint', 'New complaint received', `${raj.name} reported a broken study chair.`, '/admin/complaints', 0);
  notify('staff', 'leave', 'Leave request pending', `${students[2].name} requested home-visit leave.`, '/admin/leave', 0);
  notify('staff', 'maintenance', 'Maintenance due', 'Rewire electrical circuit in C-106 is due in 4 days.', '/admin/maintenance', -1);
  notify('staff', 'payment', 'Overdue fees', 'Some students have overdue Term 1 fees.', '/admin/payments', -2, false);

  // ───────────────────────────── Activity ─────────────────────────────
  const activity: ActivityEntry[] = [];
  const log = (actorName: string, actorRole: ActivityEntry['actorRole'], action: string, entity: string, entityId: string | null, details: string, offset: number, hour: number) =>
    activity.push({ id: `act_${activity.length + 1}`, actorName, actorRole, action, entity, entityId, details, at: at(offset, hour, (activity.length * 7) % 60) });
  log('Raj Kumar', 'student', 'Complaint raised', 'Complaint', complaints.find((c) => c.studentId === raj.id && c.status === 'submitted')?.id ?? null, 'Broken study chair — B-203', 0, 9);
  log('Suresh Babu', 'admin', 'Complaint updated', 'Complaint', null, 'Tube light flickering — B-203 moved to In progress', -1, 15);
  log('Dr. K. Srinivas Rao', 'warden', 'Leave approved', 'Leave', null, `${students[3].name} — emergency leave`, -4, 12);
  log('Ramesh Goud', 'mess_manager', 'Food schedule changed', 'Menu', null, 'Wednesday dinner updated to Veg biryani', -4, 11);
  log('S. Padmavathi', 'accountant', 'Notice published', 'Notice', 'nt_1', 'Hostel fee for Term 2 due this month', -2, 10);
  log('S. Padmavathi', 'accountant', 'Payment recorded', 'Payment', null, `₹24,000 mess fee received from ${students[10].name}`, -3, 14);
  log('Venkatesh Naidu', 'maintenance_manager', 'Maintenance completed', 'Maintenance', null, 'Washing machine repair — Laundry room', -2, 16);
  log('Suresh Babu', 'admin', 'Room transferred', 'Allocation', rajNow.id, 'Raj Kumar moved A-204 → B-203', -38, 12);
  log('Suresh Babu', 'admin', 'Student created', 'Student', students[students.length - 1].id, `${students[students.length - 1].name} added`, -12, 10);
  log('Dr. K. Srinivas Rao', 'warden', 'Room allocated', 'Allocation', null, 'First-year allocations completed for Block C', academicStart + 7, 17);
  log('Venkatesh Naidu', 'maintenance_manager', 'Room status changed', 'Room', 'room_A-305', 'A-305 marked under maintenance', -9, 10);
  log('System', 'system', 'Demo data seeded', 'System', null, 'Initial demo dataset created', -1, 8);
  activity.sort((a, b) => b.at.localeCompare(a.at));

  // Live and expired notices were announced when published; scheduled ones wait for their date.
  for (const n of notices) n.announced = n.status !== 'draft' && n.publishDate <= day(0);

  // ───────────── Meal opt-outs (students telling the mess they'll skip a meal) ─────────────
  const mealOptOuts: MealOptOut[] = [];
  const optKeys = new Set<string>();
  const addOptOut = (studentId: string, offset: number, meal: MealKey) => {
    const key = `${studentId}|${day(offset)}|${meal}`;
    if (optKeys.has(key)) return;
    optKeys.add(key);
    mealOptOuts.push({ id: `mo_${mealOptOuts.length + 1}`, studentId, date: day(offset), meal, createdAt: at(Math.min(0, offset - 1), 20, mealOptOuts.length % 60) });
  };
  for (let offset = -21; offset <= 5; offset++) {
    const weekday = addDays(today, offset).getDay();
    // Weekends see more skipped breakfasts and dinners out; weekdays a steady trickle.
    const count = weekday === 0 || weekday === 6 ? rnd.int(14, 22) : rnd.int(5, 11);
    for (let i = 0; i < count; i++) {
      const meal = rnd.weighted<MealKey>([['breakfast', 5], ['lunch', 2], ['snacks', 3], ['dinner', 3]]);
      addOptOut(rnd.pick(allocatedStudents).id, offset, meal);
    }
  }
  addOptOut(raj.id, 1, 'breakfast');
  addOptOut(raj.id, -3, 'dinner');
  addOptOut(raj.id, -6, 'breakfast');
  mealOptOuts.sort((a, b) => a.date.localeCompare(b.date));
  // Nobody rates a meal they skipped or ate while away on leave.
  const awayFor = (studentId: string, date: string, meal: MealKey) => {
    const at = `${date}T${settings.mealTimings[meal].start}`;
    return leaves.some((l) => l.studentId === studentId && l.status === 'approved' && `${l.startDate}T${l.departureTime}` <= at && at < `${l.endDate}T${l.returnTime}`);
  };
  const ratedMeals = feedback.filter((f) => !optKeys.has(`${f.studentId}|${f.date}|${f.meal}`) && !awayFor(f.studentId, f.date, f.meal));
  feedback.length = 0;
  feedback.push(...ratedMeals);

  return {
    version: DB_VERSION,
    seededAt: new Date().toISOString(),
    users,
    students,
    hostels: HOSTELS,
    blocks,
    floors,
    rooms,
    beds,
    allocations,
    roomHistory,
    complaints,
    leaves,
    menu: JSON.parse(JSON.stringify(DEFAULT_MENU)),
    feedback,
    mealOptOuts,
    notices,
    notifications,
    payments,
    staff,
    maintenance,
    documents,
    activity,
    settings,
  };
}
