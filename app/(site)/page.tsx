'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BedDouble,
  BellRing,
  BookOpen,
  CalendarCheck,
  Camera,
  ClipboardList,
  CreditCard,
  Gamepad2,
  HeartPulse,
  Shirt,
  Sparkles,
  Utensils,
  Wifi,
  Wrench,
} from 'lucide-react';
import { BrandCorner, BrandDots, BrandIcon, BrandLockup, BrandSeal, CampusBuilding, GateBuilding, type BrandIconName } from '@/components/art/Brand';
import { HelpArt, HostelScene, RoomArt, ShieldArt, StudyArt, ThaliArt } from '@/components/art/Scenes';
import { DemoAccess } from '@/components/site/DemoAccess';
import { SectionHeading, TimingsTable, TodayMenu } from '@/components/site/Shared';
import { buttonClass } from '@/components/ui/Button';
import { capacityStats } from '@/lib/services/roomService';
import { useDb } from '@/lib/store/store';
import { formatNumber } from '@/lib/utils';

const FACILITIES = [
  { icon: BedDouble, title: 'Furnished rooms', text: 'Two-, three- and four-sharing rooms with study tables, wardrobes and fans.' },
  { icon: Utensils, title: 'Hygienic mess', text: 'Four meals a day on a rotating Telangana-style menu, with feedback after every meal.' },
  { icon: BookOpen, title: 'Reading room', text: 'A quiet reading room open till midnight during exams.' },
  { icon: Wifi, title: 'Campus Wi-Fi', text: 'Dual-band access points on every floor.' },
  { icon: Shirt, title: 'Laundry', text: 'Washing machines in every block plus an optional laundry service.' },
  { icon: Camera, title: '24×7 security', text: 'CCTV at entrances, biometric entry and night wardens.' },
  { icon: Gamepad2, title: 'Recreation', text: 'Indoor games room, TV lounge and the college sports grounds.' },
  { icon: HeartPulse, title: 'Health support', text: 'First-aid at the warden office and a tie-up with a nearby hospital.' },
];

const SERVICES = [
  { icon: ClipboardList, title: 'Raise and track complaints', text: 'Electrical, plumbing, Wi-Fi or food — see who is assigned and when it is fixed.' },
  { icon: CalendarCheck, title: 'Apply for leave online', text: 'Home visits and outings approved by the warden, with status on your phone.' },
  { icon: CreditCard, title: 'Know your dues', text: 'Hostel and mess fees, receipts and due dates in one statement.' },
  { icon: BellRing, title: 'Never miss a notice', text: 'Water cuts, inspections, fee reminders — delivered to your dashboard.' },
];

const CAMPUS_LIFE: { icon: BrandIconName; label: string }[] = [
  { icon: 'cap', label: 'B.Tech, M.Tech & MBA' },
  { icon: 'books', label: 'Central library' },
  { icon: 'laptop', label: 'Computing labs' },
  { icon: 'microscope', label: 'Research labs' },
  { icon: 'people', label: 'Clubs & societies' },
  { icon: 'trophy', label: 'Sports & fests' },
];

const STEPS = [
  { n: '01', title: 'Get your login', text: 'The hostel office creates your account when you are admitted.' },
  { n: '02', title: 'See your room', text: 'Your block, room, bed and roommates appear the moment you are allocated.' },
  { n: '03', title: 'Use hostel services', text: 'Check the menu, raise complaints, apply for leave and pay fees.' },
  { n: '04', title: 'Stay informed', text: 'Notices and status updates reach you instantly — no more notice-board hunting.' },
];

const FAQ = [
  ['Who can use VJIT Hostel?', 'Every resident student, their wardens, the mess and maintenance teams, accounts and hostel administrators. Each role sees only what it needs.'],
  ['How do I get a room?', 'Rooms are allocated by the warden office after admission. Once allocated, your room, bed and roommates show up on your dashboard.'],
  ['Can I request a room change?', 'Yes. Raise a request with the warden; approved transfers are recorded in your room history and your new room appears immediately.'],
  ['How quickly are complaints handled?', 'Complaints are reviewed the same day. You can follow each step — reviewed, assigned, in progress, resolved — and reopen it if the problem returns.'],
  ['What if I return after the gate closes?', 'Late entry needs prior permission. Apply for leave or an outing in advance so the gate register reflects your approved return time.'],
];

