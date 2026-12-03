# VJIT Hostel

**One place for hostel life, services and management** at Vidya Jyothi Institute of Technology.

VJIT Hostel is a complete hostel-management platform for students, wardens, the mess team, maintenance staff, accounts and hostel administrators. This phase runs entirely on **realistic demo data stored in the browser** — no backend, no database, no environment variables required — while the code is structured so Supabase can replace the data layer later without rebuilding any screen.

---

## Features

**Public site** — Home, About, Facilities, Food (live weekly menu), Rules, Timings (live gate status), How to use, Contact, Login.

**Student portal**
- Dashboard: room & roommates, next meal, live gate-closing countdown, complaints, leave, dues, notices, recent updates
- My hostel: hostel / block / floor / room / bed, bed map, capacity & vacancy, room history (allocations and transfers)
- Food: weekly menu with the next meal highlighted, rate meals (taste, quality, quantity, hygiene, overall)
- Complaints: raise (category, priority, attachment), follow the 6-step workflow, confirm or reopen
- Leave: apply, edit, answer clarification requests, cancel
- Payments: per-fee status, outstanding, overdue, transaction history
- **Meal plan:** skip any meal in the next 7 days up to 2 hours before it starts; approved leave skips meals automatically
- Notices & notifications, Profile (personal, academic, guardian, hostel, food preference, documents), Help

**Admin portal** (filtered by role)
- Dashboard with every number computed from data
- Students: search, filters, CSV export, add/edit/deactivate, **Student 360** view
- Allocations: allocate / transfer / vacate with a hostel → block → floor → room → bed cascade, movement history
- Rooms (grid & table, live status), Hostels (hostels, blocks, floors), Staff
- Complaints (assign, status workflow, create maintenance task), Leave (approve / reject / clarify)
- Food & mess (**headcount forecast** — plates per meal for 7 days by food preference, food & money saved; menu editor, meal timings, feedback analytics), Maintenance, Payments (record payments, raise fees, reminders), Notices (draft / schedule / publish / archive)
- Reports, Activity log, Settings (institution, gate timings, special dates, option lists, demo reset), Help, global search (`Ctrl K`)

**Cross-data behaviour** — everything shares one data store. Allocating, transferring or vacating updates vacancy, room status, dashboards and the student's portal immediately; resolving a complaint, approving leave, publishing a notice or editing today's menu shows up for the student at once (and in other open tabs).

---

## Tech stack

| | |
|---|---|
| Framework | Next.js 14 (App Router), React 18, TypeScript (strict) |
| Styling | Tailwind CSS 3, Plus Jakarta Sans, solid colours only (no UI gradients) |
| Icons | lucide-react (single icon system) |
| Feedback | sonner toasts |
| Data | Repository → services → mock data in `localStorage` |
| Charts | Small dependency-free SVG/CSS charts |

---

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build
npm run start        # serve the production build
npm run lint         # ESLint
npm run typecheck    # TypeScript
```

Node 18.17+ is required (developed on Node 22).

---

## Demo credentials

Quick-login buttons are on the login page and the home page. All demo passwords are fictional.

| Role | Email | Password |
|---|---|---|
| Student (Raj Kumar · IT · B-203 Bed 03) | `raj.kumar@demo.vjit.local` | `demo123` |
| Student (Prem Kumar · CSE · A-108) | `prem.kumar@demo.vjit.local` | `demo123` |
| Student (Sai Kiran · ECE · C-304) | `sai.kiran@demo.vjit.local` | `demo123` |
| Admin | `admin@demo.vjit.local` | `admin123` |
| Super Admin | `superadmin@demo.vjit.local` | `super123` |
| Warden | `warden@demo.vjit.local` | `warden123` |
| Assistant Warden | `asst.warden@demo.vjit.local` | `warden123` |
| Mess Manager | `mess@demo.vjit.local` | `mess123` |
| Maintenance Manager | `maintenance@demo.vjit.local` | `maint123` |
| Accountant | `accounts@demo.vjit.local` | `accounts123` |

Every one of the 160 demo students can sign in with their email from the Students list and the password `demo123`. Students created from the admin portal get the same password.

---

## How demo authentication works

`lib/auth/authService.ts` checks the email/password against the demo users in the dataset and stores a small session object in `localStorage` (`vjit-hostel:session`). The session survives refresh, portal layouts redirect anonymous visitors to `/login?next=…`, students are kept out of `/admin`, staff are kept out of `/student`, and each admin module is gated by `lib/auth/permissions.ts`.

> This is **demo authentication only** — passwords live in the bundle. Supabase Auth with Row Level Security replaces it in the next phase.

---

## How the demo data works

```
UI (app/, components/)
  ↓  useDb() / useSession()
