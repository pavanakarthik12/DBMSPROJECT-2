'use client';

import { GateStatus } from '@/components/shared/GateStatus';
import { useDb } from '@/lib/store/store';
import { formatClock, formatDate } from '@/lib/utils';

export function SpecialTimings() {
  const { settings } = useDb();
  return (
    <div className="space-y-8">
      <GateStatus />
      <div>
        <h2 className="text-lg font-bold">Special timings</h2>
        {settings.gate.special.length ? (
          <ul className="mt-4 divide-y divide-paper-200 rounded-lg border border-paper-200 bg-white">
            {settings.gate.special.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <span>
                  <span className="block font-medium text-ink-900">{s.label}</span>
                  <span className="text-xs text-ink-400">{formatDate(s.date)}</span>
                </span>
                <span className="tabular-nums font-semibold text-brand-700">Closes {formatClock(s.close)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-ink-500">No special timings are scheduled.</p>
        )}
      </div>
      <div>
        <h2 className="text-lg font-bold">Holidays</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-600">{settings.gate.holidayNote}</p>
      </div>
    </div>
  );
}
