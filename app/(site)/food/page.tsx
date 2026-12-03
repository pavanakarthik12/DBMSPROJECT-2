import type { Metadata } from 'next';
import Link from 'next/link';
import { ThaliArt } from '@/components/art/Scenes';
import { PageIntro, SectionHeading } from '@/components/site/Shared';
import { WeeklyMenu } from '@/components/shared/WeeklyMenu';
import { buttonClass } from '@/components/ui/Button';

export const metadata: Metadata = { title: 'Food & Mess', description: 'The weekly VJIT hostel mess menu, meal timings and how to give feedback.' };

export default function FoodPage() {
  return (
    <>
      <PageIntro eyebrow="Food & mess" title="This week in the mess." art={<ThaliArt />}>
        <p>
          Four meals a day on a rotating South Indian menu, with veg and non-veg options. This menu is the live schedule maintained by the mess manager —
          changes appear here immediately.
        </p>
      </PageIntro>
      <section className="container-page py-12">
        <WeeklyMenu />
      </section>
      <section className="border-t border-paper-200 bg-white">
        <div className="container-page grid gap-8 py-12 md:grid-cols-3">
          <SectionHeading eyebrow="Feedback" title="Rate every meal." className="md:col-span-1" />
          <div className="space-y-3 text-sm leading-relaxed text-ink-600 md:col-span-2">
            <p>Residents rate taste, quality, quantity and hygiene from the Food page in their portal. The mess team reviews ratings and comments every week and adjusts the menu.</p>
            <p>Food preference (vegetarian, non-vegetarian or Jain) is recorded in your profile so the mess can plan quantities.</p>
            <Link href="/login" className={buttonClass('primary', 'md', 'mt-2')}>
              Sign in to give feedback
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
