'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { BellRing, Plus, Trash2 } from 'lucide-react';
import { CreateFeeDialog, RecordPaymentDialog } from '@/components/admin/PaymentDialogs';
import { ModuleGuard } from '@/components/portal/ModuleGuard';
import { Button } from '@/components/ui/Button';
import { Pagination, TableWrap, Toolbar, usePagination } from '@/components/ui/Data';
import { PageHeader, Stat, StatusBadge } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterSelect, SearchInput } from '@/components/ui/Form';
import { ConfirmDialog } from '@/components/ui/Overlay';
import { useAction, useQueryParam } from '@/lib/hooks';
import { PAYMENT_STATUS, PAYMENT_TYPE } from '@/lib/labels';
import { deleteFee, outstanding, paidAmount, paymentStatus, paymentTotals, sendReminder } from '@/lib/services/paymentService';
import { useDb } from '@/lib/store/store';
import type { PaymentStatus, PaymentType } from '@/lib/types';
import { formatDate, formatINR, includesQuery, pct } from '@/lib/utils';

export default function AdminPaymentsPage() {
  return (
    <ModuleGuard module="payments">
      <Payments />
    </ModuleGuard>
  );
}

function Payments() {
  const db = useDb();
  const statusParam = useQueryParam('status');
  const qParam = useQueryParam('q');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [type, setType] = useState('all');
  const [term, setTerm] = useState('all');
  const [payId, setPayId] = useState<string | null>(null);
  const [feeOpen, setFeeOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const act = useAction();

  useEffect(() => {
    if (statusParam) setStatus(statusParam);
  }, [statusParam]);
  useEffect(() => {
    if (qParam) setQ(qParam);
  }, [qParam]);

  const studentById = useMemo(() => new Map(db.students.map((s) => [s.id, s])), [db]);
  const rows = useMemo(
    () =>
      db.payments
        .map((p) => ({ p, s: studentById.get(p.studentId), st: paymentStatus(p) }))
        .filter(({ p, s, st }) => (status === 'all' || (status === 'unpaid' ? st !== 'paid' : st === status)) && (type === 'all' || p.type === type) && (term === 'all' || p.title.includes(term)) && includesQuery([s?.name, s?.code, s?.rollNumber, p.title, ...p.transactions.map((t) => t.reference)], q))
        .sort((a, b) => a.p.dueDate.localeCompare(b.p.dueDate)),
    [db, studentById, status, type, term, q],
  );
  const totals = paymentTotals(rows.map((r) => r.p));
  const all = paymentTotals(db.payments);
  const pg = usePagination(rows, 20, `${q}|${status}|${type}|${term}`);

  return (
    <>
      <PageHeader
        title="Payments"
        description="Hostel, mess and other fees with collection status."
        actions={
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => setFeeOpen(true)}>
            Raise fee
          </Button>
        }
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Billed" value={formatINR(all.billed)} hint={`${db.payments.length} fee records`} />
        <Stat label="Collected" value={formatINR(all.collected)} tone="success" hint={`${pct(all.collected, all.billed)}% collection`} />
        <Stat label="Outstanding" value={formatINR(all.outstanding)} tone="warning" hint={`${all.pendingCount} unpaid records`} />
        <Stat label="Overdue" value={formatINR(all.overdueAmount)} tone="brand" hint={`${all.overdueCount} records past due`} />
      </div>
      <section className="card mt-6">
        <Toolbar>
          <SearchInput value={q} onChange={setQ} placeholder="Student, ID, fee, reference…" className="sm:w-72" />
          <FilterSelect label="Status" value={status} onChange={setStatus} options={[{ value: 'all', label: 'Any status' }, { value: 'unpaid', label: 'Not fully paid' }, ...(Object.keys(PAYMENT_STATUS) as PaymentStatus[]).map((s) => ({ value: s, label: PAYMENT_STATUS[s].label }))]} />
          <FilterSelect label="Type" value={type} onChange={setType} options={[{ value: 'all', label: 'All types' }, ...(Object.keys(PAYMENT_TYPE) as PaymentType[]).map((t) => ({ value: t, label: PAYMENT_TYPE[t] }))]} />
          <FilterSelect label="Term" value={term} onChange={setTerm} options={[{ value: 'all', label: 'All terms' }, { value: 'Term 1', label: 'Term 1' }, { value: 'Term 2', label: 'Term 2' }]} />
          <span className="text-xs text-ink-500 sm:ml-auto">
            Showing {formatINR(totals.outstanding)} outstanding of {formatINR(totals.billed)}
          </span>
        </Toolbar>
        {rows.length === 0 ? (
          <EmptyState art="receipt" title="No fee records match" />
        ) : (
          <>
            <TableWrap>
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Fee</th>
                    <th>Due</th>
                    <th className="text-right">Amount</th>
                    <th className="text-right">Paid</th>
                    <th className="text-right">Outstanding</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pg.slice.map(({ p, s, st }) => (
                    <tr key={p.id}>
                      <td>
                        {s ? (
                          <Link href={`/admin/students/${s.id}`} className="font-medium hover:text-brand-700">
                            {s.name}
                          </Link>
                        ) : (
                          '—'
                        )}
                        <span className="block text-xs text-ink-400">{s?.code}</span>
                      </td>
                      <td className="max-w-[220px]">
                        <span className="block truncate">{p.title}</span>
                        <span className="text-xs text-ink-400">{PAYMENT_TYPE[p.type]}</span>
                      </td>
                      <td className="whitespace-nowrap">{formatDate(p.dueDate)}</td>
                      <td className="text-right tabular-nums">{formatINR(p.amount)}</td>
                      <td className="text-right tabular-nums">{formatINR(paidAmount(p))}</td>
                      <td className="text-right font-semibold tabular-nums">{formatINR(outstanding(p))}</td>
                      <td>
                        <StatusBadge meta={PAYMENT_STATUS[st]} />
                      </td>
                      <td className="whitespace-nowrap text-right">
                        {outstanding(p) > 0 && (
                          <>
                            <Button size="sm" variant="secondary" onClick={() => setPayId(p.id)}>
                              Record
                            </Button>{' '}
                            <button type="button" aria-label="Send reminder" title="Send reminder" onClick={() => act.run(() => sendReminder(p.id), `Reminder sent to ${s?.name}.`)} className="rounded p-1.5 text-ink-400 hover:bg-paper-100 hover:text-ink-800">
                              <BellRing className="h-4 w-4" />
                            </button>
                          </>
                        )}
                        {p.transactions.length === 0 && (
                          <button type="button" aria-label="Delete fee" title="Delete fee" onClick={() => setDeleteId(p.id)} className="rounded p-1.5 text-ink-400 hover:bg-paper-100 hover:text-brand-700">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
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
      <RecordPaymentDialog paymentId={payId} onClose={() => setPayId(null)} />
      <CreateFeeDialog open={feeOpen} onClose={() => setFeeOpen(false)} />
      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete this fee?"
        message="The fee will be removed from the student's statement. Only fees with no payments can be deleted."
        confirmLabel="Delete fee"
        tone="danger"
        loading={act.pending}
        onConfirm={async () => {
          await act.run(() => deleteFee(deleteId!), 'Fee deleted.');
          setDeleteId(null);
        }}
      />
    </>
  );
}
