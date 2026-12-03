import type { ReactNode } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { Tone } from '@/lib/labels';
import { cn, initials } from '@/lib/utils';

const TONES: Record<Tone, string> = {
  neutral: 'bg-paper-100 text-ink-600 ring-paper-300',
  info: 'bg-ink-50 text-ink-700 ring-ink-200',
  success: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  warning: 'bg-marigold-100 text-marigold-700 ring-marigold-300',
  danger: 'bg-brand-50 text-brand-700 ring-brand-200',
  brand: 'bg-brand-600 text-white ring-brand-600',
  ink: 'bg-ink-800 text-white ring-ink-800',
};

const DOTS: Record<Tone, string> = {
  neutral: 'bg-ink-300',
  info: 'bg-ink-500',
  success: 'bg-emerald-600',
  warning: 'bg-marigold-500',
  danger: 'bg-brand-600',
  brand: 'bg-white',
  ink: 'bg-white',
};

export function Badge({ tone = 'neutral', children, dot, className }: { tone?: Tone; children: ReactNode; dot?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded px-2 py-0.5 text-2xs font-semibold ring-1 ring-inset', TONES[tone], className)}>
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', DOTS[tone])} aria-hidden />}
      {children}
    </span>
  );
}

export function StatusBadge({ meta }: { meta: { label: string; tone: Tone } }) {
  return (
    <Badge tone={meta.tone} dot>
      {meta.label}
    </Badge>
  );
}

export function Card({ children, className, as: As = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'article' }) {
  return <As className={cn('card min-w-0', className)}>{children}</As>;
}

export function CardHeader({ title, description, action, className }: { title: ReactNode; description?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex items-start justify-between gap-3 border-b border-paper-100 px-5 py-4', className)}>
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-ink-900">{title}</h3>
        {description && <p className="mt-0.5 text-xs text-ink-400">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
  breadcrumbs,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  breadcrumbs?: { label: string; href?: string }[];
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {breadcrumbs && (
          <nav aria-label="Breadcrumb" className="mb-2 flex flex-wrap items-center gap-1 text-xs text-ink-400">
            {breadcrumbs.map((b, i) => (
              <span key={i} className="inline-flex items-center gap-1">
                {b.href ? (
                  <Link href={b.href} className="hover:text-ink-800">
                    {b.label}
                  </Link>
                ) : (
                  <span className="text-ink-600">{b.label}</span>
                )}
                {i < breadcrumbs.length - 1 && <ChevronRight className="h-3 w-3" aria-hidden />}
              </span>
            ))}
          </nav>
        )}
        <h1 className="text-xl font-bold sm:text-2xl">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-ink-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  icon,
  tone = 'ink',
  href,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  tone?: 'ink' | 'brand' | 'success' | 'warning';
  href?: string;
}) {
  const iconTone = { ink: 'bg-ink-50 text-ink-700', brand: 'bg-brand-50 text-brand-700', success: 'bg-emerald-50 text-emerald-700', warning: 'bg-marigold-100 text-marigold-700' }[tone];
  const body = (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-medium text-ink-500">{label}</p>
        <p className="mt-1 text-2xl font-bold tabular-nums text-ink-900">{value}</p>
        {hint && <p className="mt-1 text-xs leading-snug text-ink-400">{hint}</p>}
      </div>
      {icon && <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-md', iconTone)}>{icon}</span>}
    </div>
  );
  if (href) {
    return (
      <Link href={href} className="card block p-4 transition-colors hover:border-ink-200">
        {body}
      </Link>
    );
  }
  return <div className="card p-4">{body}</div>;
}

export function Avatar({ name, size = 'md', tone = 'ink' }: { name: string; size?: 'sm' | 'md' | 'lg' | 'xl'; tone?: 'ink' | 'brand' | 'paper' }) {
  const s = { sm: 'h-7 w-7 text-2xs', md: 'h-9 w-9 text-xs', lg: 'h-12 w-12 text-sm', xl: 'h-20 w-20 text-xl' }[size];
  const t = { ink: 'bg-ink-800 text-white', brand: 'bg-brand-600 text-white', paper: 'bg-paper-100 text-ink-700 ring-1 ring-paper-300' }[tone];
  return (
    <span className={cn('inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold', s, t)} aria-hidden>
      {initials(name)}
    </span>
  );
}

export function Progress({ value, tone = 'ink', className, label }: { value: number; tone?: 'ink' | 'brand' | 'success' | 'warning'; className?: string; label?: string }) {
  const bar = { ink: 'bg-ink-800', brand: 'bg-brand-600', success: 'bg-emerald-600', warning: 'bg-marigold-500' }[tone];
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-paper-200', className)} role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className={cn('h-full rounded-full transition-[width] duration-500', bar)} style={{ width: `${v}%` }} />
    </div>
  );
}

export function KeyValue({ items, columns = 2 }: { items: { label: string; value: ReactNode }[]; columns?: 1 | 2 | 3 }) {
  return (
    <dl className={cn('grid gap-x-6 gap-y-4', columns === 1 ? 'grid-cols-1' : columns === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3')}>
      {items.map((it) => (
        <div key={it.label} className="min-w-0">
          <dt className="text-2xs font-semibold uppercase tracking-wider text-ink-400">{it.label}</dt>
          <dd className="mt-1 break-words text-sm text-ink-900">{it.value || '—'}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-shimmer rounded-md bg-paper-200', className)} aria-hidden />;
}

export function PageSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-8 w-64" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <Skeleton className="h-72" />
    </div>
  );
}
