'use client';

import { useEffect, useMemo, useState } from 'react';
import { RoomBeds } from '@/components/shared/RoomBeds';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { SelectInput, TextArea, TextInput } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Overlay';
import { useAction } from '@/lib/hooks';
import { ROOM_STATUS } from '@/lib/labels';
import { activeAllocationOf, allocateRoom, availableBeds, transferRoom, vacateRoom } from '@/lib/services/allocationService';
import { activeAllocations, roomOccupancy, roomOccupants, roomStatus } from '@/lib/services/roomService';
import { ServiceError } from '@/lib/services/core';
import { useDb } from '@/lib/store/store';
import { cn, todayKey } from '@/lib/utils';

export type AllocationMode = 'allocate' | 'transfer' | 'vacate';

/**
 * One dialog for the three allocation operations. Hostel → block → floor →
 * room → bed cascade only offers beds that can legally be assigned.
 */
export function AllocationDialog({
  open,
  onClose,
  mode,
  studentId: initialStudent,
}: {
  open: boolean;
  onClose: () => void;
  mode: AllocationMode;
  studentId?: string | null;
}) {
  const db = useDb();
  const action = useAction();
  const [studentId, setStudentId] = useState('');
  const [hostelId, setHostelId] = useState('');
  const [blockId, setBlockId] = useState('');
  const [floorId, setFloorId] = useState('');
  const [roomId, setRoomId] = useState('');
  const [bedId, setBedId] = useState('');
  const [reason, setReason] = useState('');
  const [date, setDate] = useState(todayKey());
  const [studentQuery, setStudentQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    setStudentId(initialStudent ?? '');
    setHostelId('');
    setBlockId('');
    setFloorId('');
    setRoomId('');
    setBedId('');
    setReason(mode === 'allocate' ? 'Room allocation' : '');
    setDate(todayKey());
    setStudentQuery('');
  }, [open, initialStudent, mode]);

  const index = useMemo(() => activeAllocations(db), [db]);
  const student = db.students.find((s) => s.id === studentId);
  const current = student ? activeAllocationOf(db, student.id) : null;
  const currentRoom = current ? db.rooms.find((r) => r.id === current.roomId) : null;

  const candidates = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    return db.students
      .filter((s) => s.status === 'active')
      .filter((s) => (mode === 'allocate' ? !index.byStudent.has(s.id) : index.byStudent.has(s.id)))
      .filter((s) => !q || s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q))
      .slice(0, 200);
  }, [db, index, mode, studentQuery]);

  const beds = useMemo(() => (student ? availableBeds(db, { studentId: student.id }) : []), [db, student]);
  const roomIds = new Set(beds.map((b) => b.roomId));
  const rooms = db.rooms.filter((r) => roomIds.has(r.id));
  const hostels = db.hostels.filter((h) => rooms.some((r) => r.hostelId === h.id));
  const blocks = db.blocks.filter((b) => b.hostelId === hostelId && rooms.some((r) => r.blockId === b.id));
  const floors = db.floors.filter((f) => f.blockId === blockId && rooms.some((r) => r.floorId === f.id)).sort((a, b) => a.number - b.number);
  const floorRooms = rooms.filter((r) => r.floorId === floorId).sort((a, b) => a.number.localeCompare(b.number));
  const selectedRoom = db.rooms.find((r) => r.id === roomId);

  // auto-pick the only hostel available (gender-based)
  useEffect(() => {
    if (hostels.length === 1 && !hostelId) setHostelId(hostels[0].id);
  }, [hostels, hostelId]);

  const submit = async () => {
    if (!student) {
      await action.run(() => {
        throw new ServiceError('Choose a student first.', 'studentId');
      });
      return;
    }
    let ok: unknown;
    if (mode === 'vacate') {
      ok = await action.run(() => vacateRoom({ studentId: student.id, reason, date }), `${student.name} has vacated ${currentRoom?.number}.`);
    } else if (!bedId) {
      await action.run(() => {
        throw new ServiceError('Choose an available bed.', 'bedId');
      });
      return;
    } else if (mode === 'allocate') {
      ok = await action.run(() => allocateRoom({ studentId: student.id, bedId, startDate: date, reason }), (r) => `${student.name} allocated ${r.room.number}, Bed ${r.bed.label}.`);
    } else {
      ok = await action.run(() => transferRoom({ studentId: student.id, bedId, reason, date }), (r) => `${student.name} moved ${r.fromRoom?.number} → ${r.room.number}, Bed ${r.bed.label}.`);
    }
    if (ok) onClose();
  };

  const title = mode === 'allocate' ? 'Allocate room' : mode === 'transfer' ? 'Transfer student' : 'Vacate room';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} loading={action.pending} variant={mode === 'vacate' ? 'primary' : 'ink'}>
            {mode === 'allocate' ? 'Allocate' : mode === 'transfer' ? 'Transfer' : 'Vacate room'}
          </Button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* Student */}
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">1 · Student</p>
          {initialStudent && student ? null : (
            <>
              <TextInput label="Find student" placeholder="Name or student ID" value={studentQuery} onChange={(e) => setStudentQuery(e.target.value)} />
              <SelectInput
                label={mode === 'allocate' ? 'Students without a room' : 'Students with a room'}
                value={studentId}
                onChange={(e) => {
                  setStudentId(e.target.value);
                  setHostelId('');
                  setBlockId('');
                  setFloorId('');
                  setRoomId('');
                  setBedId('');
                }}
                placeholder={candidates.length ? 'Choose…' : 'No matching students'}
                options={candidates.map((s) => ({ value: s.id, label: `${s.name} · ${s.code}` }))}
                error={action.errorFor('studentId')}
              />
            </>
          )}
          {student && (
            <div className="rounded-lg border border-paper-200 bg-paper p-3 text-sm">
              <p className="font-semibold">{student.name}</p>
              <p className="text-xs text-ink-500">
                {student.code} · {student.deptCode} · Year {student.year}
              </p>
              <p className="mt-2 text-xs">
                Current room:{' '}
                {currentRoom ? (
                  <span className="font-semibold">
                    {currentRoom.number} · Bed {db.beds.find((b) => b.id === current?.bedId)?.label}
                  </span>
                ) : (
                  <span className="text-ink-500">none</span>
                )}
              </p>
              <Badge className="mt-2">{student.gender === 'female' ? 'Girls hostel only' : 'Boys hostel only'}</Badge>
            </div>
          )}
          {mode !== 'allocate' || student ? (
            <>
              <TextInput label={mode === 'vacate' ? 'Vacate date' : 'Effective date'} type="date" max={todayKey()} min={current?.startDate} value={date} onChange={(e) => setDate(e.target.value)} error={action.errorFor('date')} />
              <TextArea label="Reason" required={mode !== 'allocate'} rows={2} value={reason} onChange={(e) => setReason(e.target.value)} error={action.errorFor('reason')} placeholder={mode === 'transfer' ? 'e.g. Requested by student — closer to study group' : mode === 'vacate' ? 'e.g. Course completed / withdrew' : ''} />
            </>
          ) : null}
        </div>

        {/* Target */}
        {mode === 'vacate' ? (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">2 · Room being vacated</p>
            {currentRoom ? (
              <div className="mt-3 rounded-lg border border-paper-200 p-4">
                <p className="text-lg font-bold">{currentRoom.number}</p>
                <p className="mb-3 text-xs text-ink-500">After vacating, this bed becomes available for allocation.</p>
                <RoomBeds beds={roomOccupants(db, currentRoom.id)} highlightStudentId={student?.id} />
              </div>
            ) : (
              <EmptyState compact art="room" title="Choose a student with a room" />
            )}
          </div>
        ) : (
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">2 · Choose a bed</p>
            {!student ? (
              <EmptyState compact art="room" title="Pick a student first" description="Only beds the student can legally occupy are shown." />
            ) : beds.length === 0 ? (
              <EmptyState compact art="room" title="No available beds" description="Every eligible room is full, under maintenance or inactive." />
            ) : (
              <div className="mt-3 space-y-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <SelectInput label="Hostel" value={hostelId} onChange={(e) => { setHostelId(e.target.value); setBlockId(''); setFloorId(''); setRoomId(''); setBedId(''); }} placeholder="Choose…" options={hostels.map((h) => ({ value: h.id, label: h.name }))} />
                  <SelectInput label="Block" value={blockId} disabled={!hostelId} onChange={(e) => { setBlockId(e.target.value); setFloorId(''); setRoomId(''); setBedId(''); }} placeholder="Choose…" options={blocks.map((b) => ({ value: b.id, label: b.name }))} />
                  <SelectInput label="Floor" value={floorId} disabled={!blockId} onChange={(e) => { setFloorId(e.target.value); setRoomId(''); setBedId(''); }} placeholder="Choose…" options={floors.map((f) => ({ value: f.id, label: `${f.label} floor` }))} />
                </div>
                {floorId && (
                  <div>
                    <p className="label">Room</p>
                    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {floorRooms.map((r) => {
                        const occ = roomOccupancy(db, r, index);
                        const st = roomStatus(db, r, index);
                        return (
                          <li key={r.id}>
                            <button
                              type="button"
                              onClick={() => { setRoomId(r.id); setBedId(''); }}
                              aria-pressed={roomId === r.id}
                              className={cn('w-full rounded-lg border p-3 text-left transition-colors', roomId === r.id ? 'border-ink-800 ring-2 ring-ink-800' : 'border-paper-200 hover:border-ink-300')}
                            >
                              <span className="block text-sm font-bold">{r.number}</span>
                              <span className="block text-xs text-ink-500">
                                {occ.available} of {occ.capacity} free
                              </span>
                              <span className="mt-1 block">
                                <StatusBadge meta={ROOM_STATUS[st]} />
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
                {selectedRoom && (
                  <div>
                    <p className="label">Bed in {selectedRoom.number}</p>
                    <RoomBeds beds={roomOccupants(db, selectedRoom.id)} onSelectBed={(id) => { setBedId(id); action.clearError(); }} selectedBedId={bedId} />
                    {action.errorFor('bedId') && <p className="mt-2 text-xs font-medium text-brand-700">{action.errorFor('bedId')}</p>}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
