import { cn } from '@/lib/utils';

/**
 * Lightweight, dependency-free charts. Every value passed in is computed
 * from the live dataset by the calling page.
 */

const SERIES = ['#1C2951', '#DC143C', '#EFA52B', '#3F7D5C', '#7584AE', '#B87A12', '#F59DAC', '#A2ADCB', '#2A3A6B', '#931230'];

export function HBarChart({ data, format = (v) => String(v), max }: { data: { label: string; value: number; tone?: string; hint?: string }[]; format?: (v: number) => string; max?: number }) {
  const top = max ?? Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="space-y-3">
      {data.map((d, i) => (
        <li key={d.label}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-xs">
            <span className="truncate font-medium text-ink-700">{d.label}</span>
            <span className="shrink-0 tabular-nums text-ink-500">
              {format(d.value)}
              {d.hint && <span className="ml-1 text-ink-300">{d.hint}</span>}
            </span>
          </div>
          <div className="h-2 rounded-full bg-paper-200">
            <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${(d.value / top) * 100}%`, background: d.tone ?? SERIES[i % SERIES.length] }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ColumnChart({ data, height = 160, format = (v) => String(v) }: { data: { label: string; value: number; tone?: string }[]; height?: number; format?: (v: number) => string }) {
  const top = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="flex items-end gap-2" style={{ height }} role="img" aria-label={data.map((d) => `${d.label}: ${format(d.value)}`).join(', ')}>
      {data.map((d) => (
        <div key={d.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
          <span className="text-2xs font-semibold tabular-nums text-ink-600">{format(d.value)}</span>
          <div className="w-full max-w-[44px] rounded-t transition-[height] duration-500" style={{ height: `${Math.max(2, (d.value / top) * (height - 40))}px`, background: d.tone ?? '#1C2951' }} />
          <span className="w-full truncate text-center text-2xs text-ink-400">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

/** Stacked horizontal bar showing parts of a whole, with a legend. */
export function StackBar({ parts, className }: { parts: { label: string; value: number; color: string }[]; className?: string }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  return (
    <div className={className}>
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-paper-200">
        {parts.map((p) =>
          p.value > 0 ? <div key={p.label} title={`${p.label}: ${p.value}`} style={{ width: `${(p.value / total) * 100}%`, background: p.color }} /> : null,
        )}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-1.5 text-xs text-ink-600">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: p.color }} aria-hidden />
            {p.label}
            <span className="font-semibold tabular-nums text-ink-900">{p.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A ring gauge, drawn with stroke-dasharray (no gradients). */
export function Ring({ value, size = 120, stroke = 12, label, sub, color = '#DC143C', className }: { value: number; size?: number; stroke?: number; label: string; sub?: string; color?: string; className?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className={cn('relative inline-flex items-center justify-center', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${label}: ${Math.round(v)}%`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#EAE3D6" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${(v / 100) * c} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dasharray 600ms ease' }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="text-xl font-bold tabular-nums text-ink-900">{Math.round(v)}%</div>
        {sub && <div className="text-2xs text-ink-400">{sub}</div>}
      </div>
    </div>
  );
}

export const CHART_COLORS = SERIES;
