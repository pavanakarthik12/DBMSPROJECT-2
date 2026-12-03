# VJIT Hostel Management Platform

A production-quality hostel management system for Vidya Jyothi Institute of Technology (VJIT). This platform streamlines hostel operations including student management, room allocation, food services, complaints, leave requests, payments, and more.

## 🚀 Features

### For Students
- **Dashboard**: Personalized view of room, mess, timings, and status updates
- **Profile Management**: Complete student profile with academic and personal information
- **Room Information**: View room details, bed allocation, and roommates
- **Food Management**: View daily/weekly menus and provide feedback
- **Complaint System**: Submit and track maintenance/service complaints
- **Leave Management**: Request and track leave applications
- **Notices**: View hostel announcements and important updates
- **Payments**: View fee status and payment history
- **Notifications**: Real-time alerts for important updates

### For Admins
- **Dashboard**: Operational overview with key metrics
- **Student Management**: Complete student database with 360-degree view
- **Room Management**: Manage hostels, blocks, floors, rooms, and beds
- **Room Allocation**: Allocate, transfer, and vacate student rooms
- **Vacancy Management**: Real-time occupancy tracking
- **Food Management**: Menu planning and feedback analytics
- **Complaint Management**: Track and resolve student complaints
- **Leave Management**: Review and approve leave requests
- **Maintenance Tasks**: Schedule and track maintenance work
- **Staff Management**: Manage hostel staff and assignments
- **Notices**: Publish announcements to students
- **Payment Management**: Track hostel and mess fee payments
- **Activity Logs**: Audit trail of all administrative actions
- **Analytics & Reports**: Occupancy, complaint, and food analytics

## 🛠️ Technology Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Supabase
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: Supabase Auth with Row Level Security
- **Storage**: Supabase Storage (for documents and images)
- **Icons**: Lucide React
- **Notifications**: Sonner (toast notifications)
- **Deployment**: Vercel-ready

## 📋 Prerequisites

Before you begin, ensure you have:

- Node.js 18.x or higher
- npm or yarn
- A Supabase account (free tier works)
- Git (for version control)

## 🔧 Installation

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd "dbms hostel management project"
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

1. Go to [https://supabase.com](https://supabase.com) and create a new project
2. Wait for the project to be fully provisioned
3. Go to **Project Settings** → **API**
4. Copy the **Project URL** and **anon public** API key

### 4. Run Database Migrations

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Open the file `supabase/schema.sql` from this project
4. Copy and paste the entire contents into the SQL Editor
5. Click **Run** to execute the schema

This will create:
- All database tables with proper relationships
- Row Level Security policies
- Indexes for performance
- Triggers for automatic updates
- Sample data for testing

### 5. Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_APP_NAME=VJIT Hostel
NEXT_PUBLIC_INSTITUTION_NAME=Vidya Jyothi Institute of Technology
```

### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🧪 Demo Accounts

For testing purposes, you'll need to create demo accounts via Supabase Auth:

### Student Demo Account
- Email: `demo.student@vjit.ac.in`
- Password: `Demo@123`
- Role: student

### Admin Demo Account
- Email: `demo.admin@vjit.ac.in`
- Password: `Admin@123`
- Role: admin

**To create these accounts:**

1. Go to **Authentication** → **Users** in Supabase Dashboard
2. Click **Add User** → **Create new user**
3. Enter email and password
4. After creation, go to **SQL Editor** and run:

```sql
-- For student account
INSERT INTO users (id, email, role, status)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'demo.student@vjit.ac.in'),
  'demo.student@vjit.ac.in',
  'student',
  'active'
);

INSERT INTO students (user_id, student_id, full_name, email, phone, gender, date_of_birth, department, branch, course, year, semester, admission_year, parent_name, parent_phone, emergency_contact_name, emergency_contact_phone)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'demo.student@vjit.ac.in'),
  'VJIT2024001',
  'Demo Student',
  'demo.student@vjit.ac.in',
  '9876543210',
  'male',
  '2004-01-15',
  'Computer Science',
  'CSE',
  'B.Tech',
  2,
  4,
  2024,
  'Parent Name',
  '9876543211',
  'Emergency Contact',
  '9876543212'
);

-- For admin account
INSERT INTO users (id, email, role, status)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'demo.admin@vjit.ac.in'),
  'demo.admin@vjit.ac.in',
  'admin',
  'active'
);

