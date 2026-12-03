import { GateBuilding } from '@/components/art/Brand';
import type { Metadata } from 'next';
import { PageIntro, TimingsTable } from '@/components/site/Shared';
import { SpecialTimings } from './SpecialTimings';

export const metadata: Metadata = { title: 'Timings', description: 'Gate, meal, weekend and holiday timings for the VJIT hostels.' };

export default function TimingsPage() {
  return (
    <>
      <PageIntro eyebrow="Timings" title="Gate and meal timings." art={<GateBuilding priority />}>
        <p>These are the current timings set by the hostel office. Special dates override the regular schedule.</p>
      </PageIntro>
      <section className="container-page grid gap-10 py-12 md:grid-cols-[1.3fr_1fr]">
        <div>
          <h2 className="text-lg font-bold">Regular schedule</h2>
          <div className="mt-4">
            <TimingsTable />
          </div>
        </div>
        <SpecialTimings />
      </section>
    </>
  );
}
