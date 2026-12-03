'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, ChefHat, GraduationCap, Loader2, ShieldCheck, UserCog } from 'lucide-react';
import { toast } from 'sonner';
import { DEMO_ACCOUNTS, signInAs } from '@/lib/auth/authService';
import { homeFor } from '@/lib/auth/permissions';
import { errorMessage } from '@/lib/services/core';
import type { Role } from '@/lib/types';
import { cn } from '@/lib/utils';

const ICONS: Partial<Record<Role, typeof GraduationCap>> = {
  student: GraduationCap,
  admin: ShieldCheck,
  warden: UserCog,
  mess_manager: ChefHat,
};

/** One-click demo sign-in for each role. */
export function DemoAccess({ variant = 'light', className }: { variant?: 'light' | 'dark'; className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  const go = async (email: string, label: string) => {
    setBusy(email);
    try {
      await new Promise((r) => setTimeout(r, 350));
      const session = signInAs(email);
      toast.success(`Signed in as ${session.name}`, { description: `${label} demo` });
      router.push(homeFor(session.role));
    } catch (err) {
      toast.error(errorMessage(err));
      setBusy(null);
    }
  };

  const dark = variant === 'dark';
  return (
    <div className={cn('grid grid-cols-1 gap-2 sm:grid-cols-2', className)}>
      {DEMO_ACCOUNTS.map((a) => {
        const Icon = ICONS[a.role] ?? ShieldCheck;
        const loading = busy === a.email;
        return (
          <button
            key={a.email}
            type="button"
            onClick={() => go(a.email, a.label)}
            disabled={!!busy}
            className={cn(
              'group flex items-center gap-3 rounded-lg border p-3 text-left transition-colors disabled:opacity-60',
              dark ? 'border-ink-600 bg-ink-800 hover:border-brand-400 hover:bg-ink-700' : 'border-paper-300 bg-white hover:border-ink-800',
            )}
          >
            <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-md', a.role === 'student' ? 'bg-brand-600 text-white' : dark ? 'bg-ink-700 text-white' : 'bg-ink-800 text-white')}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icon className="h-4 w-4" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className={cn('block text-sm font-semibold', dark ? 'text-white' : 'text-ink-900')}>Login as {a.label}</span>
              <span className={cn('block truncate text-xs', dark ? 'text-ink-200' : 'text-ink-400')}>{a.description}</span>
            </span>
            <ArrowRight className={cn('h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5', dark ? 'text-ink-200' : 'text-ink-300')} aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
