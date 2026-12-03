import { commit } from '../store/store';
import type { Database, Student } from '../types';
import { todayKey, uid } from '../utils';
import { findOrThrow, isEmail, isPhone, logActivity, required, ServiceError } from './core';
import { activeAllocationOf } from './allocationService';
import { DEPARTMENTS } from '../data/people';

export type StudentInput = Omit<Student, 'id' | 'code' | 'status' | 'joinedAt' | 'college'> & { code?: string };

export function studentRoom(db: Database, studentId: string) {
  const allocation = activeAllocationOf(db, studentId);
  if (!allocation) return null;
  const room = db.rooms.find((r) => r.id === allocation.roomId);
  const bed = db.beds.find((b) => b.id === allocation.bedId);
  if (!room || !bed) return null;
  const hostel = db.hostels.find((h) => h.id === room.hostelId);
  const block = db.blocks.find((b) => b.id === room.blockId);
  const floor = db.floors.find((f) => f.id === room.floorId);
  const roommates = db.allocations
    .filter((a) => a.status === 'active' && a.roomId === room.id && a.studentId !== studentId)
    .map((a) => ({ student: db.students.find((s) => s.id === a.studentId)!, bed: db.beds.find((b) => b.id === a.bedId)! }))
    .filter((r) => r.student && r.bed)
    .sort((a, b) => a.bed.label.localeCompare(b.bed.label));
  return { allocation, room, bed, hostel, block, floor, roommates };
}

function validate(db: Database, input: StudentInput, editingId?: string) {
  required(input.name, 'Full name', 'name');
  required(input.rollNumber, 'Roll number', 'rollNumber');
  required(input.email, 'Email', 'email');
  if (!isEmail(input.email)) throw new ServiceError('Enter a valid email address.', 'email');
  required(input.phone, 'Phone', 'phone');
  if (!isPhone(input.phone)) throw new ServiceError('Enter a valid 10-digit phone number.', 'phone');
  required(input.dob, 'Date of birth', 'dob');
  if (input.dob > todayKey()) throw new ServiceError('Date of birth cannot be in the future.', 'dob');
  required(input.guardian?.name, 'Guardian name', 'guardian.name');
  required(input.guardian?.phone, 'Guardian phone', 'guardian.phone');
  if (input.year < 1 || input.year > 4) throw new ServiceError('Year must be between 1 and 4.', 'year');
  if (input.semester !== input.year * 2 - 1 && input.semester !== input.year * 2) throw new ServiceError(`Year ${input.year} is semester ${input.year * 2 - 1} or ${input.year * 2}.`, 'semester');
  if (!DEPARTMENTS.some((d) => d.code === input.deptCode)) throw new ServiceError('Choose a department.', 'deptCode');
  const thisYear = new Date().getFullYear();
  if (!Number.isInteger(input.admissionYear) || input.admissionYear < thisYear - 6 || input.admissionYear > thisYear) {
    throw new ServiceError(`Admission year must be between ${thisYear - 6} and ${thisYear}.`, 'admissionYear');
  }
  if (!isPhone(input.guardian.phone)) throw new ServiceError('Enter a valid 10-digit guardian phone number.', 'guardian.phone');
  const email = input.email.trim().toLowerCase();
  if (db.students.some((s) => s.email.toLowerCase() === email && s.id !== editingId)) throw new ServiceError('Another student already uses this email.', 'email');
  // Logins are by email, so it must not clash with a staff account either.
  if (db.users.some((u) => u.email.toLowerCase() === email && u.studentId !== editingId)) throw new ServiceError('This email is already used by another account.', 'email');
  if (db.students.some((s) => s.rollNumber.toLowerCase() === input.rollNumber.trim().toLowerCase() && s.id !== editingId)) {
    throw new ServiceError('Another student already has this roll number.', 'rollNumber');
  }
}

export function nextStudentCode(db: Database, admissionYear: number, deptCode: string) {
  const prefix = `VJIT${admissionYear}${deptCode}`;
  const max = db.students
    .filter((s) => s.code.startsWith(prefix))
    .map((s) => Number(s.code.slice(prefix.length)) || 0)
    .reduce((a, b) => Math.max(a, b), 0);
  return `${prefix}${String(max + 1).padStart(3, '0')}`;
}

export function createStudent(input: StudentInput) {
  return commit((db) => {
    validate(db, input);
    const dept = DEPARTMENTS.find((d) => d.code === input.deptCode);
    const code = nextStudentCode(db, input.admissionYear, input.deptCode);
    const student: Student = {
      ...input,
      id: uid('stu'),
      code,
      department: dept?.name ?? input.department,
      college: db.settings.collegeName,
      email: input.email.trim().toLowerCase(),
      status: 'active',
      joinedAt: todayKey(),
    };
    db.students.unshift(student);
    db.users.push({ id: uid('usr'), email: student.email, password: 'demo123', role: 'student', name: student.name, studentId: student.id, active: true });
    logActivity(db, 'Student created', 'Student', student.id, `${student.name} (${student.code})`);
    return student;
  });
}

export function updateStudent(studentId: string, input: Partial<StudentInput>, opts: { self?: boolean } = {}) {
  return commit((db) => {
    const student = findOrThrow(db.students, studentId, 'Student');
    if (opts.self) {
      // Identity and academic details are maintained by the hostel office, whatever the form sends.
      const PROTECTED = ['name', 'gender', 'dob', 'email', 'rollNumber', 'deptCode', 'department', 'course', 'year', 'semester', 'section', 'admissionYear'] as const;
      input = { ...input };
      for (const k of PROTECTED) delete (input as Record<string, unknown>)[k];
    }
    const merged = { ...student, ...input, guardian: { ...student.guardian, ...(input.guardian ?? {}) }, emergencyContact: { ...student.emergencyContact, ...(input.emergencyContact ?? {}) } };
    validate(db, merged, studentId);
    if (merged.gender !== student.gender && activeAllocationOf(db, studentId)) {
      throw new ServiceError(`${student.name} has a room in a ${student.gender === 'female' ? "girls'" : "boys'"} hostel. Vacate the room before changing gender.`, 'gender');
    }
    const dept = DEPARTMENTS.find((d) => d.code === merged.deptCode);
    Object.assign(student, merged, { department: dept?.name ?? merged.department, email: merged.email.trim().toLowerCase() });
    const user = db.users.find((u) => u.studentId === studentId);
    if (user) {
      user.email = student.email;
      user.name = student.name;
    }
    logActivity(db, opts.self ? 'Profile updated' : 'Student updated', 'Student', studentId, student.name);
    return student;
  });
}

export function setStudentStatus(studentId: string, status: 'active' | 'inactive') {
  return commit((db) => {
    const student = findOrThrow(db.students, studentId, 'Student');
    if (status === 'inactive' && activeAllocationOf(db, studentId)) {
      throw new ServiceError(`${student.name} still holds a room. Vacate the room before deactivating.`);
    }
    student.status = status;
    const user = db.users.find((u) => u.studentId === studentId);
    if (user) user.active = status === 'active';
    logActivity(db, status === 'active' ? 'Student reactivated' : 'Student deactivated', 'Student', studentId, student.name);
    return student;
  });
}
