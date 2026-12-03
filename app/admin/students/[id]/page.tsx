'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { ArrowRight, KeyRound, Pencil, Phone, Plus, UserX } from 'lucide-react';
import { AllocationDialog, type AllocationMode } from '@/components/admin/AllocationDialog';
import { CreateFeeDialog, RecordPaymentDialog } from '@/components/admin/PaymentDialogs';
import { ModuleGuard } from '@/components/portal/ModuleGuard';
import { SectionCard } from '@/components/shared/Bits';
import { DocumentsPanel } from '@/components/shared/DocumentsPanel';
import { RoomBeds } from '@/components/shared/RoomBeds';
import { StudentForm, studentToInput } from '@/components/shared/StudentForm';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Tabs, TableWrap } from '@/components/ui/Data';
import { Avatar, Badge, KeyValue, PageHeader, Stat, StatusBadge } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { ConfirmDialog, Modal } from '@/components/ui/Overlay';
import { canAccess } from '@/lib/auth/permissions';
import { useAction } from '@/lib/hooks';
import { COMPLAINT_CATEGORY, COMPLAINT_STATUS, FOOD_PREF, LEAVE_STATUS, LEAVE_TYPE, PAYMENT_STATUS } from '@/lib/labels';
import { isOpen } from '@/lib/services/complaintService';
import { notificationsFor } from '@/lib/services/notificationService';
import { outstanding, paidAmount, paymentStatus, paymentTotals } from '@/lib/services/paymentService';
import { roomOccupants } from '@/lib/services/roomService';
import { setStudentStatus, studentRoom, updateStudent, type StudentInput } from '@/lib/services/studentService';
import { useDb, useSession } from '@/lib/store/store';
import { formatDate, formatDateTime, formatINR, formatShortDate, relativeTime } from '@/lib/utils';

type Tab = 'overview' | 'room' | 'complaints' | 'leave' | 'payments' | 'documents' | 'activity';

export default function Student360Page() {
  return (
    <ModuleGuard module="students">
      <Student360 />
    </ModuleGuard>
  );
}