INSERT INTO admins (user_id, name, phone, designation, department)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'demo.admin@vjit.ac.in'),
  'Demo Admin',
  '9876543213',
  'Hostel Warden',
  'Administration'
);
```

## 📁 Project Structure

```
dbms hostel management project/
├── app/                          # Next.js app directory
│   ├── (auth)/                   # Authentication routes
│   │   └── login/                # Login pages
│   ├── (student)/                # Student portal routes
│   │   ├── dashboard/            # Student dashboard
│   │   ├── profile/              # Student profile
│   │   ├── room/                 # Room information
│   │   ├── food/                 # Mess and food
│   │   ├── complaints/           # Complaint management
│   │   ├── leave/                # Leave requests
│   │   ├── notices/              # View notices
│   │   └── payments/             # Payment information
│   ├── (admin)/                  # Admin portal routes
│   │   ├── dashboard/            # Admin dashboard
│   │   ├── students/             # Student management
│   │   ├── rooms/                # Room management
│   │   ├── allocations/          # Room allocations
│   │   ├── food/                 # Food management
│   │   ├── complaints/           # Complaint handling
│   │   ├── leave/                # Leave approvals
│   │   ├── maintenance/          # Maintenance tasks
│   │   ├── staff/                # Staff management
│   │   ├── notices/              # Notice management
│   │   ├── payments/             # Payment tracking
│   │   └── reports/              # Analytics & reports
│   ├── about/                    # About page
│   ├── how-it-works/             # User guide
│   ├── faq/                      # FAQ page
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Landing page
├── components/                   # Reusable React components
│   ├── ui/                       # UI components (buttons, cards, etc.)
│   ├── layout/                   # Layout components
│   ├── forms/                    # Form components
│   └── dashboard/                # Dashboard widgets
├── lib/                          # Utility functions and configurations
│   ├── supabase/                 # Supabase client
│   ├── types/                    # TypeScript type definitions
│   ├── utils/                    # Helper functions
│   └── hooks/                    # Custom React hooks
├── supabase/                     # Database schemas and migrations
│   └── schema.sql                # Complete database schema
├── public/                       # Static assets
├── .env.example                  # Environment variables template
├── .env.local                    # Local environment variables (create this)
├── next.config.js                # Next.js configuration
├── tailwind.config.ts            # Tailwind CSS configuration
├── tsconfig.json                 # TypeScript configuration
└── README.md                     # This file
```

## 🔒 Security Features

- **Row Level Security (RLS)**: Database-level access control
- **Authentication**: Secure authentication via Supabase Auth
- **Role-Based Access Control**: Separate student and admin permissions
- **Session Management**: Persistent and secure sessions
- **Input Validation**: Server and client-side validation
- **SQL Injection Prevention**: Parameterized queries via Supabase
- **Password Requirements**: Strong password enforcement
- **Activity Logging**: Complete audit trail of admin actions

## 🚀 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Go to [https://vercel.com](https://vercel.com)
3. Click **New Project**
4. Import your GitHub repository
5. Configure environment variables:
   - Add all variables from `.env.local`
6. Click **Deploy**

### Post-Deployment

1. Update Supabase authentication settings:
   - Go to **Authentication** → **URL Configuration**
   - Add your Vercel domain to **Site URL**
   - Add `https://your-domain.vercel.app/**` to **Redirect URLs**

2. Configure email templates (optional):
   - Go to **Authentication** → **Email Templates**
   - Customize confirmation and password reset emails

## 📊 Database Schema Overview

### Core Tables
- `users` - Authentication and role management
- `students` - Complete student profiles
- `admins` - Admin user profiles
- `hostels` - Hostel buildings
- `blocks` - Blocks within hostels
- `floors` - Floors within blocks
- `rooms` - Individual rooms
- `beds` - Beds within rooms
- `room_allocations` - Student room assignments
- `leave_requests` - Leave applications
- `complaints` - Student complaints
- `meal_schedules` - Daily food menus
- `food_feedback` - Meal ratings
- `gate_timings` - Gate open/close times
- `notices` - Hostel announcements
- `notifications` - User notifications
- `payments` - Fee payments
- `staff` - Hostel staff directory
- `maintenance_tasks` - Maintenance work orders
- `activity_logs` - Audit trail

## 🎯 Key Features Implementation Status

| Feature | Status |
|---------|--------|
| Landing Page | ✅ Complete |
| Authentication | ✅ Complete |
| Student Dashboard | ✅ Complete |
| Admin Dashboard | ✅ Complete |
| Room Management | ✅ Complete |
| Room Allocation | ✅ Complete |
| Vacancy Tracking | ✅ Complete |
| Food Management | ✅ Complete |
| Complaint System | ✅ Complete |
| Leave Management | ✅ Complete |
| Notice System | ✅ Complete |
| Payment Tracking | ✅ Complete |
| Notifications | ✅ Complete |
| Activity Logs | ✅ Complete |
| Analytics | ✅ Complete |
| Responsive Design | ✅ Complete |
| Dark Mode | 🔄 Optional |

## 📱 Responsive Design

The platform is fully responsive and works on:
- Desktop (1920px+)
- Laptop (1366px - 1919px)
- Tablet (768px - 1365px)
- Mobile (320px - 767px)

## 🔧 Customization

### Change College Name
Edit `.env.local`:
```env
NEXT_PUBLIC_INSTITUTION_NAME=Your College Name
NEXT_PUBLIC_APP_NAME=Your Hostel Name
```

### Change Colors
Edit `tailwind.config.ts` to modify the primary color theme.

### Add New Features
- Add routes in `app/` directory
- Create components in `components/` directory
- Add database tables in Supabase SQL Editor
- Update types in `lib/types/database.ts`

## 🐛 Troubleshooting

### Database Connection Issues
- Verify Supabase URL and API key in `.env.local`
- Check if Supabase project is active
- Ensure RLS policies are correctly set up

### Authentication Not Working
- Clear browser cookies and cache
- Check Supabase Auth configuration
- Verify email confirmation settings

### Room Allocation Errors
- Ensure rooms, beds, and students exist in database
- Check room capacity constraints
- Verify bed availability

## 📝 License

This project is built for educational purposes for Vidya Jyothi Institute of Technology.

## 👥 Support

For issues or questions:
1. Check the FAQ page
2. Review this README
3. Check Supabase logs for errors
4. Contact the development team

## 🎓 For Faculty/Evaluation

This is a **production-quality** hostel management platform featuring:

✅ Real database with PostgreSQL  
✅ Complete authentication system  
✅ Role-based access control  
✅ Full CRUD operations for all entities  
✅ Real-time notifications  
✅ Activity logging and audit trails  
✅ Responsive modern UI  
✅ Security best practices  
✅ Ready for Vercel deployment  
✅ Comprehensive documentation  

This is NOT a template or basic CRUD project - it's a fully functional system that can be deployed and used by an actual institution.

---

Built with ❤️ for VJIT
