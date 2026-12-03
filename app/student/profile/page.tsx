'use client';

import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { useCurrentStudent } from '@/components/portal/useCurrent';
import { SectionCard } from '@/components/shared/Bits';
import { DocumentsPanel } from '@/components/shared/DocumentsPanel';
import { StudentForm, studentToInput } from '@/components/shared/StudentForm';
import { Button } from '@/components/ui/Button';
import { Avatar, Badge, KeyValue, PageHeader, Progress } from '@/components/ui/Display';
import { Modal } from '@/components/ui/Overlay';
import { useAction } from '@/lib/hooks';
import { FOOD_PREF } from '@/lib/labels';
import { studentRoom, updateStudent, type StudentInput } from '@/lib/services/studentService';
import { formatDate, pct } from '@/lib/utils';

export default function StudentProfilePage() {
  const { db, student } = useCurrentStudent();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<StudentInput | null>(null);
  const save = useAction();
  if (!student) return null;
  const room = studentRoom(db, student.id);

  const checks = [student.phone, student.address, student.guardian.name, student.guardian.phone, student.guardian.email, student.emergencyContact.phone, student.bloodGroup, db.documents.some((d) => d.studentId === student.id && d.type === 'id_proof')];
  const completion = pct(checks.filter(Boolean).length, checks.length);

  const open = () => {
    setForm(studentToInput(student));
    setEditing(true);
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const r = await save.run(() => updateStudent(student.id, form, { self: true }), 'Profile updated.');
    if (r) setEditing(false);
  };

  return (
    <>
      <PageHeader
        title="My profile"
        actions={
          <Button variant="secondary" icon={<Pencil className="h-4 w-4" />} onClick={open}>
            Edit profile
          </Button>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside className="space-y-6">
          <section className="card p-5 text-center">
            <div className="flex justify-center">
              <Avatar name={student.name} size="xl" tone="brand" />
            </div>
            <h2 className="mt-3 text-lg font-bold">{student.name}</h2>
            <p className="text-sm text-ink-500">{student.code}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <Badge tone="ink">{student.deptCode}</Badge>
              <Badge>Year {student.year}</Badge>
              <Badge tone={student.status === 'active' ? 'success' : 'neutral'} dot>
                {student.status}
              </Badge>
            </div>
            <div className="mt-5 text-left">
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-medium text-ink-600">Profile completeness</span>
                <span className="font-semibold tabular-nums">{completion}%</span>
              </div>
              <Progress value={completion} tone={completion === 100 ? 'success' : 'brand'} label="Profile completeness" />
            </div>
          </section>
          <SectionCard title="Hostel">
            <div className="p-5">
              <KeyValue
                columns={1}
                items={[
                  { label: 'Hostel', value: room?.hostel?.name ?? 'Not allocated' },
                  { label: 'Room · Bed', value: room ? `${room.room.number} · Bed ${room.bed.label}` : '—' },
                  { label: 'Block · Floor', value: room ? `${room.block?.name} · ${room.floor?.label}` : '—' },
                  { label: 'Allocated on', value: room ? formatDate(room.allocation.startDate) : '—' },
                  { label: 'Food preference', value: FOOD_PREF[student.foodPreference] },
                ]}
              />
            </div>
          </SectionCard>
        </aside>
        <div className="space-y-6">
          <SectionCard title="Personal">
            <div className="p-5">
              <KeyValue
                columns={3}
                items={[
                  { label: 'Full name', value: student.name },
                  { label: 'Student ID', value: student.code },
                  { label: 'Date of birth', value: formatDate(student.dob) },
                  { label: 'Gender', value: student.gender === 'male' ? 'Male' : 'Female' },
                  { label: 'Blood group', value: student.bloodGroup },
                  { label: 'Phone', value: student.phone },
                  { label: 'Email', value: student.email },
                  { label: 'Address', value: student.address },
                ]}
              />
            </div>
          </SectionCard>
          <SectionCard title="Academic">
            <div className="p-5">
              <KeyValue
                columns={3}
                items={[
                  { label: 'College', value: student.college },
                  { label: 'Department', value: student.department },
                  { label: 'Course', value: student.course },
                  { label: 'Year · Semester', value: `Year ${student.year} · Semester ${student.semester}` },
                  { label: 'Section', value: student.section },
                  { label: 'Roll number', value: student.rollNumber },
                  { label: 'Admission year', value: student.admissionYear },
                ]}
              />
            </div>
          </SectionCard>
          <SectionCard title="Parent / guardian">
            <div className="p-5">
              <KeyValue
                columns={3}
                items={[
                  { label: 'Name', value: student.guardian.name },
                  { label: 'Relationship', value: student.guardian.relationship },
                  { label: 'Phone', value: student.guardian.phone },
                  { label: 'Alternate phone', value: student.guardian.altPhone },
                  { label: 'Email', value: student.guardian.email },
                  { label: 'Emergency contact', value: `${student.emergencyContact.name} (${student.emergencyContact.relationship}) · ${student.emergencyContact.phone}` },
                  { label: 'Address', value: student.guardian.address },
                ]}
              />
            </div>
          </SectionCard>
          <SectionCard title="Documents">
            <DocumentsPanel studentId={student.id} />
          </SectionCard>
        </div>
      </div>

      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title="Edit profile"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button type="submit" form="profile-form" loading={save.pending}>
              Save changes
            </Button>
          </>
        }
      >
        {form && <StudentForm id="profile-form" mode="self" value={form} onChange={setForm} errorFor={save.errorFor} onSubmit={submit} />}
      </Modal>
    </>
  );
}
