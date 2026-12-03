'use client';

import { ArrowRight, BedDouble, Building2, Layers, Phone } from 'lucide-react';
import { RoomArt } from '@/components/art/Scenes';
import { useCurrentStudent } from '@/components/portal/useCurrent';
import { SectionCard } from '@/components/shared/Bits';
import { RoomBeds } from '@/components/shared/RoomBeds';
import { ButtonLink } from '@/components/ui/Button';
import { Badge, KeyValue, PageHeader, Progress, StatusBadge } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { ROOM_STATUS, STAFF_ROLE_LABEL } from '@/lib/labels';
import { roomOccupancy, roomOccupants, roomStatus } from '@/lib/services/roomService';
import { studentRoom } from '@/lib/services/studentService';
import { daysBetween, formatDate, todayKey } from '@/lib/utils';

export default function MyHostelPage() {
  const { db, student } = useCurrentStudent();
  if (!student) return null;
  const info = studentRoom(db, student.id);
  const history = db.roomHistory.filter((h) => h.studentId === student.id).sort((a, b) => b.date.localeCompare(a.date));
  const roomNo = (id: string | null) => db.rooms.find((r) => r.id === id)?.number ?? '—';
  const bedNo = (id: string | null) => db.beds.find((b) => b.id === id)?.label ?? '—';

  if (!info) {
    return (
      <>
        <PageHeader title="My hostel" />
        <div className="card">
          <EmptyState
            art="room"
            title="Your room hasn't been allocated yet"
            description="The warden office allocates rooms after admission. You'll get a notification as soon as your room and bed are assigned."
            action={<ButtonLink href="/student/help" variant="secondary">How allocation works</ButtonLink>}
          />
        </div>
      </>
    );
  }

  const occ = roomOccupancy(db, info.room);
  const status = roomStatus(db, info.room);
  const warden = db.staff.find((s) => s.id === info.hostel?.wardenId);
  const asstWarden = db.staff.find((s) => s.role === 'assistant_warden' && s.hostelId === info.hostel?.id && s.status === 'active');

  return (
    <>
      <PageHeader title="My hostel" description="Your room, bed, roommates and room history." />
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="card overflow-hidden">
            <div className="grid sm:grid-cols-[1fr_200px]">
              <div className="p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge meta={ROOM_STATUS[status]} />
                  <Badge>{info.hostel?.name}</Badge>
                </div>
                <p className="mt-3 text-4xl font-extrabold tracking-tight">{info.room.number}</p>
                <p className="mt-1 text-sm text-ink-500">
                  You are in <span className="font-semibold text-ink-900">Bed {info.bed.label}</span> since {formatDate(info.allocation.startDate)} ({daysBetween(info.allocation.startDate, todayKey())} days)
                </p>
                <dl className="mt-5 grid grid-cols-3 gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-ink-400" aria-hidden />
                    <div>
                      <dt className="text-2xs text-ink-400">Block</dt>
                      <dd className="font-semibold">{info.block?.name}</dd>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-ink-400" aria-hidden />
                    <div>
                      <dt className="text-2xs text-ink-400">Floor</dt>
                      <dd className="font-semibold">{info.floor?.label}</dd>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <BedDouble className="h-4 w-4 text-ink-400" aria-hidden />
                    <div>
                      <dt className="text-2xs text-ink-400">Bed</dt>
                      <dd className="font-semibold">{info.bed.label}</dd>
                    </div>
                  </div>
                </dl>
              </div>
              <div className="hidden items-center border-l border-paper-100 bg-paper-100 p-3 sm:flex">
                <RoomArt />
              </div>
            </div>
          </section>

          <SectionCard title="Beds in this room">
            <div className="p-5">
              <RoomBeds beds={roomOccupants(db, info.room.id)} highlightStudentId={student.id} />
              <div className="mt-5 grid grid-cols-3 gap-4 border-t border-paper-100 pt-4 text-center">
                <div>
                  <p className="text-2xl font-bold tabular-nums">{occ.capacity}</p>
                  <p className="text-xs text-ink-500">Capacity</p>
                </div>
                <div>
                  <p className="text-2xl font-bold tabular-nums">{occ.occupied}</p>
                  <p className="text-xs text-ink-500">Occupied</p>
                </div>
                <div>
                  <p className="text-2xl font-bold tabular-nums text-emerald-700">{occ.available}</p>
                  <p className="text-xs text-ink-500">Vacant</p>
                </div>
              </div>
              <Progress value={occ.percent} className="mt-4" label="Room occupancy" />
              <p className="mt-1.5 text-right text-xs text-ink-400">{occ.percent}% occupied</p>
            </div>
          </SectionCard>

          <SectionCard title="Room history">
            {history.length ? (
              <ol className="divide-y divide-paper-100">
                {history.map((h) => (
                  <li key={h.id} className="flex items-start gap-4 px-5 py-4">
                    <span className="w-20 shrink-0 text-xs text-ink-400">{formatDate(h.date)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-ink-900">
                        {h.kind === 'allocated' && <>Allocated {roomNo(h.toRoomId)}, Bed {bedNo(h.toBedId)}</>}
                        {h.kind === 'transferred' && (
                          <span className="inline-flex flex-wrap items-center gap-1.5">
                            Transferred {roomNo(h.fromRoomId)} <ArrowRight className="h-3.5 w-3.5 text-ink-400" /> {roomNo(h.toRoomId)}, Bed {bedNo(h.toBedId)}
                          </span>
                        )}
                        {h.kind === 'vacated' && <>Vacated {roomNo(h.fromRoomId)}</>}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-500">
                        {h.reason} · by {h.changedBy}
                      </p>
                    </div>
                    <Badge tone={h.kind === 'transferred' ? 'info' : h.kind === 'vacated' ? 'neutral' : 'success'}>{h.kind}</Badge>
                  </li>
                ))}
              </ol>
            ) : (
              <EmptyState compact title="No history yet" />
            )}
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard title="Roommates">
            {info.roommates.length ? (
              <ul className="divide-y divide-paper-100">
                {info.roommates.map(({ student: r, bed }) => (
                  <li key={r.id} className="px-5 py-3">
                    <p className="text-sm font-semibold text-ink-900">{r.name}</p>
                    <p className="text-xs text-ink-500">
                      Bed {bed.label} · {r.department} · Year {r.year}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState compact art="room" title="You have the room to yourself" description="New roommates will appear here when allocated." />
            )}
          </SectionCard>
          <SectionCard title="Room details">
            <div className="p-5">
              <KeyValue
                columns={1}
                items={[
                  { label: 'Hostel', value: info.hostel?.name },
                  { label: 'Allocation date', value: formatDate(info.allocation.startDate) },
                  { label: 'Allocated by', value: info.allocation.allocatedBy },
                  { label: 'Amenities', value: info.room.amenities.join(', ') },
                ]}
              />
            </div>
          </SectionCard>
          <SectionCard title="Your wardens">
            <ul className="divide-y divide-paper-100">
              {[warden, asstWarden].filter(Boolean).map((w) => (
                <li key={w!.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div>
                    <p className="text-sm font-semibold">{w!.name}</p>
                    <p className="text-xs text-ink-500">{STAFF_ROLE_LABEL[w!.role]}</p>
                  </div>
                  <a href={`tel:${w!.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700">
                    <Phone className="h-3.5 w-3.5" /> {w!.phone}
                  </a>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>
      </div>
    </>
  );
}
