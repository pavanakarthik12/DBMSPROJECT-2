'use client';

import { useState } from 'react';
import { DEPARTMENTS } from '@/lib/data/people';
import { FOOD_PREF } from '@/lib/labels';
import type { BloodGroup, FoodPreference, Gender, Student } from '@/lib/types';
import type { StudentInput } from '@/lib/services/studentService';
import { SelectInput, TextArea, TextInput } from '@/components/ui/Form';

const BLOOD: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export function emptyStudentInput(): StudentInput {
  return {
    rollNumber: '',
    name: '',
    gender: 'male',
    dob: '',
    bloodGroup: 'O+',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: 'Telangana',
    department: DEPARTMENTS[0].name,
    deptCode: DEPARTMENTS[0].code,
    course: 'B.Tech',
    year: 1,
    semester: 1,
    section: 'A',
    admissionYear: 2026,
    guardian: { name: '', relationship: 'Father', phone: '', altPhone: '', email: '', address: '' },
    emergencyContact: { name: '', phone: '', relationship: 'Mother' },
    foodPreference: 'veg',
  };
}

export function studentToInput(s: Student): StudentInput {
  const { id: _id, code: _code, status: _status, joinedAt: _joined, college: _college, ...rest } = s;
  return rest;
}

/**
 * Shared student form. `self` mode (student editing their own profile)
 * locks identity and academic fields, which only the office can change.
 */