function Student360() {
  const { id } = useParams<{ id: string }>();
  const db = useDb();
  const session = useSession();
  const [tab, setTab] = useState<Tab>('overview');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<StudentInput | null>(null);
  const [alloc, setAlloc] = useState<AllocationMode | null>(null);
  const [payId, setPayId] = useState<string | null>(null);
  const [feeOpen, setFeeOpen] = useState(false);
  const [confirmStatus, setConfirmStatus] = useState(false);
  const save = useAction();
  const statusAction = useAction();

  const student = db.students.find((s) => s.id === id);
  if (!student) {
    return (
      <div className="card">
        <EmptyState art="search" title="Student not found" description="This record may have been removed or the link is incorrect." action={<ButtonLink href="/admin/students" variant="secondary">Back to students</ButtonLink>} />
      </div>
    );
  }

  const role = session?.role;
  const room = studentRoom(db, student.id);
  const history = db.roomHistory.filter((h) => h.studentId === student.id).sort((a, b) => b.date.localeCompare(a.date));
  const complaints = db.complaints.filter((c) => c.studentId === student.id);
  const leaves = db.leaves.filter((l) => l.studentId === student.id);
  const payments = db.payments.filter((p) => p.studentId === student.id).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const totals = paymentTotals(payments);
  const user = db.users.find((u) => u.studentId === student.id);
  const notes = user ? notificationsFor(db, { userId: user.id, role: 'student', name: user.name, email: user.email, studentId: student.id, startedAt: '' }).filter((n) => n.recipient === user.id) : [];
  const activity = db.activity.filter((a) => a.entityId === student.id || a.actorName === student.name || a.details.includes(student.name));
  const roomNo = (rid: string | null) => db.rooms.find((r) => r.id === rid)?.number ?? '—';
  const canAlloc = canAccess(role, 'allocations');
  const canPay = canAccess(role, 'payments');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const r = await save.run(() => updateStudent(student.id, form), 'Student details updated.');
    if (r) setEditing(false);
  };

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Students', href: '/admin/students' }, { label: student.name }]}
        title={
          <span className="flex items-center gap-3">
            <Avatar name={student.name} size="lg" tone={student.gender === 'female' ? 'brand' : 'ink'} />
            <span>
              {student.name}
              <span className="mt-0.5 block text-sm font-medium text-ink-500">
                {student.code} · {student.rollNumber} · {student.deptCode} Year {student.year}
              </span>
            </span>
          </span>
        }
        actions={
          <>
            <Button variant="secondary" icon={<Pencil className="h-4 w-4" />} onClick={() => { setForm(studentToInput(student)); setEditing(true); }}>
              Edit
            </Button>
            {canAlloc && student.status === 'active' && (room ? (
              <>
                <Button variant="secondary" onClick={() => setAlloc('transfer')}>Transfer</Button>
                <Button variant="secondary" onClick={() => setAlloc('vacate')}>Vacate</Button>
              </>
            ) : (
              <Button icon={<KeyRound className="h-4 w-4" />} onClick={() => setAlloc('allocate')}>Allocate room</Button>
            ))}
            <Button variant="ghost" icon={<UserX className="h-4 w-4" />} onClick={() => setConfirmStatus(true)}>
              {student.status === 'active' ? 'Deactivate' : 'Reactivate'}
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="Room" value={room ? room.room.number : '—'} hint={room ? `Bed ${room.bed.label} · ${room.hostel?.code}` : 'Awaiting allocation'} />
        <Stat label="Open complaints" value={complaints.filter(isOpen).length} hint={`${complaints.length} total`} />
        <Stat label="Leave requests" value={leaves.length} hint={`${leaves.filter((l) => l.status === 'pending').length} pending`} />
        <Stat label="Outstanding" value={formatINR(totals.outstanding)} tone={totals.overdueCount ? 'brand' : 'ink'} hint={totals.overdueCount ? `${totals.overdueCount} overdue` : 'Nothing overdue'} />
        <Stat label="Status" value={<Badge tone={student.status === 'active' ? 'success' : 'neutral'} dot>{student.status}</Badge>} hint={`Joined ${formatDate(student.joinedAt)}`} />
      </div>

      <div className="mt-6 card">
        <div className="px-4">
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'overview', label: 'Overview' },
              { value: 'room', label: 'Room & history', count: history.length },
              { value: 'complaints', label: 'Complaints', count: complaints.length },
              { value: 'leave', label: 'Leave', count: leaves.length },
              { value: 'payments', label: 'Payments', count: payments.length },
              { value: 'documents', label: 'Documents', count: db.documents.filter((d) => d.studentId === student.id).length },
              { value: 'activity', label: 'Notifications & activity' },
            ]}
          />
        </div>

        {tab === 'overview' && (
          <div className="grid gap-6 p-5 lg:grid-cols-2">
            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-brand-700">Identity</h3>
              <KeyValue
                items={[
                  { label: 'Date of birth', value: formatDate(student.dob) },
                  { label: 'Gender', value: student.gender === 'male' ? 'Male' : 'Female' },
                  { label: 'Blood group', value: student.bloodGroup },
                  { label: 'Food preference', value: FOOD_PREF[student.foodPreference] },
                  { label: 'Phone', value: <a href={`tel:${student.phone.replace(/\s/g, '')}`} className="text-brand-700">{student.phone}</a> },
                  { label: 'Email', value: student.email },
                  { label: 'Address', value: student.address },
                ]}
              />
            </div>
            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-brand-700">Academic</h3>
              <KeyValue
                items={[
                  { label: 'Department', value: student.department },
                  { label: 'Course', value: student.course },
                  { label: 'Year · Semester', value: `${student.year} · ${student.semester}` },
                  { label: 'Section', value: student.section },
                  { label: 'Roll number', value: student.rollNumber },
                  { label: 'Admission year', value: student.admissionYear },
                ]}
              />
            </div>
            <div className="lg:col-span-2">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-brand-700">Parent / guardian</h3>
              <KeyValue
                columns={3}
                items={[
                  { label: 'Name', value: `${student.guardian.name} (${student.guardian.relationship})` },
                  { label: 'Phone', value: <span className="inline-flex items-center gap-1"><Phone className="h-3.5 w-3.5 text-ink-400" />{student.guardian.phone}</span> },
                  { label: 'Alternate phone', value: student.guardian.altPhone },
                  { label: 'Email', value: student.guardian.email },
                  { label: 'Emergency contact', value: `${student.emergencyContact.name} (${student.emergencyContact.relationship}) · ${student.emergencyContact.phone}` },
                  { label: 'Address', value: student.guardian.address },
                ]}
              />
            </div>
          </div>
        )}

        {tab === 'room' && (
          <div className="grid gap-6 p-5 lg:grid-cols-[1fr_1fr]">
            <div>
              {room ? (
                <>
                  <p className="text-2xl font-bold">{room.room.number}</p>
                  <p className="mb-4 text-sm text-ink-500">
                    {room.hostel?.name} · {room.block?.name} · {room.floor?.label} floor · since {formatDate(room.allocation.startDate)}
                  </p>
                  <RoomBeds beds={roomOccupants(db, room.room.id)} highlightStudentId={student.id} />
                  <Link href={`/admin/rooms?room=${room.room.id}`} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-700">
                    Open room <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </>
              ) : (
                <EmptyState compact art="room" title="No room allocated" action={canAlloc ? <Button size="sm" onClick={() => setAlloc('allocate')}>Allocate room</Button> : undefined} />
              )}
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold">Room history</h3>
              {history.length ? (
                <ol className="relative space-y-4 border-l-2 border-paper-200 pl-5">
                  {history.map((h) => (
                    <li key={h.id} className="relative">
                      <span className="absolute -left-[26px] top-1 h-3 w-3 rounded-full bg-ink-800 ring-4 ring-white" />
                      <p className="text-sm font-medium">
                        {h.kind === 'allocated' && `Allocated ${roomNo(h.toRoomId)}`}
                        {h.kind === 'transferred' && `${roomNo(h.fromRoomId)} → ${roomNo(h.toRoomId)}`}
                        {h.kind === 'vacated' && `Vacated ${roomNo(h.fromRoomId)}`}
                      </p>
                      <p className="text-xs text-ink-500">
                        {formatDate(h.date)} · {h.reason} · {h.changedBy}
                      </p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-ink-500">No room history.</p>
              )}
            </div>
          </div>
        )}

        {tab === 'complaints' &&
          (complaints.length ? (
            <TableWrap>
              <table className="table-base">
                <thead>
                  <tr><th>Complaint</th><th>Category</th><th>Raised</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {complaints.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <Link href={`/admin/complaints?id=${c.id}`} className="font-medium hover:text-brand-700">{c.title}</Link>
                        <span className="block text-xs text-ink-400">{c.code}</span>
                      </td>
                      <td>{COMPLAINT_CATEGORY[c.category]}</td>
                      <td className="whitespace-nowrap">{formatShortDate(c.createdAt)}</td>
                      <td><StatusBadge meta={COMPLAINT_STATUS[c.status]} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          ) : (
            <EmptyState compact art="tools" title="No complaints from this student" />
          ))}

        {tab === 'leave' &&
          (leaves.length ? (
            <TableWrap>
              <table className="table-base">
                <thead>
                  <tr><th>Request</th><th>Dates</th><th>Destination</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {leaves.map((l) => (
                    <tr key={l.id}>
                      <td>
                        <Link href={`/admin/leave?id=${l.id}`} className="font-medium hover:text-brand-700">{LEAVE_TYPE[l.type]}</Link>
                        <span className="block text-xs text-ink-400">{l.code}</span>
                      </td>
                      <td className="whitespace-nowrap">{formatShortDate(l.startDate)} – {formatShortDate(l.endDate)}</td>
                      <td>{l.destination}</td>
                      <td><StatusBadge meta={LEAVE_STATUS[l.status]} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          ) : (
            <EmptyState compact art="calendar" title="No leave requests" />
          ))}

        {tab === 'payments' && (
          <div>
            {canPay && (
              <div className="flex justify-end border-b border-paper-100 px-5 py-3">
                <Button size="sm" variant="secondary" icon={<Plus className="h-4 w-4" />} onClick={() => setFeeOpen(true)}>Raise fee</Button>
              </div>
            )}
            {payments.length ? (
              <TableWrap>
                <table className="table-base">
                  <thead>
                    <tr><th>Fee</th><th>Due</th><th className="text-right">Amount</th><th className="text-right">Paid</th><th>Status</th><th /></tr>
                  </thead>
                  <tbody>
                    {payments.map((p) => (
                      <tr key={p.id}>
                        <td className="font-medium">{p.title}</td>
                        <td className="whitespace-nowrap">{formatDate(p.dueDate)}</td>
                        <td className="text-right tabular-nums">{formatINR(p.amount)}</td>
                        <td className="text-right tabular-nums">{formatINR(paidAmount(p))}</td>
                        <td><StatusBadge meta={PAYMENT_STATUS[paymentStatus(p)]} /></td>
                        <td className="text-right">
                          {canPay && outstanding(p) > 0 && <Button size="sm" variant="secondary" onClick={() => setPayId(p.id)}>Record</Button>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableWrap>
            ) : (
              <EmptyState compact art="receipt" title="No fees" />
            )}
          </div>
        )}

        {tab === 'documents' && <DocumentsPanel studentId={student.id} staff />}

        {tab === 'activity' && (
          <div className="grid gap-6 p-5 lg:grid-cols-2">
            <SectionCard title="Notifications sent">
              {notes.length ? (
                <ul className="divide-y divide-paper-100">
                  {notes.slice(0, 15).map((n) => (
                    <li key={n.id} className="px-5 py-2.5 text-sm">
                      <span className="font-medium">{n.title}</span>
                      <span className="block text-xs text-ink-500">{n.body} · {relativeTime(n.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState compact art="bell" title="No notifications" />
              )}
            </SectionCard>
            <SectionCard title="Activity">
              {activity.length ? (
                <ul className="divide-y divide-paper-100">
                  {activity.slice(0, 15).map((a) => (
                    <li key={a.id} className="px-5 py-2.5 text-sm">
                      <span className="font-medium">{a.action}</span> <span className="text-ink-500">by {a.actorName}</span>
                      <span className="block text-xs text-ink-500">{a.details} · {formatDateTime(a.at)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState compact title="No activity yet" />
              )}
            </SectionCard>
          </div>
        )}
      </div>

      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title={`Edit ${student.name}`}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
            <Button type="submit" form="edit-student" loading={save.pending}>Save changes</Button>
          </>
        }
      >
        {form && <StudentForm id="edit-student" mode="admin" value={form} onChange={setForm} errorFor={save.errorFor} onSubmit={submit} />}
      </Modal>
      <AllocationDialog open={!!alloc} mode={alloc ?? 'allocate'} studentId={student.id} onClose={() => setAlloc(null)} />
      <RecordPaymentDialog paymentId={payId} onClose={() => setPayId(null)} />
      <CreateFeeDialog open={feeOpen} onClose={() => setFeeOpen(false)} studentId={student.id} />
      <ConfirmDialog
        open={confirmStatus}
        onClose={() => setConfirmStatus(false)}
        title={student.status === 'active' ? `Deactivate ${student.name}?` : `Reactivate ${student.name}?`}
        message={student.status === 'active' ? 'Inactive students cannot sign in or be allocated a room. Their records are kept.' : 'The student will be able to sign in again.'}
        confirmLabel={student.status === 'active' ? 'Deactivate' : 'Reactivate'}
        tone={student.status === 'active' ? 'danger' : 'primary'}
        loading={statusAction.pending}
        onConfirm={async () => {
          const r = await statusAction.run(() => setStudentStatus(student.id, student.status === 'active' ? 'inactive' : 'active'), student.status === 'active' ? 'Student deactivated.' : 'Student reactivated.');
          if (r) setConfirmStatus(false);
        }}
      />
    </>
  );
}
