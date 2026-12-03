'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Download, Plus } from 'lucide-react';
import { ModuleGuard } from '@/components/portal/ModuleGuard';
import { emptyStudentInput, StudentForm } from '@/components/shared/StudentForm';
import { Button } from '@/components/ui/Button';
import { Pagination, TableWrap, Toolbar, usePagination } from '@/components/ui/Data';
import { Avatar, Badge, PageHeader } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterSelect, SearchInput } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Overlay';
import { DEPARTMENTS } from '@/lib/data/people';
import { useAction, useQueryParam } from '@/lib/hooks';
import { activeAllocations } from '@/lib/services/roomService';
import { createStudent, type StudentInput } from '@/lib/services/studentService';
import { useDb } from '@/lib/store/store';
import { includesQuery } from '@/lib/utils';

export default function AdminStudentsPage() {
  return (
    <ModuleGuard module="students">
      <StudentsList />
    </ModuleGuard>
  );
}

function StudentsList() {
  const db = useDb();
  const newParam = useQueryParam('new');
  const [q, setQ] = useState('');
  const [dept, setDept] = useState('all');
  const [year, setYear] = useState('all');
  const [hostel, setHostel] = useState('all');
  const [room, setRoom] = useState('all');
  const [status, setStatus] = useState('active');
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<StudentInput>(emptyStudentInput());
  const save = useAction();

  useEffect(() => {
    if (newParam) setCreating(true);
  }, [newParam]);

  const index = useMemo(() => activeAllocations(db), [db]);
  const rows = useMemo(() => {
    return db.students
      .map((s) => {
        const alloc = index.byStudent.get(s.id);
        const r = alloc ? db.rooms.find((x) => x.id === alloc.roomId) : undefined;
        const bed = alloc ? db.beds.find((b) => b.id === alloc.bedId) : undefined;
        return { s, room: r, bed };
      })
      .filter(({ s, room: r }) => {
        if (status !== 'all' && s.status !== status) return false;
        if (dept !== 'all' && s.deptCode !== dept) return false;
        if (year !== 'all' && String(s.year) !== year) return false;
        if (hostel !== 'all' && r?.hostelId !== hostel) return false;
        if (room === 'allocated' && !r) return false;
        if (room === 'unallocated' && r) return false;
        return includesQuery([s.name, s.code, s.rollNumber, s.email, s.phone, s.department, s.deptCode, r?.number], q);
      });
  }, [db, index, q, dept, year, hostel, room, status]);

  const pg = usePagination(rows, 15, `${q}|${dept}|${year}|${hostel}|${room}|${status}`);

  const exportCsv = () => {
    const header = ['Student ID', 'Name', 'Roll number', 'Department', 'Year', 'Phone', 'Email', 'Room', 'Bed', 'Status'];
    // Spreadsheets treat cells starting with = + - @ as formulas (e.g. "+91 …" phone numbers), so those are forced to text.
    const cell = (v: unknown) => {
      const text = String(v);
      const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const lines = rows.map(({ s, room: r, bed }) => [s.code, s.name, s.rollNumber, s.deptCode, s.year, s.phone, s.email, r?.number ?? '', bed?.label ?? '', s.status].map(cell).join(','));
    // BOM so Excel opens the file as UTF-8
    const blob = new Blob(['﻿' + [header.map(cell).join(','), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `vjit-hostel-students-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const s = await save.run(() => createStudent(form), (s) => `Student ${s.name} added as ${s.code}.`);
    if (s) {
      setCreating(false);
      setForm(emptyStudentInput());
    }
  };

  return (
    <>
      <PageHeader
        title="Students"
        description={`${db.students.filter((s) => s.status === 'active').length} active residents and applicants.`}
        actions={
          <>
            <Button variant="secondary" icon={<Download className="h-4 w-4" />} onClick={exportCsv}>
              Export CSV
            </Button>
            <Button icon={<Plus className="h-4 w-4" />} onClick={() => setCreating(true)}>
              Add student
            </Button>
          </>
        }
      />
      <section className="card">
        <Toolbar>
          <SearchInput value={q} onChange={setQ} placeholder="Search name, ID, roll no., phone, room…" className="sm:w-72" />
          <FilterSelect label="Department" value={dept} onChange={setDept} options={[{ value: 'all', label: 'All departments' }, ...DEPARTMENTS.map((d) => ({ value: d.code, label: d.code }))]} />
          <FilterSelect label="Year" value={year} onChange={setYear} options={[{ value: 'all', label: 'All years' }, ...[1, 2, 3, 4].map((y) => ({ value: String(y), label: `Year ${y}` }))]} />
          <FilterSelect label="Hostel" value={hostel} onChange={setHostel} options={[{ value: 'all', label: 'All hostels' }, ...db.hostels.map((h) => ({ value: h.id, label: h.name }))]} />
          <FilterSelect label="Room" value={room} onChange={setRoom} options={[{ value: 'all', label: 'Any room status' }, { value: 'allocated', label: 'Allocated' }, { value: 'unallocated', label: 'Awaiting room' }]} />
          <FilterSelect label="Status" value={status} onChange={setStatus} options={[{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }, { value: 'all', label: 'All' }]} />
        </Toolbar>
        {rows.length === 0 ? (
          <EmptyState art="search" title="No students match" description="Try a different search or clear the filters." action={<Button variant="secondary" onClick={() => { setQ(''); setDept('all'); setYear('all'); setHostel('all'); setRoom('all'); setStatus('all'); }}>Clear filters</Button>} />
        ) : (
          <>
            <TableWrap>
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Roll no.</th>
                    <th>Department</th>
                    <th>Phone</th>
                    <th>Room</th>
                    <th>Status</th>
                    <th className="text-right">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {pg.slice.map(({ s, room: r, bed }) => (
                    <tr key={s.id}>
                      <td>
                        <Link href={`/admin/students/${s.id}`} className="flex items-center gap-3">
                          <Avatar name={s.name} size="sm" tone={s.gender === 'female' ? 'brand' : 'ink'} />
                          <span className="min-w-0">
                            <span className="block font-medium text-ink-900 hover:text-brand-700">{s.name}</span>
                            <span className="block text-xs text-ink-400">{s.code}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="font-mono text-xs">{s.rollNumber}</td>
                      <td className="whitespace-nowrap">
                        {s.deptCode} · Y{s.year}
                      </td>
                      <td className="whitespace-nowrap tabular-nums">{s.phone}</td>
                      <td className="whitespace-nowrap">{r ? `${r.number} · B${bed?.label}` : <Badge tone="warning">Awaiting</Badge>}</td>
                      <td>
                        <Badge tone={s.status === 'active' ? 'success' : 'neutral'} dot>
                          {s.status}
                        </Badge>
                      </td>
                      <td className="text-right">
                        <Link href={`/admin/students/${s.id}`} className="text-xs font-semibold text-brand-700 hover:text-brand-800">
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
            <Pagination {...pg} />
          </>
        )}
      </section>

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="Add student"
        description="A student ID and a demo login (password demo123) are created automatically."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreating(false)}>
              Cancel
            </Button>
            <Button type="submit" form="new-student" loading={save.pending}>
              Add student
            </Button>
          </>
        }
      >
        <StudentForm id="new-student" mode="admin" value={form} onChange={setForm} errorFor={save.errorFor} onSubmit={submit} />
      </Modal>
    </>
  );
}
