'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { PageHeader } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchInput } from '@/components/ui/Form';
import { useDebounced } from '@/lib/hooks';
import { globalSearch, type SearchResult } from '@/lib/services/searchService';
import { useDb } from '@/lib/store/store';

export default function SearchPage() {
  return (
    <Suspense>
      <SearchResults />
    </Suspense>
  );
}

function SearchResults() {
  const params = useSearchParams();
  const db = useDb();
  const [q, setQ] = useState(params.get('q') ?? '');
  useEffect(() => setQ(params.get('q') ?? ''), [params]);
  const dq = useDebounced(q, 150);
  const results = globalSearch(db, dq, 50);
  const groups = results.reduce<Record<string, SearchResult[]>>((acc, r) => {
    (acc[r.group] ??= []).push(r);
    return acc;
  }, {});

  return (
    <>
      <PageHeader title="Search" description="Students, rooms, hostels, complaints, leave, payments and staff." />
      <SearchInput value={q} onChange={setQ} placeholder="Search by name, ID, roll number, phone, room, code…" className="max-w-xl" />
      <div className="mt-6 space-y-6">
        {dq.trim().length < 2 ? (
          <div className="card">
            <EmptyState art="search" title="Start typing to search" description="Try “Raj”, “B-203”, “CMP-24”, a phone number or a department like “ECE”." />
          </div>
        ) : results.length === 0 ? (
          <div className="card">
            <EmptyState art="search" title={`No results for “${dq}”`} description="Check the spelling or try a shorter term." />
          </div>
        ) : (
          Object.entries(groups).map(([group, list]) => (
            <section key={group} className="card">
              <h2 className="border-b border-paper-100 px-5 py-3 text-sm font-semibold">
                {group} <span className="text-ink-400">· {list.length}</span>
              </h2>
              <ul className="divide-y divide-paper-100">
                {list.map((r) => (
                  <li key={r.id}>
                    <Link href={r.href} className="block px-5 py-3 hover:bg-paper">
                      <span className="block text-sm font-medium text-ink-900">{r.title}</span>
                      <span className="block text-xs text-ink-500">{r.subtitle}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </>
  );
}
