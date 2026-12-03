'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Building2, Pencil, Plus, Trash2 } from 'lucide-react';
import { ModuleGuard } from '@/components/portal/ModuleGuard';
import { Button } from '@/components/ui/Button';
import { Badge, PageHeader, Progress } from '@/components/ui/Display';
import { SelectInput, TextArea, TextInput } from '@/components/ui/Form';
import { ConfirmDialog, Modal } from '@/components/ui/Overlay';
import { useAction } from '@/lib/hooks';
import { addFloor, blockSummary, deleteBlock, deleteFloor, hostelSummary, saveBlock, saveHostel } from '@/lib/services/hostelService';
import { capacityStats } from '@/lib/services/roomService';
import { useDb } from '@/lib/store/store';
import type { Hostel } from '@/lib/types';

export default function HostelsPage() {
  return (
    <ModuleGuard module="hostels">
      <Hostels />
    </ModuleGuard>
  );
}

function Hostels() {
  const db = useDb();
  const act = useAction();
  const [hostelForm, setHostelForm] = useState<(Omit<Hostel, 'id'> & { id?: string }) | null>(null);
  const [blockForm, setBlockForm] = useState<{ id?: string; hostelId: string; name: string; code: string } | null>(null);
  const [confirm, setConfirm] = useState<{ kind: 'block' | 'floor'; id: string; label: string } | null>(null);
  const wardens = db.staff.filter((s) => s.role === 'warden' && s.status === 'active');

  return (
    <>
      <PageHeader
        title="Hostels"
        description="College → Hostel → Block → Floor → Room → Bed. Capacity rolls up automatically."
        actions={
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => setHostelForm({ name: '', code: '', type: 'boys', description: '', wardenId: undefined, active: true })}>
            Add hostel
          </Button>
        }
      />
      <p className="mb-4 text-sm text-ink-500">
        <span className="font-semibold text-ink-800">{db.settings.collegeName}</span> · {db.hostels.length} hostels · {db.blocks.length} blocks · {db.floors.length} floors · {db.rooms.length} rooms · {db.beds.length} beds
      </p>
      <div className="space-y-6">
        {db.hostels.map((h) => {
          const sum = hostelSummary(db, h.id);
          return (
            <section key={h.id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-paper-100 p-5">
                <div className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-ink-800 text-white">
                    <Building2 className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold">{h.name}</h2>
                      <Badge>{h.code}</Badge>
                      <Badge tone={h.type === 'girls' ? 'brand' : 'ink'}>{h.type === 'girls' ? 'Girls' : 'Boys'}</Badge>
                      {!h.active && <Badge>Inactive</Badge>}
                    </div>
                    <p className="mt-1 max-w-xl text-sm text-ink-500">{h.description}</p>
                    <p className="mt-1 text-xs text-ink-400">Warden: {sum.warden?.name ?? 'Not assigned'}</p>
                  </div>
                </div>
                <div className="w-full max-w-xs">
                  <div className="flex justify-between text-xs">
                    <span className="text-ink-500">
                      {sum.stats.occupied}/{sum.stats.usableBeds} beds · {sum.stats.available} vacant
                    </span>
                    <span className="font-semibold">{sum.stats.percent}%</span>
                  </div>
                  <Progress value={sum.stats.percent} tone="brand" className="mt-1.5" label={`${h.name} occupancy`} />
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="secondary" icon={<Pencil className="h-3.5 w-3.5" />} onClick={() => setHostelForm({ ...h })}>
                      Edit
                    </Button>
                    <Button size="sm" variant="secondary" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => setBlockForm({ hostelId: h.id, name: '', code: '' })}>
                      Add block
                    </Button>
                  </div>
                </div>
              </div>
              <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
                {sum.blocks.map((b) => {
                  const bs = blockSummary(db, b.id);
                  return (
                    <div key={b.id} className="rounded-lg border border-paper-200 p-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold">{b.name}</h3>
                        <div className="flex gap-1">
                          <button type="button" aria-label={`Edit ${b.name}`} onClick={() => setBlockForm({ ...b })} className="rounded p-1 text-ink-400 hover:bg-paper-100 hover:text-ink-800">
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button type="button" aria-label={`Delete ${b.name}`} onClick={() => setConfirm({ kind: 'block', id: b.id, label: b.name })} className="rounded p-1 text-ink-400 hover:bg-paper-100 hover:text-brand-700">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-ink-500">
                        {bs.stats.rooms} rooms · {bs.stats.occupied}/{bs.stats.usableBeds} beds · {bs.stats.percent}%
                      </p>
                      <ul className="mt-3 space-y-2">
                        {bs.floors.map((f) => {
                          const fs = capacityStats(db, (r) => r.floorId === f.id);
                          return (
                            <li key={f.id} className="flex items-center gap-3 text-sm">
                              <span className="w-20 shrink-0 text-ink-600">{f.label}</span>
                              <Progress value={fs.percent} className="flex-1" label={`${f.label} floor occupancy`} />
                              <Link href={`/admin/rooms?block=${b.id}`} className="w-16 shrink-0 text-right text-xs tabular-nums text-ink-500 hover:text-brand-700">
                                {fs.rooms} rooms
                              </Link>
                              {fs.rooms === 0 && (
                                <button type="button" aria-label={`Remove ${f.label} floor`} onClick={() => setConfirm({ kind: 'floor', id: f.id, label: `${b.name} ${f.label} floor` })} className="text-ink-300 hover:text-brand-700">
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                      <Button size="sm" variant="ghost" className="mt-3" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => act.run(() => addFloor(b.id), (f) => `${f.label} floor added to ${b.name}.`)}>
                        Add floor
                      </Button>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <Modal
        open={!!hostelForm}
        onClose={() => setHostelForm(null)}
        title={hostelForm?.id ? 'Edit hostel' : 'Add hostel'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setHostelForm(null)}>Cancel</Button>
            <Button type="submit" form="hostel-form" loading={act.pending}>Save</Button>
          </>
        }
      >
        {hostelForm && (
          <form
            id="hostel-form"
            className="grid gap-4 sm:grid-cols-2"
            noValidate
            onSubmit={async (e) => {
              e.preventDefault();
              const r = await act.run(() => saveHostel(hostelForm), (h) => `${h.name} saved.`);
              if (r) setHostelForm(null);
            }}
          >
            <TextInput label="Name" required value={hostelForm.name} onChange={(e) => setHostelForm({ ...hostelForm, name: e.target.value })} error={act.errorFor('name')} wrapperClassName="sm:col-span-2" />
            <TextInput label="Code" required value={hostelForm.code} onChange={(e) => setHostelForm({ ...hostelForm, code: e.target.value })} error={act.errorFor('code')} />
            <SelectInput label="Type" value={hostelForm.type} onChange={(e) => setHostelForm({ ...hostelForm, type: e.target.value as Hostel['type'] })} options={[{ value: 'boys', label: 'Boys' }, { value: 'girls', label: 'Girls' }]} />
            <SelectInput label="Warden" placeholder="Not assigned" value={hostelForm.wardenId ?? ''} onChange={(e) => setHostelForm({ ...hostelForm, wardenId: e.target.value || undefined })} options={wardens.map((w) => ({ value: w.id, label: w.name }))} />
            <SelectInput label="Status" value={hostelForm.active ? 'active' : 'inactive'} onChange={(e) => setHostelForm({ ...hostelForm, active: e.target.value === 'active' })} options={[{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }]} />
            <TextArea label="Description" rows={3} value={hostelForm.description} onChange={(e) => setHostelForm({ ...hostelForm, description: e.target.value })} wrapperClassName="sm:col-span-2" />
          </form>
        )}
      </Modal>
      <Modal
        open={!!blockForm}
        onClose={() => setBlockForm(null)}
        title={blockForm?.id ? 'Edit block' : 'Add block'}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setBlockForm(null)}>Cancel</Button>
            <Button type="submit" form="block-form" loading={act.pending}>Save</Button>
          </>
        }
      >
        {blockForm && (
          <form
            id="block-form"
            className="space-y-4"
            noValidate
            onSubmit={async (e) => {
              e.preventDefault();
              const r = await act.run(() => saveBlock(blockForm), (b) => `${b.name} saved.`);
              if (r) setBlockForm(null);
            }}
          >
            <TextInput label="Block name" required value={blockForm.name} onChange={(e) => setBlockForm({ ...blockForm, name: e.target.value })} error={act.errorFor('name')} placeholder="e.g. Block D" />
            <TextInput label="Code" required value={blockForm.code} onChange={(e) => setBlockForm({ ...blockForm, code: e.target.value })} error={act.errorFor('code')} placeholder="e.g. D" hint="Used as the room-number prefix" />
          </form>
        )}
      </Modal>
      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={`Delete ${confirm?.label}?`}
        message={confirm?.kind === 'block' ? 'Blocks can only be deleted once all their rooms are removed.' : 'This floor has no rooms and will be removed.'}
        confirmLabel="Delete"
        tone="danger"
        loading={act.pending}
        onConfirm={async () => {
          if (!confirm) return;
          await act.run(() => (confirm.kind === 'block' ? deleteBlock(confirm.id) : deleteFloor(confirm.id)), `${confirm.label} deleted.`);
          setConfirm(null);
        }}
      />
    </>
  );
}