export function StudentForm({
  value,
  onChange,
  errorFor,
  mode,
  id = 'student-form',
  onSubmit,
}: {
  value: StudentInput;
  onChange: (v: StudentInput) => void;
  errorFor: (field: string) => string | undefined;
  mode: 'admin' | 'self';
  id?: string;
  onSubmit: (e: React.FormEvent) => void;
}) {
  const [section, setSection] = useState<'personal' | 'academic' | 'guardian'>('personal');
  const locked = mode === 'self';
  const set = <K extends keyof StudentInput>(k: K, v: StudentInput[K]) => onChange({ ...value, [k]: v });
  const g = (k: keyof StudentInput['guardian'], v: string) => onChange({ ...value, guardian: { ...value.guardian, [k]: v } });
  const ec = (k: keyof StudentInput['emergencyContact'], v: string) => onChange({ ...value, emergencyContact: { ...value.emergencyContact, [k]: v } });

  const tabs = [
    { key: 'personal' as const, label: 'Personal', fields: ['name', 'email', 'phone', 'dob'] },
    { key: 'academic' as const, label: 'Academic', fields: ['rollNumber', 'year'] },
    { key: 'guardian' as const, label: 'Guardian & emergency', fields: ['guardian.name', 'guardian.phone'] },
  ];

  return (
    <form id={id} onSubmit={onSubmit} noValidate>
      <div role="tablist" className="mb-5 flex gap-1 rounded-md border border-paper-200 bg-paper p-1">
        {tabs.map((t) => {
          const hasError = t.fields.some((f) => errorFor(f));
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={section === t.key}
              onClick={() => setSection(t.key)}
              className={`flex-1 rounded px-2 py-1.5 text-xs font-semibold transition-colors ${section === t.key ? 'bg-white text-ink-900 shadow-card' : 'text-ink-500 hover:text-ink-800'}`}
            >
              {t.label}
              {hasError && <span className="ml-1 text-brand-600">•</span>}
            </button>
          );
        })}
      </div>

      <div className={section === 'personal' ? 'grid gap-4 sm:grid-cols-2' : 'hidden'}>
        <TextInput label="Full name" required disabled={locked} value={value.name} onChange={(e) => set('name', e.target.value)} error={errorFor('name')} wrapperClassName="sm:col-span-2" />
        <SelectInput label="Gender" disabled={locked} value={value.gender} onChange={(e) => set('gender', e.target.value as Gender)} options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]} />
        <TextInput label="Date of birth" type="date" required disabled={locked} value={value.dob} onChange={(e) => set('dob', e.target.value)} error={errorFor('dob')} />
        <TextInput label="Email" type="email" required disabled={locked} value={value.email} onChange={(e) => set('email', e.target.value)} error={errorFor('email')} />
        <TextInput label="Phone" type="tel" required value={value.phone} onChange={(e) => set('phone', e.target.value)} error={errorFor('phone')} />
        <SelectInput label="Blood group" value={value.bloodGroup} onChange={(e) => set('bloodGroup', e.target.value as BloodGroup)} options={BLOOD.map((b) => ({ value: b, label: b }))} />
        <SelectInput
          label="Food preference"
          value={value.foodPreference}
          onChange={(e) => set('foodPreference', e.target.value as FoodPreference)}
          options={(Object.keys(FOOD_PREF) as FoodPreference[]).map((f) => ({ value: f, label: FOOD_PREF[f] }))}
        />
        <TextArea label="Address" rows={2} value={value.address} onChange={(e) => set('address', e.target.value)} wrapperClassName="sm:col-span-2" />
        <TextInput label="City" value={value.city} onChange={(e) => set('city', e.target.value)} />
        <TextInput label="State" value={value.state} onChange={(e) => set('state', e.target.value)} />
      </div>

      <div className={section === 'academic' ? 'grid gap-4 sm:grid-cols-2' : 'hidden'}>
        {locked && <p className="rounded-md bg-paper-100 px-3 py-2 text-xs text-ink-600 sm:col-span-2">Academic details are maintained by the hostel office. Contact them for corrections.</p>}
        <SelectInput
          label="Department"
          disabled={locked}
          value={value.deptCode}
          onChange={(e) => {
            const d = DEPARTMENTS.find((x) => x.code === e.target.value)!;
            onChange({ ...value, deptCode: d.code, department: d.name });
          }}
          options={DEPARTMENTS.map((d) => ({ value: d.code, label: `${d.code} — ${d.name}` }))}
          wrapperClassName="sm:col-span-2"
        />
        <TextInput label="Roll number" required disabled={locked} value={value.rollNumber} onChange={(e) => set('rollNumber', e.target.value.toUpperCase())} error={errorFor('rollNumber')} placeholder="26911A1250" />
        <TextInput label="Course" disabled={locked} value={value.course} onChange={(e) => set('course', e.target.value)} />
        <SelectInput label="Year" disabled={locked} value={String(value.year)} onChange={(e) => onChange({ ...value, year: Number(e.target.value), semester: Number(e.target.value) * 2 - 1 })} options={[1, 2, 3, 4].map((y) => ({ value: String(y), label: `Year ${y}` }))} error={errorFor('year')} />
        <SelectInput label="Semester" disabled={locked} value={String(value.semester)} onChange={(e) => set('semester', Number(e.target.value))} options={[1, 2, 3, 4, 5, 6, 7, 8].map((s) => ({ value: String(s), label: `Semester ${s}` }))} />
        <SelectInput label="Section" disabled={locked} value={value.section} onChange={(e) => set('section', e.target.value)} options={['A', 'B', 'C', 'D'].map((s) => ({ value: s, label: s }))} />
        <SelectInput label="Admission year" disabled={locked} value={String(value.admissionYear)} onChange={(e) => set('admissionYear', Number(e.target.value))} options={[0, 1, 2, 3, 4, 5].map((i) => new Date().getFullYear() - i).map((y) => ({ value: String(y), label: String(y) }))} />
      </div>

      <div className={section === 'guardian' ? 'grid gap-4 sm:grid-cols-2' : 'hidden'}>
        <TextInput label="Guardian name" required value={value.guardian.name} onChange={(e) => g('name', e.target.value)} error={errorFor('guardian.name')} />
        <SelectInput label="Relationship" value={value.guardian.relationship} onChange={(e) => g('relationship', e.target.value)} options={['Father', 'Mother', 'Brother', 'Sister', 'Uncle', 'Aunt', 'Guardian'].map((r) => ({ value: r, label: r }))} />
        <TextInput label="Guardian phone" type="tel" required value={value.guardian.phone} onChange={(e) => g('phone', e.target.value)} error={errorFor('guardian.phone')} />
        <TextInput label="Alternate phone" type="tel" value={value.guardian.altPhone} onChange={(e) => g('altPhone', e.target.value)} />
        <TextInput label="Guardian email" type="email" value={value.guardian.email} onChange={(e) => g('email', e.target.value)} wrapperClassName="sm:col-span-2" />
        <TextArea label="Guardian address" rows={2} value={value.guardian.address} onChange={(e) => g('address', e.target.value)} wrapperClassName="sm:col-span-2" />
        <p className="pt-2 text-xs font-semibold uppercase tracking-wider text-ink-400 sm:col-span-2">Emergency contact</p>
        <TextInput label="Name" value={value.emergencyContact.name} onChange={(e) => ec('name', e.target.value)} />
        <TextInput label="Phone" type="tel" value={value.emergencyContact.phone} onChange={(e) => ec('phone', e.target.value)} />
        <TextInput label="Relationship" value={value.emergencyContact.relationship} onChange={(e) => ec('relationship', e.target.value)} />
      </div>
    </form>
  );
}