Services (lib/services/*)        validation, business rules, activity log, notifications
  ↓  commit(draft => …)
Store (lib/store/store.ts)       one in-memory database, subscribers, cross-tab sync
  ↓
Repository (lib/repositories/*)  mock: localStorage   ·   next: Supabase
  ↓
Seed (lib/data/*)                deterministic generator
```

- `lib/data/seed.ts` builds the whole dataset deterministically: 160 students (with Raj Kumar, Prem Kumar, Sai Kiran, Arjun Reddy and other fixed identities), 2 hostels, 4 blocks, 11 floors, 68 rooms, 224 beds, ~146 active allocations, complaints with full timelines, leave requests, ~600 fee records with transactions, food feedback, notices, staff, maintenance tasks, documents and an activity log. Dates are relative to the day it is seeded, so the demo always looks current.
- Nothing on screen is hard-coded: occupancy, vacancy, room status (available / partial / full, plus maintenance / reserved / inactive overrides) and dashboard metrics are computed in `lib/services/roomService.ts` and friends.
- Business rules are enforced in services: no double allocation, no shared beds, no allocation into full / maintenance / inactive rooms, gender-appropriate hostels, valid date ranges, overlapping leave, overpayments, and so on. Errors are shown as friendly messages, never stack traces.

### Reset demo data

Signed-in users can choose **Reset demo data** from the account menu (top right), or from **Admin → Settings → Demo data**. This regenerates the original dataset. Clearing the site's storage in the browser has the same effect. Set `NEXT_PUBLIC_DEMO_MODE=false` to hide demo-only controls.

---

## Folder structure

```
app/
  (site)/            public pages: home, about, facilities, food, rules, timings, how-it-works, contact
  login/             sign-in + demo access
  student/           student portal (dashboard, hostel, food, complaints, leave, payments, notices, profile, help)
  admin/             admin portal (dashboard, students/[id], allocations, rooms, hostels, staff, complaints,
                     leave, maintenance, food, payments, notices, reports, activity, settings, help, search)
components/
  art/               illustration system (logo, scenes, empty-state art, palette)
  ui/                design system: Button, Form, Display, Overlay (Modal/Drawer/Confirm), Data (Tabs/Pagination), Charts, EmptyState
  portal/            PortalShell, NotificationBell, GlobalSearch, ModuleGuard
  shared/            cross-portal pieces: StudentForm, RoomBeds, WeeklyMenu, GateStatus, Guides, DocumentsPanel
  admin/             AllocationDialog, PaymentDialogs
  site/              SiteHeader, SiteFooter, DemoAccess
lib/
  types.ts           domain model
  labels.ts          display labels & status tones
  data/              deterministic seed (campus, people, menu, settings)
  repositories/      persistence boundary (mock/localStorage today)
  store/             external store + hooks
  services/          business logic per module
  auth/              demo auth + role permissions
supabase/schema.sql  database schema from the original project, kept for the Supabase phase
```

---

## Visual design

The palette comes from the VJIT brand colours recorded from the original asset sheet — **VJIT crimson `#DC143C`** and **VJIT navy `#1C2951`** — on warm "paper" neutrals, with a marigold accent for light and food. The illustration kit in `components/art/` (hostel campus, thali, room, gate, help, safety, travel, study and empty states) is drawn as SVG in that palette.

The official artwork is cut from the VJIT asset sheet into transparent PNGs in `public/assets/vjit/` (emblem, wordmark lockup, seal, laurel crest, the four campus buildings, the skyline, illustrated icons and the stripe/dot/corner accents) and exposed as components in `components/art/Brand.tsx`. They appear in the logo and favicon, the home hero and institution band, the About / Facilities / Timings / Rules headers, the footer, the login panel and the printed report header.

Public pages use the most art, the student portal a moderate amount, and the admin portal stays dense and operational.

---

## Deploy to Vercel

1. Push the repository to GitHub.
2. In Vercel, **Add New → Project** and import it. The framework preset (Next.js) is detected automatically.
3. No environment variables are needed for demo mode. Optionally set `NEXT_PUBLIC_DEMO_MODE` and the branding values from `.env.example`.
4. Deploy. Every page is statically pre-rendered except the Student 360 route.

---

## Supabase integration plan (next phase)

1. **Database** — apply `supabase/schema.sql` (extend it to the fields in `lib/types.ts`), and seed it from `lib/data/seed.ts`.
2. **Repository** — add `lib/repositories/supabase/` implementing the same services against Supabase tables; select it with `NEXT_PUBLIC_DATA_SOURCE=supabase`. Screens keep calling the same services.
3. **Auth** — replace `lib/auth/authService.ts` with Supabase Auth; map `profiles.role` to the existing `Role` type so `permissions.ts` keeps working.
4. **Security** — Row Level Security on every table (students read only their own rows; staff access mirrors `MODULE_ACCESS`), server-side validation through RPCs or route handlers.
5. **Storage** — private buckets for complaint photos, leave documents and student documents (the UI already records file metadata).
6. **Realtime** — subscribe to complaints, leave, notices and notifications so open sessions update instantly, as the demo store does today.

Never expose the Supabase service-role key to the browser.
