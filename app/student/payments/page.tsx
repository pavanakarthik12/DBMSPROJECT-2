'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useCurrentStudent } from '@/components/portal/useCurrent';
import { SectionCard } from '@/components/shared/Bits';
import { TableWrap } from '@/components/ui/Data';
import { PageHeader, Progress, Stat, StatusBadge } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { PAYMENT_STATUS, PAYMENT_TYPE } from '@/lib/labels';
import { outstanding, paidAmount, paymentsFor, paymentStatus, paymentTotals } from '@/lib/services/paymentService';
import { cn, formatDate, formatINR, pct } from '@/lib/utils';

export default function StudentPaymentsPage() {
  const { db, student } = useCurrentStudent();
  const [openId, setOpenId] = useState<string | null>(null);
  if (!student) return null;
  const payments = paymentsFor(db, student.id);
  const totals = paymentTotals(payments);
  const history = payments
    .flatMap((p) => p.transactions.map((t) => ({ ...t, title: p.title })))
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <PageHeader title="Payments" description="Your hostel, mess and other fees for the academic year." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total billed" value={formatINR(totals.billed)} />
        <Stat label="Paid" value={formatINR(totals.collected)} tone="success" hint={`${pct(totals.collected, totals.billed)}% of billed`} />
        <Stat label="Outstanding" value={formatINR(totals.outstanding)} tone={totals.outstanding ? 'warning' : 'success'} />
        <Stat label="Overdue" value={formatINR(totals.overdueAmount)} tone={totals.overdueCount ? 'brand' : 'ink'} hint={totals.overdueCount ? `${totals.overdueCount} fee(s) past due` : 'Nothing overdue'} />
      </div>

      <SectionCard title="Fees" className="mt-6">
        {payments.length === 0 ? (
          <EmptyState art="receipt" title="No fees yet" description="Fees raised by the accounts office will appear here." />
        ) : (
          <ul className="divide-y divide-paper-100">
            {payments.map((p) => {
              const status = paymentStatus(p);
              const paid = paidAmount(p);
              const expanded = openId === p.id;
              return (
                <li key={p.id}>
                  <button type="button" onClick={() => setOpenId(expanded ? null : p.id)} className="flex w-full items-center gap-4 px-5 py-4 text-left hover:bg-paper" aria-expanded={expanded}>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-ink-900">{p.title}</p>
                        <StatusBadge meta={PAYMENT_STATUS[status]} />
                      </div>
                      <p className="mt-0.5 text-xs text-ink-500">
                        {PAYMENT_TYPE[p.type]} · due {formatDate(p.dueDate)}
                      </p>
                      <Progress value={pct(paid, p.amount)} tone={status === 'paid' ? 'success' : status === 'overdue' ? 'brand' : 'ink'} className="mt-2 max-w-xs" label="Paid" />
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold tabular-nums">{formatINR(p.amount)}</p>
                      <p className={cn('text-xs tabular-nums', outstanding(p) ? 'text-brand-700' : 'text-emerald-700')}>{outstanding(p) ? `${formatINR(outstanding(p))} due` : 'Paid'}</p>
                    </div>
                    <ChevronDown className={cn('h-4 w-4 shrink-0 text-ink-400 transition-transform', expanded && 'rotate-180')} aria-hidden />
                  </button>
                  {expanded && (
                    <div className="border-t border-paper-100 bg-paper px-5 py-3">
                      {p.transactions.length ? (
                        <ul className="space-y-1.5 text-sm">
                          {p.transactions.map((t) => (
                            <li key={t.id} className="flex flex-wrap justify-between gap-2">
                              <span className="text-ink-600">
                                {formatDate(t.date)} · {t.method} · <span className="font-mono text-xs">{t.reference}</span>
                              </span>
                              <span className="font-semibold tabular-nums">{formatINR(t.amount)}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-ink-500">No payments recorded yet. Pay at the accounts section (Room 104, Admin block) or through the college fee portal.</p>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </SectionCard>

      <SectionCard title="Payment history" className="mt-6">
        {history.length ? (
          <TableWrap>
            <table className="table-base">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Fee</th>
                  <th>Method</th>
                  <th>Reference</th>
                  <th className="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id}>
                    <td className="whitespace-nowrap">{formatDate(h.date)}</td>
                    <td>{h.title}</td>
                    <td>{h.method}</td>
                    <td className="font-mono text-xs">{h.reference}</td>
                    <td className="text-right font-semibold tabular-nums">{formatINR(h.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        ) : (
          <EmptyState compact art="receipt" title="No payments yet" />
        )}
      </SectionCard>
    </>
  );
}
