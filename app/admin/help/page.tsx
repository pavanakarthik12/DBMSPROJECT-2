'use client';

import { HelpArt } from '@/components/art/Scenes';
import { ADMIN_GUIDE, GuideList, STUDENT_GUIDE } from '@/components/shared/Guides';
import { Tabs } from '@/components/ui/Data';
import { PageHeader } from '@/components/ui/Display';
import { MODULE_ACCESS, type AdminModule } from '@/lib/auth/permissions';
import { ROLE_LABEL } from '@/lib/labels';
import type { Role } from '@/lib/types';
import { useState } from 'react';

const STAFF_ROLES: Role[] = ['super_admin', 'admin', 'warden', 'assistant_warden', 'mess_manager', 'maintenance_manager', 'accountant'];

export default function AdminHelpPage() {
  const [tab, setTab] = useState<'admin' | 'student' | 'roles'>('admin');
  const modules = Object.keys(MODULE_ACCESS) as AdminModule[];
  return (
    <>
      <PageHeader title="Help & guides" description="How to run the hostel with VJIT Hostel." />
      <div className="card mb-6 grid items-center gap-6 p-5 sm:grid-cols-[1fr_180px]">
        <div>
          <h2 className="text-base font-semibold">Tip: search anything</h2>
          <p className="mt-1 text-sm text-ink-600">
            Press <kbd className="rounded border border-paper-300 bg-paper px-1.5 text-xs font-semibold">Ctrl K</kbd> anywhere in the admin portal to search students, rooms, complaints, leave and payments.
          </p>
        </div>
        <HelpArt className="hidden sm:block" />
      </div>
      <div className="mb-5">
        <Tabs value={tab} onChange={setTab} tabs={[{ value: 'admin', label: 'Admin guide' }, { value: 'student', label: 'Student guide' }, { value: 'roles', label: 'Roles & access' }]} />
      </div>
      {tab === 'admin' && <GuideList guide={ADMIN_GUIDE} />}
      {tab === 'student' && <GuideList guide={STUDENT_GUIDE} linkable={false} />}
      {tab === 'roles' && (
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Module</th>
                {STAFF_ROLES.map((r) => (
                  <th key={r} className="text-center">
                    {ROLE_LABEL[r]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {modules.map((m) => (
                <tr key={m}>
                  <td className="font-medium capitalize">{m}</td>
                  {STAFF_ROLES.map((r) => (
                    <td key={r} className="text-center">
                      {MODULE_ACCESS[m].includes(r) ? <span className="font-bold text-emerald-700" aria-label="Yes">✓</span> : <span className="text-ink-200" aria-label="No">—</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
