'use client';

import { useEffect, useState } from 'react';
import { Paperclip, Plus } from 'lucide-react';
import { TravelArt } from '@/components/art/Scenes';
import { useCurrentStudent } from '@/components/portal/useCurrent';
import { SectionCard } from '@/components/shared/Bits';
import { Button } from '@/components/ui/Button';
import { PageHeader, StatusBadge } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { SelectInput, TextArea, TextInput } from '@/components/ui/Form';
import { ConfirmDialog, Modal } from '@/components/ui/Overlay';
import { useAction, useQueryParam } from '@/lib/hooks';
import { LEAVE_STATUS, LEAVE_TYPE } from '@/lib/labels';
import { applyLeave, cancelLeave, leavesFor, updateLeave, type LeaveInput } from '@/lib/services/leaveService';
import type { LeaveRequest, LeaveType } from '@/lib/types';
import { cn, daysBetween, formatClock, formatDate, formatDateTime, todayKey } from '@/lib/utils';

export default function StudentLeavePage() {
  const { db, student } = useCurrentStudent();
  const newParam = useQueryParam('new');
  const [editing, setEditing] = useState<LeaveRequest | 'new' | null>(null);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<LeaveInput, 'studentId'>>({ type: 'home_visit', startDate: '', endDate: '', departureTime: '17:00', returnTime: '19:00', destination: '', reason: '', emergencyContact: '', documentName: null });
  const save = useAction();
  const cancel = useAction();

  useEffect(() => {
    if (newParam && student) openNew();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newParam, student?.id]);

  if (!student) return null;
  const leaves = leavesFor(db, student.id);
  const t = todayKey();
  const current = leaves.find((l) => l.status === 'approved' && l.startDate <= t && l.endDate >= t);
  const upcoming = leaves.filter((l) => ['pending', 'clarification', 'approved'].includes(l.status) && l.endDate >= t);
  const past = leaves.filter((l) => !upcoming.includes(l));

  function openNew() {
    if (!student) return;
    setForm({
      type: 'home_visit',
      startDate: todayKey(),
      endDate: todayKey(),
      departureTime: '17:00',
      returnTime: '19:00',
      destination: `${student.city}, ${student.state}`,
      reason: '',
      emergencyContact: `${student.guardian.name} (${student.guardian.relationship}) · ${student.guardian.phone}`,
      documentName: null,
    });
    setEditing('new');
  }

  function openEdit(l: LeaveRequest) {
    const { type, startDate, endDate, departureTime, returnTime, destination, reason, emergencyContact, documentName } = l;
    setForm({ type, startDate, endDate, departureTime, returnTime, destination, reason, emergencyContact, documentName });
    setEditing(l);
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const input = { ...form, studentId: student.id };
    const res =
      editing === 'new'
        ? await save.run(() => applyLeave(input), (l) => `Leave request ${l.code} sent to the warden.`)
        : editing
          ? await save.run(() => updateLeave(editing.id, input), 'Leave request updated and sent back for review.')
          : undefined;
    if (res) setEditing(null);
  };

  const Row = ({ l }: { l: LeaveRequest }) => (
    <li className="px-5 py-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-ink-900">
            {LEAVE_TYPE[l.type]} · {l.destination}
          </p>
          <p className="mt-0.5 text-xs text-ink-500">
            {l.code} · {formatDate(l.startDate)} {formatClock(l.departureTime)} → {formatDate(l.endDate)} {formatClock(l.returnTime)} · {daysBetween(l.startDate, l.endDate) + 1} day(s)
          </p>
        </div>
        <StatusBadge meta={LEAVE_STATUS[l.status]} />
      </div>
      <p className="mt-2 text-sm text-ink-600">{l.reason}</p>
      {l.reviewNote && (
        <p className={cn('mt-2 rounded-md px-3 py-2 text-xs', l.status === 'rejected' ? 'bg-brand-50 text-brand-800' : l.status === 'clarification' ? 'bg-ink-50 text-ink-700' : 'bg-emerald-50 text-emerald-800')}>
          <span className="font-semibold">{l.reviewedBy}:</span> {l.reviewNote}
          {l.reviewedAt && <span className="opacity-70"> · {formatDateTime(l.reviewedAt)}</span>}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {['pending', 'clarification'].includes(l.status) && (
          <Button size="sm" variant={l.status === 'clarification' ? 'primary' : 'secondary'} onClick={() => openEdit(l)}>
            {l.status === 'clarification' ? 'Add clarification' : 'Edit'}
          </Button>
        )}
        {(['pending', 'clarification'].includes(l.status) || (l.status === 'approved' && l.startDate > t)) && (
          <Button size="sm" variant="ghost" onClick={() => setCancelId(l.id)}>
            Cancel request
          </Button>
        )}
      </div>
    </li>
  );

  return (
    <>
      <PageHeader
        title="Leave"
        description="Apply for home visits and outings. The warden reviews every request."
        actions={
          <Button icon={<Plus className="h-4 w-4" />} onClick={openNew}>
            Apply for leave
          </Button>
        }
      />
      {current && (
        <div className="mb-6 rounded-lg border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-900">
          You are on approved leave until <span className="font-semibold">{formatDate(current.endDate)}</span>, returning by {formatClock(current.returnTime)}.
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <SectionCard title="Active & upcoming">
            {upcoming.length ? (
              <ul className="divide-y divide-paper-100">
                {upcoming.map((l) => (
                  <Row key={l.id} l={l} />
                ))}
              </ul>
            ) : (
              <EmptyState compact art="calendar" title="No upcoming leave" description="Planning a trip home? Apply at least a day in advance." action={<Button size="sm" variant="secondary" onClick={openNew}>Apply for leave</Button>} />
            )}
          </SectionCard>
          <SectionCard title="History">
            {past.length ? (
              <ul className="divide-y divide-paper-100">
                {past.map((l) => (
                  <Row key={l.id} l={l} />
                ))}
              </ul>
            ) : (
              <EmptyState compact title="No past leave" />
            )}
          </SectionCard>
        </div>
        <aside className="card self-start p-5">
          <TravelArt className="mx-auto max-w-[220px]" />
          <h2 className="mt-4 text-sm font-semibold">Before you leave</h2>
          <ul className="mt-2 space-y-2 text-sm text-ink-600">
            <li>• Apply before the gate closes on the day you travel.</li>
            <li>• Sign the movement register at the gate when leaving and returning.</li>
            <li>• Medical leave needs a certificate — attach it to the request.</li>
            <li>• Your guardian is listed as the emergency contact by default.</li>
          </ul>
        </aside>
      </div>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Apply for leave' : editing?.status === 'clarification' ? `Clarify ${editing.code}` : 'Edit leave request'}
        description={editing && editing !== 'new' && editing.reviewNote ? `Warden: “${editing.reviewNote}”` : undefined}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" form="leave-form" loading={save.pending}>
              {editing === 'new' ? 'Submit request' : 'Send for review'}
            </Button>
          </>
        }
      >
        <form id="leave-form" onSubmit={submit} className="space-y-4" noValidate>
          <SelectInput
            label="Leave type"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as LeaveType })}
            options={db.settings.leaveTypes.map((lt) => ({ value: lt, label: LEAVE_TYPE[lt] }))}
            error={save.errorFor('type')}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <TextInput label="Start date" type="date" min={editing === 'new' ? todayKey() : undefined} required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value, endDate: form.endDate < e.target.value ? e.target.value : form.endDate })} error={save.errorFor('startDate')} />
            <TextInput label="End date" type="date" min={form.startDate} required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} error={save.errorFor('endDate')} />
            <TextInput label="Departure time" type="time" value={form.departureTime} onChange={(e) => setForm({ ...form, departureTime: e.target.value })} />
            <TextInput label="Expected return time" type="time" value={form.returnTime} onChange={(e) => setForm({ ...form, returnTime: e.target.value })} error={save.errorFor('returnTime')} />
          </div>
          <TextInput label="Destination" required value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} error={save.errorFor('destination')} />
          <TextArea label="Reason" required rows={3} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} error={save.errorFor('reason')} placeholder="e.g. Going home for my sister's engagement" />
          <TextInput label="Emergency contact during leave" required value={form.emergencyContact} onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })} error={save.errorFor('emergencyContact')} />
          <div>
            <span className="label">Supporting document (optional)</span>
            <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-paper-300 bg-paper px-3 py-2.5 text-sm text-ink-600 hover:border-ink-300">
              <Paperclip className="h-4 w-4" aria-hidden />
              <span className="truncate">{form.documentName || 'Attach a letter or certificate (PDF/JPG)'}</span>
              <input type="file" accept=".pdf,image/*" className="sr-only" onChange={(e) => setForm({ ...form, documentName: e.target.files?.[0]?.name ?? null })} />
            </label>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!cancelId}
        onClose={() => setCancelId(null)}
        title="Cancel this leave request?"
        message="The warden will be notified. You can apply again later."
        confirmLabel="Cancel request"
        tone="danger"
        loading={cancel.pending}
        onConfirm={async () => {
          const r = await cancel.run(() => cancelLeave(cancelId!), 'Leave request cancelled.');
          if (r) setCancelId(null);
        }}
      />
    </>
  );
}
