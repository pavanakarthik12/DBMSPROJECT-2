'use client';

import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { BrandSeal, CampusSkyline } from '@/components/art/Brand';
import { Logo } from '@/components/art/Logo';
import { useDb } from '@/lib/store/store';
import { SITE_NAV } from './SiteHeader';

export function SiteFooter() {
  const { settings } = useDb();
  return (
    <footer className="border-t border-ink-700 bg-ink-800 text-ink-100">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo inverted />
          <div className="mt-5 flex items-center gap-3">
            <span className="rounded-full bg-white p-1">
              <BrandSeal className="!w-14" />
            </span>
            <p className="text-xs leading-relaxed text-ink-200">
              Vidya Jyothi Institute of Technology
              <br />
              <span className="text-ink-300">Autonomous · Hyderabad</span>
            </p>
          </div>
          <p className="mt-4 max-w-sm text-sm text-ink-200">
            The digital home of hostel life at {settings.collegeName} — rooms, mess, complaints, leave, notices and fees in one place.
          </p>
        </div>
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-white">Explore</h2>
          <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
            {SITE_NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-ink-200 hover:text-white">
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/login" className="text-ink-200 hover:text-white">
                Sign in
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-white">Hostel office</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-ink-200">
            <li className="flex gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden />
              {settings.address}
            </li>
            <li className="flex gap-2">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden />
              {settings.supportPhone}
            </li>
            <li className="flex gap-2">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden />
              {settings.supportEmail}
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-700">
        <div className="container-page flex flex-col gap-2 py-4 text-xs text-ink-300 sm:flex-row sm:items-center sm:justify-between">
          <span>© {settings.academicYear.slice(0, 4)} {settings.hostelName}, {settings.collegeName}</span>
          <span className="inline-flex items-center gap-2">
            <span className="rounded bg-marigold-500 px-1.5 py-0.5 text-2xs font-bold uppercase tracking-wider text-ink-900">Demo mode</span>
            Running on sample data stored in your browser
          </span>
        </div>
      </div>
    </footer>
  );
}
