'use client';

import { Phone } from 'lucide-react';
import { HelpArt } from '@/components/art/Scenes';
import { GuideList, STUDENT_GUIDE } from '@/components/shared/Guides';
import { PageHeader } from '@/components/ui/Display';
import { useDb } from '@/lib/store/store';

export default function StudentHelpPage() {
  const { settings } = useDb();
  return (
    <>
      <PageHeader title="Help & guides" description="How to get things done in VJIT Hostel." />
      <div className="card mb-6 grid items-center gap-6 p-5 sm:grid-cols-[1fr_200px]">
        <div>
          <h2 className="text-base font-semibold">Need a person?</h2>
          <p className="mt-1 text-sm text-ink-600">The hostel office is open Monday–Saturday, 9:30 AM – 5:00 PM.</p>
          <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-4 w-4 text-brand-600" /> Office {settings.supportPhone}
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-brand-700">
              <Phone className="h-4 w-4" /> Emergency {settings.emergencyPhone}
            </span>
          </p>
        </div>
        <HelpArt className="hidden sm:block" />
      </div>
      <GuideList guide={STUDENT_GUIDE} />
    </>
  );
}
