import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BrandCrest, CampusBuilding } from '@/components/art/Brand';
import { HelpArt, RoomArt, ShieldArt, ThaliArt } from '@/components/art/Scenes';
import { PageIntro, SectionHeading } from '@/components/site/Shared';
import { buttonClass } from '@/components/ui/Button';

export const metadata: Metadata = { title: 'About', description: 'What the VJIT hostels offer and how VJIT Hostel supports residents and staff.' };

const PILLARS = [
  {
    art: <RoomArt />,
    eyebrow: 'Accommodation',
    title: 'Rooms that are allocated fairly and tracked honestly.',
    text: 'Rooms range from two- to four-sharing across Blocks A, B and C for boys and Block G for girls. Wardens see live vacancy for every bed, so allocations and transfers are quick, transparent and recorded.',
  },
  {
    art: <ThaliArt />,
    eyebrow: 'Food',
    title: 'A mess that listens.',
    text: 'The mess serves breakfast, lunch, evening snacks and dinner on a weekly rotation. Students rate taste, quality, quantity and hygiene after meals, and the mess manager reviews that feedback every week.',
  },
  {
    art: <ShieldArt />,
    eyebrow: 'Safety',
    title: 'Secure gates, resident wardens, clear timings.',
    text: 'Entry is controlled at the gate with fixed timings, a movement register for approved leave, CCTV coverage and resident wardens. Emergency contacts for every student are always one tap away for staff.',
  },
  {
    art: <HelpArt />,
    eyebrow: 'Maintenance & support',
    title: 'Problems reported once, fixed properly.',
    text: 'Complaints go straight to the hostel office, get assigned to the right electrician, plumber or housekeeper, and stay open until the student confirms the fix.',
  },
];

export default function AboutPage() {
  return (
    <>
      <PageIntro eyebrow="About" title="The hostel, and the platform behind it." art={<CampusBuilding priority />}>
        <p>
          VJIT Hostel exists to make living on campus simple: a safe room, good food, quick help when something breaks, and clear communication between
          students, wardens and the hostel office.
        </p>
      </PageIntro>
      <section className="container-page divide-y divide-paper-200">
        {PILLARS.map((p, i) => (
          <div key={p.eyebrow} className="grid items-center gap-10 py-14 md:grid-cols-2">
            <div className={i % 2 ? 'md:order-2' : undefined}>
              <div className="mx-auto max-w-sm">{p.art}</div>
            </div>
            <div>
              <SectionHeading eyebrow={p.eyebrow} title={p.title}>
                {p.text}
              </SectionHeading>
            </div>
          </div>
        ))}
      </section>
      <section className="bg-white">
        <div className="container-page grid gap-8 py-14 md:grid-cols-3">
          {[
            ['For students', 'See your room, mess menu, notices, fees, leave and complaints — with live status.'],
            ['For wardens', 'Allocate rooms, approve leave and keep an eye on every block from one dashboard.'],
            ['For the office', 'Manage staff, fees, maintenance, reports and settings with a full activity log.'],
          ].map(([t, d]) => (
            <div key={t} className="border-l-2 border-brand-600 pl-4">
              <h3 className="text-sm font-semibold">{t}</h3>
              <p className="mt-1 text-sm text-ink-500">{d}</p>
            </div>
          ))}
        </div>
        <div className="container-page pb-14">
          <Link href="/login" className={buttonClass('primary', 'lg')}>
            Sign in <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
