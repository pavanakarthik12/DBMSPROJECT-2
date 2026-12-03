import { HallBuilding } from '@/components/art/Brand';
import type { Metadata } from 'next';
import { BedDouble, BookOpen, Camera, Droplets, Gamepad2, HeartPulse, Shirt, Sofa, Utensils, Wifi, Wrench, Zap } from 'lucide-react';
import { RoomArt, ShieldArt, StudyArt, ThaliArt } from '@/components/art/Scenes';
import { PageIntro, SectionHeading } from '@/components/site/Shared';
import { FacilityStats } from './FacilityStats';

export const metadata: Metadata = { title: 'Facilities', description: 'Rooms, mess, study areas, laundry, Wi-Fi, security, recreation and maintenance at the VJIT hostels.' };

const GROUPS = [
  {
    title: 'Rooms',
    art: <RoomArt />,
    items: [
      { icon: BedDouble, name: 'Two- to four-sharing rooms', text: 'Cot, mattress, study table, chair and a lockable wardrobe for every resident.' },
      { icon: Droplets, name: 'Attached washrooms', text: 'In most two- and three-sharing rooms; common washrooms cleaned twice daily on every floor.' },
      { icon: Zap, name: 'Power backup', text: 'Generator backup for lights, fans and charging points.' },
    ],
  },
  {
    title: 'Study & common areas',
    art: <StudyArt />,
    items: [
      { icon: BookOpen, name: 'Reading room', text: 'Open 6 AM–midnight; extended hours during exams.' },
      { icon: Sofa, name: 'Common lounge', text: 'TV lounge and a visitors’ area near the warden office.' },
      { icon: Gamepad2, name: 'Recreation', text: 'Carrom, chess and table tennis, plus access to the college grounds.' },
    ],
  },
  {
    title: 'Mess & laundry',
    art: <ThaliArt />,
    items: [
      { icon: Utensils, name: 'Mess hall', text: 'Seats 250 at a time with RO drinking water and separate veg counters.' },
      { icon: Shirt, name: 'Laundry', text: 'Washing machines in every block and an optional ironing service.' },
    ],
  },
  {
    title: 'Safety, internet & upkeep',
    art: <ShieldArt />,
    items: [
      { icon: Camera, name: 'Security', text: 'CCTV at gates and corridors, biometric entry and round-the-clock guards.' },
      { icon: Wifi, name: 'Wi-Fi', text: 'Campus Wi-Fi on every floor with a dedicated network technician.' },
      { icon: Wrench, name: 'Maintenance', text: 'Electricians, plumbers and housekeeping on site, tracked through complaints.' },
      { icon: HeartPulse, name: 'Medical', text: 'First-aid kits, a sick room and an ambulance tie-up.' },
    ],
  },
];

export default function FacilitiesPage() {
  return (
    <>
      <PageIntro eyebrow="Facilities" title="Comfortable, safe and well kept." art={<HallBuilding priority />}>
        <p>Everything below is available to every resident. Capacity figures are live from the hostel&apos;s room records.</p>
        <FacilityStats />
      </PageIntro>
      <section className="container-page divide-y divide-paper-200">
        {GROUPS.map((g, i) => (
          <div key={g.title} className="grid gap-10 py-14 md:grid-cols-[1fr_1.5fr]">
            <div className={i % 2 ? 'md:order-2' : undefined}>
              <SectionHeading title={g.title} />
              <div className="mt-6 max-w-[260px]">{g.art}</div>
            </div>
            <ul className="grid content-start gap-6 sm:grid-cols-2">
              {g.items.map((it) => (
                <li key={it.name} className="rounded-lg border border-paper-200 bg-white p-5">
                  <it.icon className="h-5 w-5 text-brand-600" aria-hidden />
                  <h3 className="mt-3 text-sm font-semibold">{it.name}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-500">{it.text}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </>
  );
}