export default function HomePage() {
  const db = useDb();
  const stats = capacityStats(db);
  const activeStudents = db.students.filter((s) => s.status === 'active').length;
  const blocks = db.blocks.length;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="container-page grid items-center gap-10 pb-14 pt-10 md:grid-cols-[1fr_1.05fr] md:pb-20 md:pt-16">
          <div className="animate-slide-up">
            <p className="inline-flex items-center gap-2 rounded-full border border-paper-300 bg-white px-3 py-1 text-xs font-medium text-ink-600">
              <Sparkles className="h-3.5 w-3.5 text-brand-600" aria-hidden />
              {db.settings.academicYear} · {db.settings.semester}
            </p>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-5xl">
              VJIT <span className="text-brand-600">Hostel</span>
            </h1>
            <p className="mt-4 max-w-md text-lg font-medium text-ink-700">One place for hostel life, services and management.</p>
            <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink-500">
              Rooms, mess, complaints, leave, notices and fees for every student and staff member at {db.settings.collegeName}.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/login" className={buttonClass('primary', 'lg')}>
                Enter VJIT Hostel <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#demo" className={buttonClass('secondary', 'lg')}>
                Try a demo account
              </a>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-paper-200 pt-6">
              {[
                [formatNumber(activeStudents), 'Residents'],
                [formatNumber(stats.totalBeds), `Beds · ${blocks} blocks`],
                [`${stats.percent}%`, 'Occupied'],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="text-2xl font-bold tabular-nums text-ink-900">{v}</dd>
                  <dd className="mt-0.5 text-xs text-ink-500">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative">
            <BrandDots className="absolute -left-6 -top-6 hidden !w-32 opacity-70 md:block" />
            <BrandCorner className="pointer-events-none absolute -right-3 -top-4 hidden !w-24 md:block" />
            <HostelScene className="relative drop-shadow-none" />
            <div className="absolute -bottom-5 left-4 hidden rounded-lg border border-paper-200 bg-white p-3 shadow-pop sm:block">
              <p className="text-2xs font-semibold uppercase tracking-wider text-ink-400">Vacant beds right now</p>
              <p className="mt-0.5 text-lg font-bold tabular-nums text-ink-900">
                {stats.available} <span className="text-sm font-medium text-ink-400">of {stats.usableBeds}</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Institution band */}
      <section className="border-t border-paper-200 bg-white">
        <div className="container-page flex flex-col items-center gap-6 py-8 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-5">
            <BrandSeal className="!w-16 shrink-0 sm:!w-20" />
            <div>
              <BrandLockup className="!w-56 sm:!w-72" />
              <p className="mt-2 text-xs text-ink-500">The official residential hostels of the college · Aziz Nagar, Hyderabad</p>
            </div>
          </div>
          <ul className="grid grid-cols-3 gap-x-6 gap-y-4 sm:grid-cols-6" aria-label="Life on the VJIT campus">
            {CAMPUS_LIFE.map((c) => (
              <li key={c.label} className="flex w-20 flex-col items-center gap-1.5 text-center">
                <BrandIcon name={c.icon} className="h-8" />
                <span className="text-2xs leading-tight text-ink-500">{c.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* About */}
      <section className="border-y border-paper-200 bg-white">
        <div className="container-page grid gap-8 py-14 md:grid-cols-[1fr_1.4fr] md:py-16">
          <div>
            <SectionHeading eyebrow="About the hostel" title="A home on campus, run with care." />
            <CampusBuilding className="mt-8 max-w-sm" />
          </div>
          <div className="space-y-4 text-[15px] leading-relaxed text-ink-600">
            <p>
              The VJIT hostels house students from across Telangana, Andhra Pradesh and beyond — just a short walk from the academic blocks at Aziz Nagar. The
              boys&apos; hostel has three blocks; the girls&apos; hostel is a secure single block with its own mess hall and resident warden.
            </p>
            <p>
              VJIT Hostel brings every hostel service online: wardens allocate rooms and approve leave, the mess team publishes menus and reads feedback, and the
              maintenance team closes complaints — while students see every update the moment it happens.
            </p>
            <Link href="/about" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800">
              More about hostel life <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Facilities */}
      <section className="container-page py-16 md:py-20">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <SectionHeading eyebrow="Facilities" title="Everything a student needs, within the gate." />
          <Link href="/facilities" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800">
            All facilities <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ul className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {FACILITIES.map((f) => (
            <li key={f.title} className="border-t-2 border-ink-800 pt-4">
              <f.icon className="h-5 w-5 text-brand-600" aria-hidden />
              <h3 className="mt-3 text-sm font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-500">{f.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Hostel life */}
      <section className="bg-paper-100">
        <div className="container-page grid items-center gap-12 py-16 md:grid-cols-2 md:py-20">
          <div className="grid grid-cols-5 items-end gap-4">
            <RoomArt className="col-span-3" />
            <StudyArt className="col-span-2" />
          </div>
          <div>
            <SectionHeading eyebrow="Hostel life" title="Your room, your roommates, your routine.">
              Every student can see their block, floor, room and bed, who they share with, and the room&apos;s full history — allocations and transfers included.
            </SectionHeading>
            <ul className="mt-6 space-y-3 text-sm text-ink-600">
              {['Live room vacancy for wardens, so allocation is fair and fast', 'Room transfers recorded with reason, date and who approved it', 'Study-friendly floors with reading-room hours during exams'].map((t) => (
                <li key={t} className="flex gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Food */}
      <section className="container-page grid items-start gap-12 py-16 md:grid-cols-[0.9fr_1.1fr] md:py-20">
        <div>
          <SectionHeading eyebrow="Food & mess" title="Ghar jaisa khana, four times a day.">
            Idli-vada mornings, pappu-annam lunches and Sunday biryani. The menu below is live — when the mess manager updates it, it changes here.
          </SectionHeading>
          <ThaliArt className="mx-auto mt-8 max-w-[300px]" />
        </div>
        <div>
          <TodayMenu />
          <Link href="/food" className={buttonClass('secondary', 'md', 'mt-5')}>
            See the full week&apos;s menu
          </Link>
        </div>
      </section>

      {/* Student services */}
      <section className="border-y border-ink-700 bg-ink-800 text-white">
        <div className="container-page grid gap-12 py-16 md:grid-cols-[1fr_1.2fr] md:py-20">
          <div>
            <p className="text-2xs font-semibold uppercase tracking-[0.14em] text-brand-300">Student services</p>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">Stop queuing at the warden office.</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-200">Everything that used to need a paper form now takes a minute on your phone — and you can see exactly where it stands.</p>
            <HelpArt className="mt-8 max-w-xs rounded-lg bg-paper-100 p-3" />
          </div>
          <ul className="grid gap-px overflow-hidden rounded-lg bg-ink-600 sm:grid-cols-2">
            {SERVICES.map((s) => (
              <li key={s.title} className="bg-ink-800 p-6">
                <s.icon className="h-5 w-5 text-marigold-300" aria-hidden />
                <h3 className="mt-3 text-sm font-semibold text-white">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-200">{s.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Safety + timings */}
      <section className="container-page grid gap-12 py-16 md:grid-cols-2 md:py-20">
        <div>
          <ShieldArt className="max-w-[260px]" />
          <SectionHeading eyebrow="Safety & support" title="Safe after dark, supported always." className="mt-4">
            Biometric entry, CCTV at every gate, a resident warden in each hostel and a 24×7 emergency line. Parents are listed as emergency contacts on every leave.
          </SectionHeading>
          <p className="mt-4 text-sm text-ink-600">
            Emergency: <span className="font-semibold text-ink-900">{db.settings.emergencyPhone}</span>
          </p>
        </div>
        <div>
          <div className="flex items-end justify-between gap-4">
            <SectionHeading eyebrow="Important timings" title="Gate and meal timings." />
            <GateBuilding className="hidden !w-44 shrink-0 sm:block" />
          </div>
          <div className="mt-6">
            <TimingsTable />
          </div>
          <p className="mt-3 text-xs text-ink-400">{db.settings.gate.holidayNote}</p>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white">
        <div className="container-page py-16 md:py-20">
          <SectionHeading eyebrow="How it works" title="From admission to everyday hostel life." align="center" />
          <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <li key={s.n}>
                <span className="font-mono text-sm font-bold text-brand-600">{s.n}</span>
                <h3 className="mt-2 text-base font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ + demo */}
      <section className="container-page grid gap-12 py-16 md:grid-cols-[1.1fr_1fr] md:py-20">
        <div>
          <SectionHeading eyebrow="FAQ" title="Questions students ask." />
          <div className="mt-6 divide-y divide-paper-200 border-y border-paper-200">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-ink-900">
                  {q}
                  <span className="text-lg leading-none text-brand-600 transition-transform group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{a}</p>
              </details>
            ))}
          </div>
          <p className="mt-6 text-sm text-ink-500">
            Still stuck? <Link href="/contact" className="font-semibold text-brand-700 hover:text-brand-800">Contact the hostel office</Link>.
          </p>
        </div>
        <div id="demo" className="scroll-mt-24 self-start rounded-xl bg-ink-800 p-6 sm:p-8">
          <p className="text-2xs font-semibold uppercase tracking-[0.14em] text-marigold-300">Demo access</p>
          <h2 className="mt-2 text-xl font-bold text-white">Explore VJIT Hostel in one click.</h2>
          <p className="mt-2 text-sm text-ink-200">Each account opens a different side of the product. Changes you make are saved in this browser and can be reset anytime.</p>
          <DemoAccess variant="dark" className="mt-6 !grid-cols-1" />
          <Link href="/login" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-white hover:text-brand-200">
            Sign in with email instead <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="border-t border-paper-200 bg-paper-100">
        <div className="container-page flex flex-col items-start justify-between gap-4 py-10 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <Wrench className="h-5 w-5 text-brand-600" aria-hidden />
            <p className="text-sm text-ink-600">
              Something broken in your room? <span className="font-semibold text-ink-900">Raise it in under a minute.</span>
            </p>
          </div>
          <Link href="/login" className={buttonClass('ink', 'md')}>
            Sign in to VJIT Hostel
          </Link>
        </div>
      </section>
    </>
  );
}
