'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, ExternalLink, HelpCircle, LogOut, Menu, RotateCcw, User } from 'lucide-react';
import { toast } from 'sonner';
import { Logo, LogoMark } from '@/components/art/Logo';
import { Avatar, PageSkeleton } from '@/components/ui/Display';
import { ConfirmDialog, Drawer } from '@/components/ui/Overlay';
import { signOut } from '@/lib/auth/authService';
import { homeFor } from '@/lib/auth/permissions';
import { ROLE_LABEL } from '@/lib/labels';
import { IS_DEMO } from '@/lib/repositories';
import { resetDemoData } from '@/lib/services/settingsService';
import { deliverDueNotices } from '@/lib/services/noticeService';
import { useDb, useHydrated, useSession } from '@/lib/store/store';
import { cn } from '@/lib/utils';
import { GlobalSearch } from './GlobalSearch';
import { NotificationBell } from './NotificationBell';

export interface NavItem {
  href: string;
  label: string;
  icon: typeof User;
  badge?: number;
  section?: string;
}

function isActive(pathname: string, href: string, root: string) {
  return href === root ? pathname === root : pathname === href || pathname.startsWith(`${href}/`);
}

function NavList({ items, root, pathname, dark, onNavigate }: { items: NavItem[]; root: string; pathname: string; dark: boolean; onNavigate?: () => void }) {
  let section = '';
  return (
    <ul className="space-y-0.5">
      {items.map((item) => {
        const active = isActive(pathname, item.href, root);
        const header = item.section && item.section !== section;
        if (item.section) section = item.section;
        return (
          <li key={item.href}>
            {header && <p className={cn('mb-1 mt-5 px-3 text-2xs font-semibold uppercase tracking-wider', dark ? 'text-ink-300' : 'text-ink-400')}>{item.section}</p>}
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                dark
                  ? active
                    ? 'bg-ink-700 text-white'
                    : 'text-ink-200 hover:bg-ink-700/60 hover:text-white'
                  : active
                    ? 'bg-brand-50 text-brand-800'
                    : 'text-ink-600 hover:bg-paper-100 hover:text-ink-900',
              )}
            >
              {active && <span className={cn('absolute inset-y-1.5 left-0 w-[3px] rounded-r', dark ? 'bg-brand-500' : 'bg-brand-600')} aria-hidden />}
              <item.icon className="h-[18px] w-[18px] shrink-0" aria-hidden />
              <span className="flex-1 truncate">{item.label}</span>
              {!!item.badge && (
                <span className={cn('rounded px-1.5 py-0.5 text-2xs font-bold tabular-nums', dark ? 'bg-brand-600 text-white' : 'bg-brand-600 text-white')}>{item.badge}</span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function UserMenu({ area }: { area: 'student' | 'admin' }) {
  const session = useSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  if (!session) return null;

  const logout = () => {
    signOut();
    toast('Signed out', { description: 'See you soon.' });
    router.push('/login');
  };

  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen((v) => !v)} className="flex items-center gap-2 rounded-md p-1 pr-2 hover:bg-paper-100" aria-expanded={open} aria-label="Account menu">
        <Avatar name={session.name} size="sm" tone={area === 'student' ? 'brand' : 'ink'} />
        <span className="hidden text-left leading-tight md:block">
          <span className="block max-w-[140px] truncate text-sm font-semibold text-ink-900">{session.name}</span>
          <span className="block text-2xs text-ink-400">{ROLE_LABEL[session.role]}</span>
        </span>
        <ChevronDown className="hidden h-4 w-4 text-ink-400 md:block" aria-hidden />
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-50 w-60 animate-slide-up overflow-hidden rounded-lg border border-paper-200 bg-white py-1 shadow-pop">
          <div className="border-b border-paper-100 px-4 py-3">
            <p className="truncate text-sm font-semibold">{session.name}</p>
            <p className="truncate text-xs text-ink-400">{session.email}</p>
          </div>
          {area === 'student' && (
            <Link href="/student/profile" onClick={() => setOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-ink-700 hover:bg-paper">
              <User className="h-4 w-4" /> My profile
            </Link>
          )}
          <Link href={`/${area}/help`} onClick={() => setOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-ink-700 hover:bg-paper">
            <HelpCircle className="h-4 w-4" /> Help & guides
          </Link>
          <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-ink-700 hover:bg-paper">
            <ExternalLink className="h-4 w-4" /> Public website
          </Link>
          {IS_DEMO && (
            <button type="button" onClick={() => { setOpen(false); setConfirmReset(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-ink-700 hover:bg-paper">
              <RotateCcw className="h-4 w-4" /> Reset demo data
            </button>
          )}
          <button type="button" onClick={logout} className="flex w-full items-center gap-2 border-t border-paper-100 px-4 py-2.5 text-left text-sm font-medium text-brand-700 hover:bg-brand-50">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      )}
      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset demo data?"
        message="Every change made in this browser — new students, allocations, complaints, leave, notices and payments — will be replaced with the original demo dataset. You will stay signed in."
        confirmLabel="Reset data"
        tone="danger"
        onConfirm={() => {
          resetDemoData();
          setConfirmReset(false);
          toast.success('Demo data restored to its original state.');
        }}
      />
    </div>
  );
}

export function DemoBadge() {
  if (!IS_DEMO) return null;
  return (
    <span className="hidden items-center rounded bg-marigold-100 px-2 py-1 text-2xs font-bold uppercase tracking-wider text-marigold-700 ring-1 ring-inset ring-marigold-300 sm:inline-flex" title="Running on demo data stored in this browser">
      Demo mode
    </span>
  );
}

/** Guards a portal area: waits for hydration, redirects anonymous users, enforces role. */
export function useAreaGuard(area: 'student' | 'admin') {
  const session = useSession();
  const db = useDb();
  const hydrated = useHydrated();
  const router = useRouter();
  const pathname = usePathname();
  // The session must still match a live account: a deactivated student, or an account
  // removed by a demo reset, is signed out instead of seeing empty screens.
  const user = session ? db.users.find((u) => u.id === session.userId) : undefined;
  const valid = !!user && user.active && (user.role !== 'student' || db.students.some((s) => s.id === user.studentId));
  const allowed = !!session && valid && (area === 'student' ? session.role === 'student' : session.role !== 'student');
  useEffect(() => {
    if (!hydrated) return;
    if (session && !valid) {
      signOut();
      toast.error('Your account is no longer active. Please sign in again.');
      router.replace('/login');
      return;
    }
    if (!session) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (!allowed) {
      toast.error(area === 'admin' ? 'The admin portal is for hostel staff only.' : 'The student portal is for residents only.');
      router.replace(homeFor(session.role));
    }
  }, [hydrated, session, valid, allowed, router, pathname, area]);
  // Announce scheduled notices whose publish date has arrived.
  useEffect(() => {
    if (hydrated && allowed) deliverDueNotices();
  }, [hydrated, allowed]);
  return { ready: hydrated && allowed, session };
}

export function PortalShell({
  area,
  nav,
  mobileTabs,
  children,
}: {
  area: 'student' | 'admin';
  nav: NavItem[];
  mobileTabs?: NavItem[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { ready } = useAreaGuard(area);
  const [drawer, setDrawer] = useState(false);
  const root = `/${area}`;
  const dark = area === 'admin';
  useEffect(() => setDrawer(false), [pathname]);

  return (
    <div className="min-h-screen bg-paper">
      {/* Desktop sidebar */}
      <aside className={cn('fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r lg:flex', dark ? 'border-ink-700 bg-ink-800' : 'border-paper-200 bg-white')}>
        <div className={cn('flex h-16 items-center border-b px-4', dark ? 'border-ink-700' : 'border-paper-200')}>
          <Link href={root} aria-label="Portal home">
            <Logo inverted={dark} />
          </Link>
        </div>
        <nav aria-label="Portal" className="scrollbar-thin flex-1 overflow-y-auto px-3 py-4">
          <NavList items={nav} root={root} pathname={pathname} dark={dark} />
        </nav>
        <div className={cn('border-t px-4 py-3 text-2xs', dark ? 'border-ink-700 text-ink-300' : 'border-paper-200 text-ink-400')}>
          {area === 'admin' ? 'Hostel administration' : 'Student portal'} · {IS_DEMO ? 'demo data' : 'live'}
        </div>
      </aside>

      {/* Mobile drawer */}
      <Drawer open={drawer} onClose={() => setDrawer(false)} side="left" width="max-w-[280px]" title={<Logo compact={false} />}>
        <nav aria-label="Portal mobile">
          <NavList items={nav} root={root} pathname={pathname} dark={false} onNavigate={() => setDrawer(false)} />
        </nav>
      </Drawer>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-paper-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            className={cn('inline-flex h-9 w-9 items-center justify-center rounded-md text-ink-700 hover:bg-paper-100 lg:hidden', area === 'student' && 'hidden')}
            onClick={() => setDrawer(true)}
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href={root} className="lg:hidden" aria-label="Portal home">
            <LogoMark className="h-8 w-8" />
          </Link>
          {area === 'admin' ? <GlobalSearch className="max-w-md flex-1" /> : <div className="flex-1" />}
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <DemoBadge />
            <NotificationBell />
            <UserMenu area={area} />
          </div>
        </header>

        <main id="main" className={cn('mx-auto w-full px-4 py-6 sm:px-6 lg:py-8', area === 'admin' ? 'max-w-[1400px]' : 'max-w-6xl', mobileTabs && 'pb-24 lg:pb-8')}>
          {ready ? children : <PageSkeleton />}
        </main>
      </div>

      {/* Student mobile bottom tabs */}
      {mobileTabs && (
        <nav aria-label="Quick navigation" className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-paper-200 bg-white lg:hidden">
          <ul className="grid grid-cols-5">
            {mobileTabs.map((t) => {
              const active = isActive(pathname, t.href, root);
              return (
                <li key={t.href}>
                  <Link href={t.href} aria-current={active ? 'page' : undefined} className={cn('relative flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium', active ? 'text-brand-700' : 'text-ink-500')}>
                    {active && <span className="absolute inset-x-6 top-0 h-0.5 rounded-b bg-brand-600" aria-hidden />}
                    <span className="relative">
                      <t.icon className="h-5 w-5" aria-hidden />
                      {!!t.badge && <span className="absolute -right-2 -top-1 rounded-full bg-brand-600 px-1 text-[9px] font-bold leading-[14px] text-white">{t.badge}</span>}
                    </span>
                    {t.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <button type="button" onClick={() => setDrawer(true)} className="flex w-full flex-col items-center gap-0.5 py-2 text-[11px] font-medium text-ink-500">
                <Menu className="h-5 w-5" aria-hidden />
                More
              </button>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
