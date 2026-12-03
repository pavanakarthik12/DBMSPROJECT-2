'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ModuleGuard } from '@/components/portal/ModuleGuard';
import { SectionCard } from '@/components/shared/Bits';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/Display';
import { TextArea, TextInput } from '@/components/ui/Form';
import { ConfirmDialog } from '@/components/ui/Overlay';
import { useAction } from '@/lib/hooks';
import { COMPLAINT_CATEGORY, FOOD_PREF, LEAVE_TYPE, ROOM_STATUS } from '@/lib/labels';
import { IS_DEMO } from '@/lib/repositories';
import { addSpecialTiming, removeSpecialTiming, resetDemoData, updateGateTimings, updateGeneralSettings, updateLists } from '@/lib/services/settingsService';
import { useDb } from '@/lib/store/store';
import type { ComplaintCategory, FoodPreference, LeaveType, RoomStatus } from '@/lib/types';
import { formatClock, formatDate, formatDateTime } from '@/lib/utils';

export default function SettingsPage() {
  return (
    <ModuleGuard module="settings">
      <SettingsForm />
    </ModuleGuard>
  );
}

function Toggle<T extends string>({ all, selected, labels, onChange }: { all: T[]; selected: T[]; labels: Record<T, string>; onChange: (v: T[]) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {all.map((v) => {
        const on = selected.includes(v);
        return (
          <button
            key={v}
            type="button"
            role="checkbox"
            aria-checked={on}
            onClick={() => onChange(on ? selected.filter((x) => x !== v) : [...selected, v])}
            className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${on ? 'border-ink-800 bg-ink-800 text-white' : 'border-paper-300 bg-white text-ink-500 hover:border-ink-300'}`}
          >
            {labels[v]}
          </button>
        );
      })}
    </div>
  );
}

function SettingsForm() {
  const db = useDb();
  const s = db.settings;
  const act = useAction();
  const [general, setGeneral] = useState({ collegeName: s.collegeName, hostelName: s.hostelName, address: s.address, supportEmail: s.supportEmail, supportPhone: s.supportPhone, emergencyPhone: s.emergencyPhone, academicYear: s.academicYear, semester: s.semester });
  const [gate, setGate] = useState({ weekdayOpen: s.gate.weekdayOpen, weekdayClose: s.gate.weekdayClose, weekendOpen: s.gate.weekendOpen, weekendClose: s.gate.weekendClose, holidayNote: s.gate.holidayNote });
  const [special, setSpecial] = useState({ date: '', label: '', close: '22:30' });
  const [lists, setLists] = useState({ complaintCategories: s.complaintCategories, leaveTypes: s.leaveTypes, foodPreferences: s.foodPreferences });
  const [confirmReset, setConfirmReset] = useState(false);

  // Re-sync if data is reset elsewhere.
  useEffect(() => {
    setGeneral({ collegeName: s.collegeName, hostelName: s.hostelName, address: s.address, supportEmail: s.supportEmail, supportPhone: s.supportPhone, emergencyPhone: s.emergencyPhone, academicYear: s.academicYear, semester: s.semester });
    setGate({ weekdayOpen: s.gate.weekdayOpen, weekdayClose: s.gate.weekdayClose, weekendOpen: s.gate.weekendOpen, weekendClose: s.gate.weekendClose, holidayNote: s.gate.holidayNote });
    setLists({ complaintCategories: s.complaintCategories, leaveTypes: s.leaveTypes, foodPreferences: s.foodPreferences });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db.seededAt]);

  return (
    <>
      <PageHeader title="Settings" description="Institution details, timings and the options students can choose from." />
      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="Institution & contact">
          <form
            className="grid gap-4 p-5 sm:grid-cols-2"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              act.run(() => updateGeneralSettings(general), 'Institution details saved.');
            }}
          >
            <TextInput label="College name" required value={general.collegeName} onChange={(e) => setGeneral({ ...general, collegeName: e.target.value })} error={act.errorFor('collegeName')} wrapperClassName="sm:col-span-2" />
            <TextInput label="Hostel name" required value={general.hostelName} onChange={(e) => setGeneral({ ...general, hostelName: e.target.value })} error={act.errorFor('hostelName')} />
            <TextInput label="Academic year" value={general.academicYear} onChange={(e) => setGeneral({ ...general, academicYear: e.target.value })} />
            <TextInput label="Semester" value={general.semester} onChange={(e) => setGeneral({ ...general, semester: e.target.value })} />
            <TextInput label="Support email" type="email" required value={general.supportEmail} onChange={(e) => setGeneral({ ...general, supportEmail: e.target.value })} error={act.errorFor('supportEmail')} />
            <TextInput label="Support phone" required value={general.supportPhone} onChange={(e) => setGeneral({ ...general, supportPhone: e.target.value })} error={act.errorFor('supportPhone')} />
            <TextInput label="Emergency phone" value={general.emergencyPhone} onChange={(e) => setGeneral({ ...general, emergencyPhone: e.target.value })} />
            <TextArea label="Address" rows={2} value={general.address} onChange={(e) => setGeneral({ ...general, address: e.target.value })} wrapperClassName="sm:col-span-2" />
            <div className="sm:col-span-2">
              <Button type="submit" variant="ink" loading={act.pending}>
                Save details
              </Button>
            </div>
          </form>
        </SectionCard>

        <SectionCard title="Gate timings">
          <form
            className="grid gap-4 p-5 sm:grid-cols-2"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              act.run(() => updateGateTimings(gate), 'Gate timings saved. Students see the new closing time now.');
            }}
          >
            <TextInput label="Weekday opens" type="time" value={gate.weekdayOpen} onChange={(e) => setGate({ ...gate, weekdayOpen: e.target.value })} />
            <TextInput label="Weekday closes" type="time" value={gate.weekdayClose} onChange={(e) => setGate({ ...gate, weekdayClose: e.target.value })} error={act.errorFor('weekdayClose')} />
            <TextInput label="Weekend opens" type="time" value={gate.weekendOpen} onChange={(e) => setGate({ ...gate, weekendOpen: e.target.value })} />
            <TextInput label="Weekend closes" type="time" value={gate.weekendClose} onChange={(e) => setGate({ ...gate, weekendClose: e.target.value })} error={act.errorFor('weekendClose')} />
            <TextArea label="Holiday timings note" rows={2} value={gate.holidayNote} onChange={(e) => setGate({ ...gate, holidayNote: e.target.value })} wrapperClassName="sm:col-span-2" />
            <div className="sm:col-span-2">
              <Button type="submit" variant="ink" loading={act.pending}>
                Save gate timings
              </Button>
            </div>
          </form>
          <div className="border-t border-paper-100 p-5">
            <h3 className="text-sm font-semibold">Special timings</h3>
            <ul className="mt-3 divide-y divide-paper-100 rounded-md border border-paper-200">
              {s.gate.special.length === 0 && <li className="px-3 py-2.5 text-sm text-ink-500">None scheduled.</li>}
              {s.gate.special.map((sp) => (
                <li key={sp.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                  <span>
                    {sp.label} <span className="text-ink-400">· {formatDate(sp.date)} · closes {formatClock(sp.close)}</span>
                  </span>
                  <button type="button" aria-label={`Remove ${sp.label}`} onClick={() => act.run(() => removeSpecialTiming(sp.id), 'Special timing removed.')} className="rounded p-1 text-ink-400 hover:text-brand-700">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
            <form
              className="mt-3 grid gap-3 sm:grid-cols-[1fr_1.4fr_1fr_auto] sm:items-end"
              noValidate
              onSubmit={async (e) => {
                e.preventDefault();
                const r = await act.run(() => addSpecialTiming(special), 'Special timing added.');
                if (r) setSpecial({ date: '', label: '', close: '22:30' });
              }}
            >
              <TextInput label="Date" type="date" value={special.date} onChange={(e) => setSpecial({ ...special, date: e.target.value })} error={act.errorFor('date')} />
              <TextInput label="Occasion" value={special.label} onChange={(e) => setSpecial({ ...special, label: e.target.value })} error={act.errorFor('label')} placeholder="e.g. Ugadi" />
              <TextInput label="Closes" type="time" value={special.close} onChange={(e) => setSpecial({ ...special, close: e.target.value })} />
              <Button type="submit" variant="secondary">
                Add
              </Button>
            </form>
          </div>
        </SectionCard>

        <SectionCard title="Options & categories">
          <div className="space-y-5 p-5">
            <div>
              <p className="label">Complaint categories students can choose</p>
              <Toggle all={Object.keys(COMPLAINT_CATEGORY) as ComplaintCategory[]} selected={lists.complaintCategories} labels={COMPLAINT_CATEGORY} onChange={(v) => setLists({ ...lists, complaintCategories: v })} />
            </div>
            <div>
              <p className="label">Leave types</p>
              <Toggle all={Object.keys(LEAVE_TYPE) as LeaveType[]} selected={lists.leaveTypes} labels={LEAVE_TYPE} onChange={(v) => setLists({ ...lists, leaveTypes: v })} />
            </div>
            <div>
              <p className="label">Food preferences</p>
              <Toggle all={Object.keys(FOOD_PREF) as FoodPreference[]} selected={lists.foodPreferences} labels={FOOD_PREF} onChange={(v) => setLists({ ...lists, foodPreferences: v })} />
            </div>
            <div>
              <p className="label">Room statuses</p>
              <p className="text-sm text-ink-600">
                {(Object.keys(ROOM_STATUS) as RoomStatus[]).map((r) => ROOM_STATUS[r].label).join(' · ')}
              </p>
              <p className="mt-1 text-xs text-ink-400">Available, partial and full are computed automatically; the rest are set per room.</p>
            </div>
            <Button variant="ink" loading={act.pending} onClick={() => act.run(() => updateLists(lists), 'Options saved.')}>
              Save options
            </Button>
          </div>
        </SectionCard>

        <div className="space-y-6">
          <SectionCard title="Meal timings">
            <div className="p-5 text-sm text-ink-600">
              Meal timings are managed with the menu.{' '}
              <Link href="/admin/food" className="font-semibold text-brand-700 hover:text-brand-800">
                Open Food & mess →
              </Link>
            </div>
          </SectionCard>
          {IS_DEMO && (
            <SectionCard title="Demo data">
              <div className="space-y-3 p-5 text-sm text-ink-600">
                <p>
                  This environment runs on demo data stored in your browser (seeded {formatDateTime(db.seededAt)}). Resetting restores every student, room, complaint and setting to the original dataset.
                </p>
                <Button variant="danger" icon={<RotateCcw className="h-4 w-4" />} onClick={() => setConfirmReset(true)}>
                  Reset demo data
                </Button>
              </div>
            </SectionCard>
          )}
        </div>
      </div>
      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset all demo data?"
        message="Every change made in this browser will be lost and the original demo dataset restored. You will stay signed in."
        confirmLabel="Reset data"
        tone="danger"
        onConfirm={() => {
          resetDemoData();
          setConfirmReset(false);
          toast.success('Demo data restored.');
        }}
      />
    </>
  );
}
