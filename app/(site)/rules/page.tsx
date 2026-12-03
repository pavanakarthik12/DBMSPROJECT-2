import { TowerBuilding } from '@/components/art/Brand';
import type { Metadata } from 'next';
import { PageIntro } from '@/components/site/Shared';

export const metadata: Metadata = { title: 'Hostel rules', description: 'Code of conduct and rules for residents of the VJIT hostels.' };

const RULES: { title: string; items: string[] }[] = [
  {
    title: 'Entry, exit and leave',
    items: [
      'Return before the gate closing time shown on the Timings page. Late entry needs prior permission from the warden.',
      'Apply for leave online before leaving the campus overnight, and sign the movement register at the gate.',
      'Visitors are allowed only in the visitors’ area between 4 PM and 7 PM; parents must carry an ID.',
    ],
  },
  {
    title: 'Rooms',
    items: [
      'Stay in the room and bed allocated to you. Room changes happen only through an approved transfer.',
      'Keep your room clean and ready for inspection. Report damage through a complaint as soon as you notice it.',
      'Heaters, induction stoves and extension boards are not permitted. Laptops and phone chargers are fine.',
      'Damage to hostel property is recovered from the residents responsible.',
    ],
  },
  {
    title: 'Mess',
    items: [
      'Meals are served only during mess timings. Carry your ID card to the mess.',
      'Food is not to be taken out of the mess except for sick residents with the warden’s permission.',
      'Share feedback through the portal rather than with the serving staff.',
    ],
  },
  {
    title: 'Conduct',
    items: [
      'Ragging in any form is a criminal offence and leads to immediate expulsion from the hostel and the college.',
      'Alcohol, tobacco and drugs are strictly prohibited on campus.',
      'Maintain silence in corridors after 10:30 PM and in the reading room at all times.',
      'Respect staff — housekeeping, mess and security teams are part of the hostel family.',
    ],
  },
  {
    title: 'Fees',
    items: [
      'Hostel and mess fees are payable each term by the due date shown in your Payments page.',
      'Overdue fees may lead to withholding of hall tickets and hostel services as per college policy.',
    ],
  },
];

export default function RulesPage() {
  return (
    <>
      <PageIntro eyebrow="Rules" title="Living together, respectfully." art={<TowerBuilding className="mx-auto max-w-xs" priority />}>
        <p>These rules keep the hostel safe and comfortable for everyone. By accepting a room, every resident agrees to follow them.</p>
      </PageIntro>
      <section className="container-page grid gap-10 py-12 md:grid-cols-2">
        {RULES.map((group, gi) => (
          <div key={group.title}>
            <h2 className="flex items-baseline gap-3 text-lg font-bold">
              <span className="font-mono text-sm text-brand-600">{String(gi + 1).padStart(2, '0')}</span>
              {group.title}
            </h2>
            <ol className="mt-4 space-y-3 border-l-2 border-paper-300 pl-5">
              {group.items.map((it) => (
                <li key={it} className="text-sm leading-relaxed text-ink-600">
                  {it}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </section>
    </>
  );
}
