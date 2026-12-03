import type { ReactNode } from 'react';
import { EmptyArt, type EmptyKind } from '@/components/art/Scenes';
import { cn } from '@/lib/utils';

export function EmptyState({
  title,
  description,
  action,
  art = 'inbox',
  className,
  compact,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  art?: EmptyKind;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center text-center', compact ? 'px-4 py-8' : 'px-6 py-14', className)}>
      <EmptyArt kind={art} className={compact ? 'h-16 w-24' : undefined} />
      <h3 className={cn('font-semibold text-ink-900', compact ? 'mt-3 text-sm' : 'mt-4 text-base')}>{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-ink-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
