import Image from 'next/image';
import { cn } from '@/lib/utils';
import emblem from '@/public/assets/vjit/emblem.png';

/** The VJIT flame-shield emblem from the brand asset sheet. On dark backgrounds it sits on a white tile so the navy shield stays visible. */
export function LogoMark({ className, tile }: { className?: string; tile?: boolean }) {
  return (
    <span className={cn('inline-flex h-9 w-9 shrink-0 items-center justify-center', tile && 'rounded-md bg-white p-1', className)} aria-hidden>
      <Image src={emblem} alt="" className="h-full w-auto object-contain" priority />
    </span>
  );
}

export function Logo({ className, inverted, compact }: { className?: string; inverted?: boolean; compact?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark tile={inverted} />
      {!compact && (
        <span className="leading-none">
          <span className={cn('block text-[15px] font-extrabold tracking-tight', inverted ? 'text-white' : 'text-ink-900')}>
            VJIT <span className={inverted ? 'text-brand-300' : 'text-brand-600'}>HOSTEL</span>
          </span>
          <span className={cn('mt-1 block whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.16em]', inverted ? 'text-ink-200' : 'text-ink-400')}>Vidya Jyothi · Hyderabad</span>
        </span>
      )}
    </span>
  );
}
