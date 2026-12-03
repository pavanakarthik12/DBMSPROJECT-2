'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { useDebounced } from '@/lib/hooks';
import { globalSearch } from '@/lib/services/searchService';
import { useDb } from '@/lib/store/store';
import { cn } from '@/lib/utils';

export function GlobalSearch({ className }: { className?: string }) {
  const db = useDb();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const dq = useDebounced(q, 120);
  const results = useMemo(() => globalSearch(db, dq, 4), [db, dq]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.current?.focus();
        setOpen(true);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, []);

  useEffect(() => setActive(0), [dq]);

  const go = (href: string) => {
    setOpen(false);
    setQ('');
    router.push(href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(results.length, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[active]) go(results[active].href);
      else if (q.trim()) go(`/admin/search?q=${encodeURIComponent(q.trim())}`);
    } else if (e.key === 'Escape') {
      setOpen(false);
      input.current?.blur();
    }
  };

  let lastGroup = '';
  return (
    <div ref={box} className={cn('relative', className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" aria-hidden />
      <input
        ref={input}
        type="search"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Search students, rooms, complaints…"
        aria-label="Global search"
        role="combobox"
        aria-expanded={open && dq.length >= 2}
        aria-controls="global-search-results"
        className="input h-9 bg-paper pl-9 pr-14"
      />
      <kbd className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 rounded border border-paper-300 bg-white px-1.5 text-2xs font-semibold text-ink-400 sm:block">Ctrl K</kbd>
      {open && dq.length >= 2 && (
        <div id="global-search-results" role="listbox" className="absolute left-0 right-0 top-11 z-50 max-h-[70vh] animate-slide-up overflow-y-auto rounded-lg border border-paper-200 bg-white py-1 shadow-pop">
          {results.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-ink-500">No matches for “{dq}”.</p>
          ) : (
            results.map((r, i) => {
              const header = r.group !== lastGroup;
              lastGroup = r.group;
              return (
                <div key={`${r.group}-${r.id}`}>
                  {header && <p className="px-4 pb-1 pt-3 text-2xs font-semibold uppercase tracking-wider text-ink-400">{r.group}</p>}
                  <button
                    type="button"
                    role="option"
                    aria-selected={i === active}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(r.href)}
                    className={cn('block w-full px-4 py-2 text-left', i === active ? 'bg-paper-100' : '')}
                  >
                    <span className="block truncate text-sm font-medium text-ink-900">{r.title}</span>
                    <span className="block truncate text-xs text-ink-500">{r.subtitle}</span>
                  </button>
                </div>
              );
            })
          )}
          <button
            type="button"
            onClick={() => go(`/admin/search?q=${encodeURIComponent(dq)}`)}
            className={cn('mt-1 block w-full border-t border-paper-100 px-4 py-2.5 text-left text-xs font-semibold text-brand-700', active === results.length && 'bg-paper-100')}
          >
            See all results for “{dq}” →
          </button>
        </div>
      )}
    </div>
  );
}
