'use client';

import { capacityStats } from '@/lib/services/roomService';
import { useDb } from '@/lib/store/store';

export function FacilityStats() {
  const db = useDb();
  const boys = capacityStats(db, (r) => r.hostelId === 'h_boys');
  const girls = capacityStats(db, (r) => r.hostelId === 'h_girls');
  return (
    <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
      {[
        [db.hostels.length, 'Hostels'],
        [db.rooms.length, 'Rooms'],
        [boys.totalBeds, "Boys' beds"],
        [girls.totalBeds, "Girls' beds"],
      ].map(([v, l]) => (
        <div key={l as string} className="rounded-lg border border-paper-200 bg-white p-3">
          <dd className="text-xl font-bold tabular-nums text-ink-900">{v}</dd>
          <dt className="text-xs text-ink-500">{l}</dt>
        </div>
      ))}
    </dl>
  );
}
