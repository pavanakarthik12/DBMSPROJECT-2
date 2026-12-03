'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, Eye, EyeOff, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { CampusSkyline } from '@/components/art/Brand';
import { Logo } from '@/components/art/Logo';
import { HostelScene } from '@/components/art/Scenes';
import { DemoAccess } from '@/components/site/DemoAccess';
import { Avatar } from '@/components/ui/Display';
import { Button } from '@/components/ui/Button';
import { TextInput } from '@/components/ui/Form';
import { DEMO_ACCOUNTS, MORE_DEMO_ACCOUNTS, signIn, signInAs, signOut } from '@/lib/auth/authService';
import { homeFor } from '@/lib/auth/permissions';
import { ROLE_LABEL } from '@/lib/labels';
import { errorMessage, ServiceError } from '@/lib/services/core';
import { useHydrated, useSession } from '@/lib/store/store';

export function LoginScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const session = useSession();
  const hydrated = useHydrated();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<{ field?: string; message: string } | null>(null);
  const [pending, setPending] = useState(false);
  const [more, setMore] = useState(false);

  const next = params.get('next');
  const destination = (role: Parameters<typeof homeFor>[0]) => (next && next.startsWith(role === 'student' ? '/student' : '/admin') ? next : homeFor(role));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    setError(null);
    await new Promise((r) => setTimeout(r, 400));
    try {
      const s = signIn(email, password);
      toast.success(`Welcome, ${s.name.split(' ')[0]}`);
      router.push(destination(s.role));
    } catch (err) {
      setError({ field: err instanceof ServiceError ? err.field : undefined, message: errorMessage(err) });
      setPending(false);
    }
  };

  const quick = async (mail: string) => {
    try {
      const s = signInAs(mail);
      toast.success(`Signed in as ${s.name}`);
      router.push(destination(s.role));
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const fill = (mail: string, pass: string) => {
    setEmail(mail);
    setPassword(pass);
    setError(null);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      {/* Left: art + welcome */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink-800 p-10 text-white lg:flex">
        <CampusSkyline className="pointer-events-none absolute inset-x-0 bottom-0 opacity-30" />
        <Link href="/" aria-label="VJIT Hostel home">
          <Logo inverted />
        </Link>
        <div className="mx-auto w-full max-w-lg">
          <HostelScene className="rounded-xl" />
          <h2 className="mt-8 text-2xl font-bold text-white">One place for hostel life, services and management.</h2>
          <p className="mt-2 text-sm text-ink-200">Rooms, mess, complaints, leave, notices and fees — for students, wardens and the hostel office.</p>
        </div>
        <p className="relative text-xs text-ink-300">
          <span className="mr-2 rounded bg-marigold-500 px-1.5 py-0.5 text-2xs font-bold uppercase tracking-wider text-ink-900">Demo mode</span>
          Sample data only · stored in this browser
        </p>
      </aside>

      {/* Right: sign in */}
      <main className="flex flex-col px-5 py-8 sm:px-10">
        <div className="flex items-center justify-between lg:justify-end">
          <Link href="/" className="lg:hidden" aria-label="VJIT Hostel home">
            <Logo />
          </Link>
          <Link href="/" className="inline-flex items-center gap-1 text-sm font-medium text-ink-500 hover:text-ink-900">
            <ArrowLeft className="h-4 w-4" /> Back to site
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          {hydrated && session ? (
            <div className="animate-slide-up">
              <p className="eyebrow">Welcome back</p>
              <div className="mt-4 flex items-center gap-4 rounded-lg border border-paper-200 bg-white p-4">
                <Avatar name={session.name} size="lg" tone={session.role === 'student' ? 'brand' : 'ink'} />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink-900">{session.name}</p>
                  <p className="truncate text-xs text-ink-500">
                    {ROLE_LABEL[session.role]} · {session.email}
                  </p>
                </div>
              </div>
              <Button className="mt-4 w-full" size="lg" onClick={() => router.push(homeFor(session.role))}>
                Continue as {session.name.split(' ')[0]} <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="ghost" className="mt-2 w-full" icon={<LogOut className="h-4 w-4" />} onClick={() => { signOut(); toast('Signed out'); }}>
                Use a different account
              </Button>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold">Sign in to VJIT Hostel</h1>
              <p className="mt-1 text-sm text-ink-500">Choose how you want to explore — or sign in with an account.</p>

              <div className="mt-6 grid grid-cols-2 gap-2">
                <Button variant="primary" size="lg" onClick={() => quick(DEMO_ACCOUNTS[0].email)}>
                  Continue as Raj Kumar
                </Button>
                <Button variant="ink" size="lg" onClick={() => quick(DEMO_ACCOUNTS[1].email)}>
                  Continue as Admin
                </Button>
              </div>

              <div className="my-6 flex items-center gap-3 text-2xs font-semibold uppercase tracking-wider text-ink-300">
                <span className="h-px flex-1 bg-paper-300" /> or sign in with email <span className="h-px flex-1 bg-paper-300" />
              </div>

              <form onSubmit={submit} className="space-y-4" noValidate>
                <TextInput
                  label="Email"
                  type="email"
                  autoComplete="username"
                  placeholder="you@demo.vjit.local"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={error?.field === 'email' ? error.message : undefined}
                />
                <div className="relative">
                  <TextInput
                    label="Password"
                    type={show ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={error && error.field !== 'email' ? error.message : undefined}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShow((v) => !v)}
                    className="absolute right-2 top-[30px] rounded p-1 text-ink-400 hover:text-ink-800"
                    aria-label={show ? 'Hide password' : 'Show password'}
                  >
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <Button type="submit" size="lg" className="w-full" loading={pending}>
                  Sign in
                </Button>
              </form>

              <section aria-labelledby="demo-access" className="mt-8">
                <h2 id="demo-access" className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                  Demo access
                </h2>
                <DemoAccess className="mt-3" />
                <button type="button" onClick={() => setMore((v) => !v)} className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-ink-500 hover:text-ink-900" aria-expanded={more}>
                  All demo credentials <ChevronDown className={`h-3.5 w-3.5 transition-transform ${more ? 'rotate-180' : ''}`} />
                </button>
                {more && (
                  <ul className="mt-3 divide-y divide-paper-200 rounded-lg border border-paper-200 bg-white text-xs">
                    {[...DEMO_ACCOUNTS, ...MORE_DEMO_ACCOUNTS].map((a) => (
                      <li key={a.email}>
                        <button type="button" onClick={() => fill(a.email, a.password)} className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left hover:bg-paper">
                          <span className="min-w-0">
                            <span className="block font-semibold text-ink-900">{ROLE_LABEL[a.role]}</span>
                            <span className="block truncate text-ink-400">{a.description}</span>
                          </span>
                          <span className="shrink-0 text-right font-mono text-2xs text-ink-600">
                            {a.email}
                            <br />
                            {a.password}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
        </div>
        <p className="text-center text-xs text-ink-400">Demo authentication · Supabase Auth will replace it in production.</p>
      </main>
    </div>
  );
}
