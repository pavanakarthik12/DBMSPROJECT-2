'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { SelectInput, TextInput } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Overlay';
import { useAction } from '@/lib/hooks';
import { PAYMENT_TYPE } from '@/lib/labels';
import { createFee, outstanding, recordPayment } from '@/lib/services/paymentService';
import { useDb } from '@/lib/store/store';
import type { PaymentTransaction, PaymentType } from '@/lib/types';
import { addDays, formatINR, toDateKey, todayKey } from '@/lib/utils';

export function RecordPaymentDialog({ paymentId, onClose }: { paymentId: string | null; onClose: () => void }) {
  const db = useDb();
  const action = useAction();
  const payment = db.payments.find((p) => p.id === paymentId);
  const student = db.students.find((s) => s.id === payment?.studentId);
  const [form, setForm] = useState({ amount: '', method: 'UPI' as PaymentTransaction['method'], reference: '', date: todayKey() });

  useEffect(() => {
    if (payment) setForm({ amount: String(outstanding(payment)), method: 'UPI', reference: '', date: todayKey() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paymentId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payment) return;
    const r = await action.run(() => recordPayment(payment.id, { ...form, amount: Number(form.amount) }), `Payment of ${formatINR(Number(form.amount))} recorded.`);
    if (r) onClose();
  };

  return (
    <Modal
      open={!!payment}
      onClose={onClose}
      title="Record payment"
      description={payment && `${student?.name} · ${payment.title} · ${formatINR(outstanding(payment))} outstanding`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="pay-form" loading={action.pending}>
            Record payment
          </Button>
        </>
      }
    >
      <form id="pay-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
        <TextInput label="Amount (₹)" type="number" min={1} inputMode="numeric" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} error={action.errorFor('amount')} />
        <SelectInput label="Method" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value as PaymentTransaction['method'] })} options={['UPI', 'Net Banking', 'Card', 'Cash', 'DD'].map((m) => ({ value: m, label: m }))} />
        <TextInput label="Reference / receipt no." required value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} error={action.errorFor('reference')} placeholder="e.g. UTR or receipt number" />
        <TextInput label="Payment date" type="date" max={todayKey()} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} error={action.errorFor('date')} />
      </form>
    </Modal>
  );
}

export function CreateFeeDialog({ open, onClose, studentId }: { open: boolean; onClose: () => void; studentId?: string }) {
  const db = useDb();
  const action = useAction();
  const [form, setForm] = useState({ target: studentId ?? 'all_allocated', type: 'other' as PaymentType, title: '', amount: '', dueDate: toDateKey(addDays(new Date(), 14)) });

  useEffect(() => {
    if (open) setForm({ target: studentId ?? 'all_allocated', type: 'other', title: '', amount: '', dueDate: toDateKey(addDays(new Date(), 14)) });
  }, [open, studentId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = await action.run(
      () => createFee({ studentId: form.target, type: form.type, title: form.title, amount: Number(form.amount), dueDate: form.dueDate }),
      (n) => `Fee raised for ${n} student${n === 1 ? '' : 's'}.`,
    );
    if (n) onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Raise a fee"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="fee-form" loading={action.pending}>
            Raise fee
          </Button>
        </>
      }
    >
      <form id="fee-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
        {!studentId && (
          <SelectInput
            label="Bill to"
            value={form.target}
            onChange={(e) => setForm({ ...form, target: e.target.value })}
            wrapperClassName="sm:col-span-2"
            options={[
              { value: 'all_allocated', label: 'Every student with a room' },
              ...db.students.filter((s) => s.status === 'active').map((s) => ({ value: s.id, label: `${s.name} · ${s.code}` })),
            ]}
          />
        )}
        <SelectInput label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as PaymentType })} options={(Object.keys(PAYMENT_TYPE) as PaymentType[]).map((t) => ({ value: t, label: PAYMENT_TYPE[t] }))} />
        <TextInput label="Amount (₹)" type="number" min={1} required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} error={action.errorFor('amount')} />
        <TextInput label="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} error={action.errorFor('title')} placeholder="e.g. Laundry service — Semester" wrapperClassName="sm:col-span-2" />
        <TextInput label="Due date" type="date" required value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} error={action.errorFor('dueDate')} />
      </form>
    </Modal>
  );
}
