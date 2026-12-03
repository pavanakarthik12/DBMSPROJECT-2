'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { Logo } from '@/components/art/Logo';
import { buttonClass } from '@/components/ui/Button';
import { homeFor } from '@/lib/auth/permissions';
import { useSession } from '@/lib/store/store';
import { cn } from '@/lib/utils';

export const SITE_NAV = [
  { href: '/about', label: 'About' },
  { href: '/facilities', label: 'Facilities' },
  { href: '/food', label: 'Food' },
  { href: '/timings', label: 'Timings' },
  { href: '/rules', label: 'Rules' },
  { href: '/how-it-works', label: 'How it works' },
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const session = useSession();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-paper-200 bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/80">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label="VJIT Hostel home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-0.5 xl:flex">
          {SITE_NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn('whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors', pathname === n.href ? 'text-brand-700' : 'text-ink-600 hover:text-ink-900')}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {session ? (
            <Link href={homeFor(session.role)} className={buttonClass('ink', 'md', 'hidden sm:inline-flex')}>
              Open portal <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <Link href="/login" className={buttonClass('primary', 'md', 'hidden sm:inline-flex')}>
              Sign in
            </Link>
          )}
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-ink-800 hover:bg-paper-100 xl:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="animate-fade-in border-t border-paper-200 bg-paper xl:hidden">
          <nav aria-label="Mobile" className="container-page grid gap-1 py-3">
            {SITE_NAV.map((n) => (
              <Link key={n.href} href={n.href} className={cn('rounded-md px-3 py-2.5 text-sm font-medium', pathname === n.href ? 'bg-white text-brand-700' : 'text-ink-700')}>
                {n.label}
              </Link>
            ))}
            <Link href={session ? homeFor(session.role) : '/login'} className={buttonClass(session ? 'ink' : 'primary', 'lg', 'mt-2')}>
              {session ? 'Open portal' : 'Sign in'}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
