import { formatDate, formatINR, sum, todayKey, uid } from '../utils';
import { commit } from '../store/store';
import type { Database, Payment, PaymentStatus, PaymentTransaction, PaymentType } from '../types';
import { currentActor, findOrThrow, logActivity, notifyStudent, required, ServiceError } from './core';
import { activeAllocations } from './roomService';

export function paidAmount(p: Payment) {
  return sum(p.transactions.map((t) => t.amount));
}

export function outstanding(p: Payment) {
  return Math.max(0, p.amount - paidAmount(p));
}

export function paymentStatus(p: Payment, today = todayKey()): PaymentStatus {
  const paid = paidAmount(p);
  if (paid >= p.amount) return 'paid';
  if (p.dueDate < today) return 'overdue';
  if (paid > 0) return 'partial';
  return 'pending';
}

export function paymentTotals(payments: Payment[]) {
  const today = todayKey();
  const billed = sum(payments.map((p) => p.amount));
  const collected = sum(payments.map(paidAmount));
  const overdue = payments.filter((p) => paymentStatus(p, today) === 'overdue');
  const pending = payments.filter((p) => ['pending', 'partial', 'overdue'].includes(paymentStatus(p, today)));
  return {
    billed,
    collected,
    outstanding: billed - collected,
    overdueCount: overdue.length,
    overdueAmount: sum(overdue.map(outstanding)),
    pendingCount: pending.length,
  };
}

export function paymentsFor(db: Database, studentId: string) {
  return db.payments.filter((p) => p.studentId === studentId).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function recordPayment(paymentId: string, input: { amount: number; method: PaymentTransaction['method']; reference: string; date?: string }) {
  return commit((db) => {
    const p = findOrThrow(db.payments, paymentId, 'Fee record');
    const due = outstanding(p);
    if (due <= 0) throw new ServiceError('This fee is already fully paid.');
    if (!Number.isFinite(input.amount) || input.amount <= 0) throw new ServiceError('Enter an amount greater than zero.', 'amount');
    if (input.amount > due) throw new ServiceError(`Amount exceeds the outstanding ${formatINR(due)}.`, 'amount');
    if (!Number.isInteger(input.amount)) throw new ServiceError('Enter the amount in whole rupees.', 'amount');
    const reference = required(input.reference, 'Reference number', 'reference');
    const usedBy = db.payments.find((x) => x.transactions.some((t) => t.reference.toLowerCase() === reference.toLowerCase()));
    if (usedBy && input.method !== 'Cash') throw new ServiceError(`Reference ${reference} is already recorded against ${usedBy.title}.`, 'reference');
    const date = input.date || todayKey();
    if (date > todayKey()) throw new ServiceError('Payment date cannot be in the future.', 'date');
    const actor = currentActor();
    p.transactions.push({ id: uid('txn'), amount: input.amount, date, method: input.method, reference, recordedBy: actor.name });
    const student = db.students.find((s) => s.id === p.studentId);
    logActivity(db, 'Payment recorded', 'Payment', p.id, `${formatINR(input.amount)} · ${p.title} · ${student?.name}`);
    notifyStudent(db, p.studentId, 'payment', 'Payment received', `${formatINR(input.amount)} received towards ${p.title}.${outstanding(p) > 0 ? ` ${formatINR(outstanding(p))} still due.` : ' Fully paid.'}`, '/student/payments');
    return p;
  });
}

/** Raise a fee for one student, or for every student with an active room. */
export function createFee(input: { studentId: string | 'all_allocated'; type: PaymentType; title: string; amount: number; dueDate: string }) {
  return commit((db) => {
    const title = required(input.title, 'Title', 'title');
    if (!Number.isFinite(input.amount) || input.amount <= 0) throw new ServiceError('Enter an amount greater than zero.', 'amount');
    if (input.amount > 500_000) throw new ServiceError('That amount looks too large for a single fee. Check the figure.', 'amount');
    required(input.dueDate, 'Due date', 'dueDate');
    let targets: string[];
    if (input.studentId === 'all_allocated') {
      targets = [...activeAllocations(db).byStudent.keys()];
    } else {
      const student = findOrThrow(db.students, input.studentId, 'Student');
      if (student.status !== 'active') throw new ServiceError(`${student.name} is inactive. Reactivate the student before raising a fee.`, 'studentId');
      targets = [student.id];
    }
    // Don't bill the same fee twice.
    const already = new Set(db.payments.filter((p) => p.title.toLowerCase() === title.toLowerCase()).map((p) => p.studentId));
    if (targets.length === 1 && already.has(targets[0])) throw new ServiceError(`A fee called "${title}" already exists for this student.`, 'title');
    targets = targets.filter((id) => !already.has(id));
    if (!targets.length) throw new ServiceError('Every allocated student already has this fee.');
    for (const studentId of targets) {
      db.payments.push({ id: uid('pay'), studentId, type: input.type, title, amount: Math.round(input.amount), dueDate: input.dueDate, transactions: [] });
      notifyStudent(db, studentId, 'payment', 'New fee raised', `${title}: ${formatINR(Math.round(input.amount))} due by ${formatDate(input.dueDate)}.`, '/student/payments');
    }
    logActivity(db, 'Fee raised', 'Payment', null, `${title} · ${formatINR(input.amount)} · ${targets.length} student(s)`);
    return targets.length;
  });
}

export function deleteFee(paymentId: string) {
  return commit((db) => {
    const p = findOrThrow(db.payments, paymentId, 'Fee record');
    if (p.transactions.length) throw new ServiceError('Fees with recorded payments cannot be deleted.');
    db.payments = db.payments.filter((x) => x.id !== paymentId);
    logActivity(db, 'Fee deleted', 'Payment', paymentId, p.title);
  });
}

export function sendReminder(paymentId: string) {
  return commit((db) => {
    const p = findOrThrow(db.payments, paymentId, 'Fee record');
    const due = outstanding(p);
    if (!due) throw new ServiceError('Nothing is outstanding on this fee.');
    notifyStudent(db, p.studentId, 'payment', 'Payment reminder', `${formatINR(due)} is outstanding on ${p.title}.`, '/student/payments');
    logActivity(db, 'Payment reminder sent', 'Payment', p.id, p.title);
  });
}
