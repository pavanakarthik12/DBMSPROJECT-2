'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { LayoutGrid, List, Plus, Trash2 } from 'lucide-react';
import { AllocationDialog } from '@/components/admin/AllocationDialog';
import { ModuleGuard } from '@/components/portal/ModuleGuard';
import { RoomBeds } from '@/components/shared/RoomBeds';
import { Button } from '@/components/ui/Button';
import { Pagination, Segmented, TableWrap, Toolbar, usePagination } from '@/components/ui/Data';
import { KeyValue, PageHeader, Progress, StatusBadge } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterSelect, SearchInput, SelectInput, TextArea, TextInput } from '@/components/ui/Form';
import { ConfirmDialog, Drawer, Modal } from '@/components/ui/Overlay';
import { canAccess } from '@/lib/auth/permissions';
import { useAction, useQueryParam } from '@/lib/hooks';
import { ROOM_STATUS } from '@/lib/labels';
import { activeAllocations, createRoom, deleteRoom, roomOccupancy, roomOccupants, roomStatus, updateRoom, type RoomInput } from '@/lib/services/roomService';
import { useDb, useSession } from '@/lib/store/store';
import type { RoomStatus, RoomStatusOverride } from '@/lib/types';
import { cn, includesQuery } from '@/lib/utils';

export default function RoomsPage() {
  return (
    <ModuleGuard module="rooms">
      <Rooms />
    </ModuleGuard>
  );
}

const STATUS_COLORS: Record<RoomStatus, string> = {
  available: 'border-l-emerald-600',
  partial: 'border-l-ink-400',
  full: 'border-l-ink-800',
  maintenance: 'border-l-marigold-500',
  reserved: 'border-l-brand-600',
  inactive: 'border-l-paper-300',
};

