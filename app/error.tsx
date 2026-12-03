'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { EmptyArt } from '@/components/art/Scenes';
import { Button, buttonClass } from '@/components/ui/Button';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <EmptyArt kind="tools" className="h-32 w-44" />
      <h1 className="mt-6 text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 max-w-sm text-sm text-ink-500">An unexpected problem stopped this page from loading. Your data is safe — try again, or head back home.</p>
      <div className="mt-6 flex gap-3">
        <Button onClick={reset}>Try again</Button>
        <Link href="/" className={buttonClass('secondary', 'md')}>
          Go home
        </Link>
      </div>
    </main>
  );
}
