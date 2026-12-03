'use client';

import { DoorClosed, DoorOpen } from 'lucide-react';
import { useNow } from '@/lib/hooks';
import { formatCountdown, gateToday } from '@/lib/services/gateService';
import { useDb } from '@/lib/store/store';
import { cn } from '@/lib/utils';

/** Live gate status with a countdown based on the browser clock. */
export function GateStatus({ className, dense }: { className?: string; dense?: boolean }) {
  const { settings } = useDb();
  const now = useNow(15_000);
  if (!now) return <div className={cn('h-[104px] animate-shimmer rounded-lg bg-paper-200', className)} aria-hidden />;
  const g = gateToday(settings, now);
  const closingSoon = g.isOpen && g.msToClose < 60 * 60 * 1000;
  const Icon = g.isOpen ? DoorOpen : DoorClosed;
  return (
    <div className={cn('rounded-lg border p-4', g.isOpen ? (closingSoon ? 'border-marigold-300 bg-marigold-100' : 'border-paper-200 bg-white') : 'border-ink-700 bg-ink-800 text-white', className)}>
      <div className="flex items-start gap-3">
        <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-md', g.isOpen ? 'bg-ink-800 text-white' : 'bg-brand-600 text-white')}>
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className={cn('text-xs font-medium', g.isOpen ? 'text-ink-500' : 'text-ink-200')}>
            Gate · {g.label}
          </p>
          <p className={cn('mt-0.5 font-bold', dense ? 'text-base' : 'text-lg', g.isOpen ? 'text-ink-900' : 'text-white')}>
            {g.isOpen ? `Closes at ${g.closeLabel}` : g.msToOpen > 0 ? `Closed · opens at ${g.openLabel}` : `Closed since ${g.closeLabel}`}
          </p>
          <p className={cn('mt-0.5 text-xs', g.isOpen ? (closingSoon ? 'font-semibold text-marigold-700' : 'text-ink-500') : 'text-ink-200')} aria-live="polite">
            {g.isOpen ? `${formatCountdown(g.msToClose)} left to return` : g.msToOpen > 0 ? `Opens in ${formatCountdown(g.msToOpen)}` : 'Opens tomorrow morning'}
          </p>
        </div>
      </div>
    </div>
  );
}