function Rooms() {
  const db = useDb();
  const session = useSession();
  const roomParam = useQueryParam('room');
  const blockParam = useQueryParam('block');
  const [view, setView] = useState<'grid' | 'table'>('grid');
  const [q, setQ] = useState('');
  const [hostel, setHostel] = useState('all');
  const [block, setBlock] = useState('all');
  const [status, setStatus] = useState('all');
  const [selected, setSelected] = useState<string | null>(null);
  const [editing, setEditing] = useState<RoomInput & { id?: string } | null>(null);
  const [allocFor, setAllocFor] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const save = useAction();
  const del = useAction();
  const canAlloc = canAccess(session?.role, 'allocations');

  useEffect(() => {
    if (roomParam) setSelected(roomParam);
  }, [roomParam]);
  useEffect(() => {
    const b = db.blocks.find((x) => x.id === blockParam);
    if (b) {
      setHostel(b.hostelId);
      setBlock(b.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blockParam]);

  const index = useMemo(() => activeAllocations(db), [db]);
  const rows = useMemo(
    () =>
      db.rooms
        .map((r) => ({ r, occ: roomOccupancy(db, r, index), st: roomStatus(db, r, index) }))
        .filter(({ r, st }) => (hostel === 'all' || r.hostelId === hostel) && (block === 'all' || r.blockId === block) && (status === 'all' || st === status) && includesQuery([r.number], q))
        .sort((a, b) => a.r.number.localeCompare(b.r.number, undefined, { numeric: true })),
    [db, index, hostel, block, status, q],
  );
  const pg = usePagination(rows, view === 'grid' ? 24 : 20, `${hostel}|${block}|${status}|${q}|${view}`);
  const room = db.rooms.find((r) => r.id === selected);
  const blocks = db.blocks.filter((b) => hostel === 'all' || b.hostelId === hostel);

  const openNew = () =>
    setEditing({ hostelId: db.hostels[0]?.id ?? '', blockId: '', floorId: '', number: '', capacity: 3, amenities: ['Study tables', 'Wardrobes', 'Ceiling fans', 'Wi-Fi'], notes: '', statusOverride: null });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const { id, ...input } = editing;
    const r = await save.run(() => (id ? updateRoom(id, input) : createRoom(input)), (r) => `Room ${r.number} ${id ? 'updated' : 'created'}.`);
    if (r) setEditing(null);
  };

  return (
    <>
      <PageHeader
        title="Rooms"
        description={`${db.rooms.length} rooms · ${db.beds.length} beds across ${db.blocks.length} blocks.`}
        actions={
          <Button icon={<Plus className="h-4 w-4" />} onClick={openNew}>
            Add room
          </Button>
        }
      />
      <section className="card">
        <Toolbar>
          <SearchInput value={q} onChange={setQ} placeholder="Room number…" className="sm:w-48" />
          <FilterSelect label="Hostel" value={hostel} onChange={(v) => { setHostel(v); setBlock('all'); }} options={[{ value: 'all', label: 'All hostels' }, ...db.hostels.map((h) => ({ value: h.id, label: h.name }))]} />
          <FilterSelect label="Block" value={block} onChange={setBlock} options={[{ value: 'all', label: 'All blocks' }, ...blocks.map((b) => ({ value: b.id, label: b.name }))]} />
          <FilterSelect label="Status" value={status} onChange={setStatus} options={[{ value: 'all', label: 'Any status' }, ...(Object.keys(ROOM_STATUS) as RoomStatus[]).map((s) => ({ value: s, label: ROOM_STATUS[s].label }))]} />
          <Segmented
            label="View"
            className="sm:ml-auto"
            value={view}
            onChange={setView}
            options={[
              { value: 'grid', label: 'Grid' },
              { value: 'table', label: 'Table' },
            ]}
          />
        </Toolbar>
        {rows.length === 0 ? (
          <EmptyState art="room" title="No rooms match" description="Change the filters or add a room." />
        ) : view === 'grid' ? (
          <ul className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {pg.slice.map(({ r, occ, st }) => (
              <li key={r.id}>
                <button type="button" onClick={() => setSelected(r.id)} className={cn('w-full rounded-lg border border-l-4 border-paper-200 bg-white p-3 text-left transition-colors hover:border-ink-300', STATUS_COLORS[st])}>
                  <span className="flex items-center justify-between">
                    <span className="text-base font-bold">{r.number}</span>
                    <span className="text-2xs tabular-nums text-ink-400">
                      {occ.occupied}/{occ.capacity}
                    </span>
                  </span>
                  <span className="mt-2 flex gap-1" aria-hidden>
                    {Array.from({ length: occ.capacity }).map((_, i) => (
                      <span key={i} className={cn('h-2 flex-1 rounded-sm', i < occ.occupied ? 'bg-ink-800' : r.statusOverride ? 'bg-paper-300' : 'bg-emerald-200')} />
                    ))}
                  </span>
                  <span className="mt-2 block">
                    <StatusBadge meta={ROOM_STATUS[st]} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <TableWrap>
            <table className="table-base">
              <thead>
                <tr>
                  <th>Room</th>
                  <th>Hostel · Block</th>
                  <th>Floor</th>
                  <th>Occupancy</th>
                  <th>Vacant</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {pg.slice.map(({ r, occ, st }) => (
                  <tr key={r.id} className="cursor-pointer" onClick={() => setSelected(r.id)}>
                    <td className="font-semibold">{r.number}</td>
                    <td>
                      {db.hostels.find((h) => h.id === r.hostelId)?.code} · {db.blocks.find((b) => b.id === r.blockId)?.name}
                    </td>
                    <td>{db.floors.find((f) => f.id === r.floorId)?.label}</td>
                    <td className="w-48">
                      <div className="flex items-center gap-2">
                        <Progress value={occ.percent} className="w-24" label="Occupancy" />
                        <span className="text-xs tabular-nums text-ink-500">
                          {occ.occupied}/{occ.capacity}
                        </span>
                      </div>
                    </td>
                    <td className="tabular-nums">{r.statusOverride ? '—' : occ.available}</td>
                    <td>
                      <StatusBadge meta={ROOM_STATUS[st]} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )}
        <Pagination {...pg} />
      </section>
      <p className="mt-3 flex items-center gap-2 text-xs text-ink-400">
        {view === 'grid' ? <LayoutGrid className="h-3.5 w-3.5" /> : <List className="h-3.5 w-3.5" />} Status is computed from live allocations; maintenance, reserved and inactive are set manually.
      </p>

      {/* Room drawer */}
      <Drawer
        open={!!room}
        onClose={() => setSelected(null)}
        title={room ? `Room ${room.number}` : ''}
        description={room && `${db.hostels.find((h) => h.id === room.hostelId)?.name} · ${db.blocks.find((b) => b.id === room.blockId)?.name} · ${db.floors.find((f) => f.id === room.floorId)?.label} floor`}
        footer={
          room && (
            <>
              <Button variant="ghost" icon={<Trash2 className="h-4 w-4" />} onClick={() => setConfirmDelete(true)}>
                Delete
              </Button>
              <Button variant="secondary" onClick={() => setEditing({ ...room })}>
                Edit room
              </Button>
              {canAlloc && !room.statusOverride && roomOccupancy(db, room, index).available > 0 && <Button onClick={() => setAllocFor(true)}>Allocate a bed</Button>}
            </>
          )
        }
      >
        {room && (
          <div className="space-y-6">
            {(() => {
              const occ = roomOccupancy(db, room, index);
              const st = roomStatus(db, room, index);
              return (
                <>
                  <div className="flex items-center justify-between gap-4">
                    <StatusBadge meta={ROOM_STATUS[st]} />
                    <span className="text-sm text-ink-500">
                      {occ.occupied} occupied · {room.statusOverride ? 0 : occ.available} vacant · {occ.percent}%
                    </span>
                  </div>
                  <RoomBeds beds={roomOccupants(db, room.id)} />
                  <div>
                    <p className="label">Quick status</p>
                    <div className="flex flex-wrap gap-2">
                      {([null, 'maintenance', 'reserved', 'inactive'] as (RoomStatusOverride | null)[]).map((o) => (
                        <Button
                          key={o ?? 'service'}
                          size="sm"
                          variant={room.statusOverride === o ? 'ink' : 'secondary'}
                          onClick={() => save.run(() => updateRoom(room.id, { ...room, statusOverride: o }), `${room.number} is now ${o ? ROOM_STATUS[o].label.toLowerCase() : 'in service'}.`)}
                        >
                          {o ? ROOM_STATUS[o].label : 'In service'}
                        </Button>
                      ))}
                    </div>
                  </div>
                </>
              );
            })()}
            <KeyValue
              items={[
                { label: 'Capacity', value: `${room.capacity} beds` },
                { label: 'Amenities', value: room.amenities.join(', ') },
                { label: 'Notes', value: room.notes || '—' },
                {
                  label: 'Residents',
                  value: roomOccupants(db, room.id)
                    .filter((o) => o.student)
                    .map((o) => (
                      <Link key={o.student!.id} href={`/admin/students/${o.student!.id}`} className="mr-2 text-brand-700 hover:underline">
                        {o.student!.name}
                      </Link>
                    )),
                },
              ]}
            />
          </div>
        )}
      </Drawer>

      {/* Create / edit */}
      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? `Edit ${editing.number}` : 'Add room'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" form="room-form" loading={save.pending}>
              {editing?.id ? 'Save changes' : 'Create room'}
            </Button>
          </>
        }
      >
        {editing && (
          <form id="room-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
            <SelectInput label="Hostel" value={editing.hostelId} onChange={(e) => setEditing({ ...editing, hostelId: e.target.value, blockId: '', floorId: '' })} options={db.hostels.map((h) => ({ value: h.id, label: h.name }))} />
            <SelectInput label="Block" placeholder="Choose…" value={editing.blockId} onChange={(e) => setEditing({ ...editing, blockId: e.target.value, floorId: '' })} options={db.blocks.filter((b) => b.hostelId === editing.hostelId).map((b) => ({ value: b.id, label: b.name }))} />
            <SelectInput
              label="Floor"
              placeholder="Choose…"
              value={editing.floorId}
              onChange={(e) => setEditing({ ...editing, floorId: e.target.value })}
              options={db.floors.filter((f) => f.blockId === editing.blockId).sort((a, b) => a.number - b.number).map((f) => ({ value: f.id, label: `${f.label} floor` }))}
              error={save.errorFor('floorId')}
            />
            <TextInput label="Room number" required placeholder="e.g. A-109" value={editing.number} onChange={(e) => setEditing({ ...editing, number: e.target.value })} error={save.errorFor('number')} />
            <TextInput label="Capacity (beds)" type="number" min={1} max={8} required value={String(editing.capacity)} onChange={(e) => setEditing({ ...editing, capacity: Number(e.target.value) })} error={save.errorFor('capacity')} />
            <SelectInput
              label="Status"
              value={editing.statusOverride ?? ''}
              onChange={(e) => setEditing({ ...editing, statusOverride: (e.target.value || null) as RoomStatusOverride | null })}
              options={[{ value: '', label: 'In service (automatic)' }, { value: 'maintenance', label: 'Maintenance' }, { value: 'reserved', label: 'Reserved' }, { value: 'inactive', label: 'Inactive' }]}
              error={save.errorFor('statusOverride')}
            />
            <TextInput label="Amenities" hint="Comma separated" value={editing.amenities.join(', ')} onChange={(e) => setEditing({ ...editing, amenities: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })} wrapperClassName="sm:col-span-2" />
            <TextArea label="Notes" rows={2} value={editing.notes} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} wrapperClassName="sm:col-span-2" />
          </form>
        )}
      </Modal>

      <AllocationDialog open={allocFor} mode="allocate" onClose={() => setAllocFor(false)} />
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title={`Delete room ${room?.number}?`}
        message="The room and its beds will be removed. Rooms with students cannot be deleted."
        confirmLabel="Delete room"
        tone="danger"
        loading={del.pending}
        onConfirm={async () => {
          if (!room) return;
          const ok = await del.run(() => deleteRoom(room.id), `Room ${room.number} deleted.`);
          setConfirmDelete(false);
          if (ok) setSelected(null);
        }}
      />
    </>
  );
}
