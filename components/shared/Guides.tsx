import Link from 'next/link';

export interface GuideStep {
  title: string;
  steps: string[];
  href?: string;
}

export const STUDENT_GUIDE: GuideStep[] = [
  { title: 'Sign in', steps: ['Open VJIT Hostel and choose Sign in.', 'Enter the email and password given by the hostel office (demo: raj.kumar@demo.vjit.local / demo123).', 'You land on your dashboard. Your session stays signed in on this device until you sign out.'], href: '/login' },
  { title: 'View your room', steps: ['Open My Hostel from the menu.', 'See your hostel, block, floor, room and bed, your roommates and the room’s capacity and vacancy.', 'Your room history lists every allocation and transfer.'], href: '/student/hostel' },
  { title: 'Check the food menu', steps: ['Open Food.', 'Today’s day is selected automatically and the next meal is highlighted.', 'Switch days to see the whole week.'], href: '/student/food' },
  { title: 'Skip a meal', steps: ['Open Food → My meal plan.', 'Tap a meal to skip it, or Skip day for a whole day. Tap again to undo.', 'Changes close 2 hours before each meal. Meals during approved leave are skipped for you.'], href: '/student/food' },
  { title: 'Rate a meal', steps: ['On the Food page, choose Rate a meal.', 'Pick the date and meal, then rate taste, quality, quantity and hygiene.', 'Add a comment if you like and submit. You can rate each meal once.'], href: '/student/food' },
  { title: 'Raise a complaint', steps: ['Open Complaints and choose Raise complaint.', 'Pick a category and priority, add a clear title and description, optionally attach a photo.', 'Track it as it moves from Submitted to Resolved. Confirm the fix — or reopen it if the problem returns.'], href: '/student/complaints' },
  { title: 'Apply for leave', steps: ['Open Leave and choose Apply for leave.', 'Enter dates, departure and return times, destination, reason and an emergency contact.', 'You will be notified when the warden approves, rejects or asks for clarification. You can edit a request that needs clarification.'], href: '/student/leave' },
  { title: 'Check notices', steps: ['Urgent and important notices appear on your dashboard.', 'Open Notices for the full list. The bell icon shows notifications about your own requests.'], href: '/student/notices' },
  { title: 'View payments', steps: ['Open Payments to see each fee, what you have paid and what is outstanding.', 'Overdue fees are highlighted. Every payment has a reference number for your records.'], href: '/student/payments' },
  { title: 'Update your profile', steps: ['Open Profile and choose Edit.', 'Update your phone, address, guardian and emergency contacts and food preference.', 'Upload documents such as your medical certificate; the office verifies them.'], href: '/student/profile' },
];

export const ADMIN_GUIDE: GuideStep[] = [
  { title: 'Add a student', steps: ['Open Students and choose Add student.', 'Fill personal, academic and guardian details. The student ID is generated automatically.', 'A demo login is created for the student with the password demo123.'], href: '/admin/students' },
  { title: 'Allocate a room', steps: ['Open Allocations and choose Allocate room (or use Allocate on an unallocated student).', 'Pick the student, then the hostel, block, floor, room and an available bed. Full, maintenance and inactive rooms are excluded.', 'Vacancy, the student’s portal and the dashboard update immediately.'], href: '/admin/allocations' },
  { title: 'Transfer or vacate', steps: ['Find the student under Allocations and choose Transfer or Vacate.', 'Choose the new bed and give a reason.', 'The old bed is freed, the new bed is occupied and the move is added to the student’s room history.'], href: '/admin/allocations' },
  { title: 'Handle a complaint', steps: ['Open Complaints and select a complaint.', 'Mark it reviewed, assign a staff member, move it to in progress and finally resolved — each step is timestamped.', 'The student sees every update and can confirm or reopen the complaint.'], href: '/admin/complaints' },
  { title: 'Approve leave', steps: ['Open Leave. Pending requests are listed first.', 'Approve, reject with a reason, or ask for clarification.', 'The student is notified instantly.'], href: '/admin/leave' },
  { title: 'Update the food menu', steps: ['Open Food → Weekly menu.', 'Choose a day and meal, edit the items and save.', 'The student portal and the public Food page show the new menu straight away. Feedback analytics are on the same page.'], href: '/admin/food' },
  { title: 'Publish a notice', steps: ['Open Notices and choose New notice.', 'Set title, description, priority, audience, publish and expiry dates.', 'Published notices appear on student dashboards and as notifications.'], href: '/admin/notices' },
  { title: 'Manage rooms', steps: ['Open Rooms to see every room with live occupancy.', 'Add rooms, change capacity, or mark a room under maintenance, reserved or inactive.', 'Use Hostels to manage hostels, blocks and floors.'], href: '/admin/rooms' },
  { title: 'Plan mess headcount', steps: ['Open Food → Headcount.', 'See plates to prepare for each meal today and the next 7 days, split by veg, non-veg and Jain.', 'Counts lock at the opt-out cut-off; set the cut-off and plate cost on the same tab.'], href: '/admin/food' },
  { title: 'View reports', steps: ['Open Reports for occupancy, vacancy, complaints, leave, food feedback, payments and maintenance.', 'Every figure is calculated from current records.'], href: '/admin/reports' },
];

export function GuideList({ guide, linkable = true }: { guide: GuideStep[]; linkable?: boolean }) {
  return (
    <ol className="grid gap-4 md:grid-cols-2">
      {guide.map((g, i) => (
        <li key={g.title} className="rounded-lg border border-paper-200 bg-white p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="flex items-baseline gap-2 text-sm font-semibold text-ink-900">
              <span className="font-mono text-xs text-brand-600">{String(i + 1).padStart(2, '0')}</span>
              {g.title}
            </h3>
            {linkable && g.href && (
              <Link href={g.href} className="shrink-0 text-xs font-semibold text-brand-700 hover:text-brand-800">
                Open →
              </Link>
            )}
          </div>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-ink-600 marker:text-ink-300">
            {g.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </li>
      ))}
    </ol>
  );
}
