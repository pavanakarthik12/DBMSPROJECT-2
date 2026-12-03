'use client';

import { BrandStripes } from '@/components/art/Brand';
import type { ReactNode } from 'react';
import { DAY_LABEL, dayKeyOf, MEAL_LABEL, MEALS } from '@/lib/labels';
import { useHydrated, useDb } from '@/lib/store/store';
import { cn, formatClock } from '@/lib/utils';

export function SectionHeading({ eyebrow, title, children, align = 'left', className }: { eyebrow?: string; title: ReactNode; children?: ReactNode; align?: 'left' | 'center'; className?: string }) {
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="mt-2 text-2xl font-bold sm:text-3xl">{title}</h2>
      {children && <p className="mt-3 text-[15px] leading-relaxed text-ink-500">{children}</p>}
    </div>
  );
}

export function PageIntro({ eyebrow, title, children, art }: { eyebrow: string; title: string; children: ReactNode; art?: ReactNode }) {
  return (
    <section className="border-b border-paper-200">
      <div className="container-page grid items-center gap-10 py-12 md:grid-cols-[1.2fr_1fr] md:py-16">
        <div>
          <BrandStripes className="mb-3 !w-20" />
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{title}</h1>
          <div className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-500">{children}</div>
        </div>
        {art && <div className="mx-auto w-full max-w-sm md:max-w-md">{art}</div>}
      </div>
    </section>
  );
}

/** Today's menu straight from the live data — admin edits show up here. */
export function TodayMenu({ compact }: { compact?: boolean }) {
  const db = useDb();
  const hydrated = useHydrated();
  const day = hydrated ? dayKeyOf(new Date()) : 'mon';
  const menu = db.menu[day];
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">{hydrated ? `Today · ${DAY_LABEL[day]}` : 'Menu'}</p>
      <ul className={cn('mt-3 grid gap-3', compact ? 'grid-cols-1 sm:grid-cols-2' : 'sm:grid-cols-2')}>
        {MEALS.map((meal) => (
          <li key={meal} className="rounded-lg border border-paper-200 bg-white p-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-ink-900">{MEAL_LABEL[meal]}</span>
              <span className="text-2xs tabular-nums text-ink-400">
                {formatClock(db.settings.mealTimings[meal].start)} – {formatClock(db.settings.mealTimings[meal].end)}
              </span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{menu[meal].items.join(' · ')}</p>
            {menu[meal].special && <span className="mt-2 inline-block rounded bg-marigold-100 px-1.5 py-0.5 text-2xs font-semibold text-marigold-700">{menu[meal].special}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TimingsTable() {
  const { settings } = useDb();
  const g = settings.gate;
  const rows = [
    ['Weekdays (Mon–Fri)', formatClock(g.weekdayOpen), formatClock(g.weekdayClose)],
    ['Weekends (Sat–Sun)', formatClock(g.weekendOpen), formatClock(g.weekendClose)],
  ];
  return (
    <div className="card overflow-hidden">
      <table className="table-base">
        <thead>
          <tr>
            <th>Gate</th>
            <th>Opens</th>
            <th>Closes</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([a, b, c]) => (
            <tr key={a}>
              <td className="font-medium">{a}</td>
              <td className="tabular-nums">{b}</td>
              <td className="tabular-nums font-semibold text-brand-700">{c}</td>
            </tr>
          ))}
          {MEALS.map((m) => (
            <tr key={m}>
              <td className="font-medium">{MEAL_LABEL[m]}</td>
              <td className="tabular-nums">{formatClock(settings.mealTimings[m].start)}</td>
              <td className="tabular-nums">{formatClock(settings.mealTimings[m].end)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
