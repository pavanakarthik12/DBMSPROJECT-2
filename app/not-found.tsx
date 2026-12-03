import Link from 'next/link';
import { Logo } from '@/components/art/Logo';
import { EmptyArt } from '@/components/art/Scenes';
import { buttonClass } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <Link href="/" aria-label="VJIT Hostel home">
        <Logo />
      </Link>
      <EmptyArt kind="search" className="mt-10 h-32 w-44" />
      <p className="mt-6 font-mono text-sm font-bold text-brand-600">404</p>
      <h1 className="mt-2 text-2xl font-bold">This room doesn&apos;t exist.</h1>
      <p className="mt-2 max-w-sm text-sm text-ink-500">The page you were looking for has moved or never existed. Let&apos;s get you back to the hostel.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className={buttonClass('primary', 'md')}>
          Go home
        </Link>
        <Link href="/login" className={buttonClass('secondary', 'md')}>
          Sign in
        </Link>
      </div>
    </main>
  );
}
