import type { Metadata } from 'next';
import { HelpArt } from '@/components/art/Scenes';
import { ADMIN_GUIDE, GuideList, STUDENT_GUIDE } from '@/components/shared/Guides';
import { PageIntro, SectionHeading } from '@/components/site/Shared';

export const metadata: Metadata = { title: 'How to use', description: 'Step-by-step guides for students and hostel staff using VJIT Hostel.' };

export default function HowItWorksPage() {
  return (
    <>
      <PageIntro eyebrow="How to use" title="Guides for students and staff." art={<HelpArt />}>
        <p>Short, step-by-step instructions for the things people do most. The same guides are available inside the portal under Help.</p>
      </PageIntro>
      <section className="container-page py-12">
        <SectionHeading eyebrow="Student guide" title="For residents" />
        <div className="mt-6">
          <GuideList guide={STUDENT_GUIDE} linkable={false} />
        </div>
      </section>
      <section className="border-t border-paper-200 bg-paper-100">
        <div className="container-page py-12">
          <SectionHeading eyebrow="Admin guide" title="For wardens and the hostel office" />
          <div className="mt-6">
            <GuideList guide={ADMIN_GUIDE} linkable={false} />
          </div>
        </div>
      </section>
    </>
  );
}
