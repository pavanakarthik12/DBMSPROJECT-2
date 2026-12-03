# VJIT Hostel - Quick Start Guide

**Get the platform running in 15 minutes.**

## ⚡ Fast Track Setup

### Step 1: Install Dependencies (Already Done ✅)

Dependencies are already installed. If needed:
```bash
npm install
```

### Step 2: Create Supabase Project (5 minutes)

1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Enter name, password, region
4. Wait for provisioning (2-3 minutes)

### Step 3: Set Up Database (3 minutes)

1. In Supabase, go to **SQL Editor**
2. Open `supabase/schema.sql` from this project
3. Copy all contents
4. Paste in SQL Editor
5. Click "Run"

### Step 4: Configure Environment (2 minutes)

1. In Supabase, go to **Settings** → **API**
2. Copy "Project URL" and "anon public" key
3. Create `.env.local` file in project root:

```env
NEXT_PUBLIC_SUPABASE_URL=paste_your_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=paste_your_key_here
NEXT_PUBLIC_APP_NAME=VJIT Hostel
NEXT_PUBLIC_INSTITUTION_NAME=Vidya Jyothi Institute of Technology
```

### Step 5: Create Demo Users (3 minutes)

**In Supabase: Authentication → Users → Add User**

Create two users:
- `demo.student@vjit.ac.in` / `Demo@123`
- `demo.admin@vjit.ac.in` / `Admin@123`

**Then in SQL Editor, run:**

```sql
-- Link demo users to database
DO $$
DECLARE
  v_student_id UUID;
  v_admin_id UUID;
BEGIN
  SELECT id INTO v_student_id FROM auth.users WHERE email = 'demo.student@vjit.ac.in';
  SELECT id INTO v_admin_id FROM auth.users WHERE email = 'demo.admin@vjit.ac.in';
  
  INSERT INTO users (id, email, role, status)
  VALUES (v_student_id, 'demo.student@vjit.ac.in', 'student', 'active')
  ON CONFLICT DO NOTHING;
  
  INSERT INTO students (user_id, student_id, full_name, email, phone, gender, date_of_birth, 
                       department, branch, course, year, semester, admission_year,
                       parent_name, parent_phone, emergency_contact_name, emergency_contact_phone)
  VALUES (v_student_id, 'VJIT2024001', 'Demo Student', 'demo.student@vjit.ac.in', '9876543210',
         'male', '2004-01-15', 'Computer Science', 'CSE', 'B.Tech', 2, 4, 2024,
         'Parent Name', '9876543211', 'Emergency Contact', '9876543212');
  
  INSERT INTO users (id, email, role, status)
  VALUES (v_admin_id, 'demo.admin@vjit.ac.in', 'admin', 'active')
  ON CONFLICT DO NOTHING;
  
  INSERT INTO admins (user_id, name, phone, designation, department)
  VALUES (v_admin_id, 'Demo Admin', '9876543213', 'Hostel Warden', 'Administration');
END $$;
```

### Step 6: Start Development Server (1 minute)

```bash
npm run dev
```

### Step 7: Test (1 minute)

1. Open http://localhost:3000
2. Click "Student Login"
3. Login with `demo.student@vjit.ac.in` / `Demo@123`
4. You should see the dashboard (when implemented)

## ✅ What's Working Now

- ✅ Landing page with professional design
- ✅ Login system with role switching
- ✅ Authentication with Supabase
- ✅ Complete database (25+ tables)
- ✅ Security policies (RLS)
- ✅ Demo accounts
- ✅ Session persistence

## 🔄 What's Next

The foundation is complete. Now build the pages:

**Priority 1: Core Dashboards**
- [ ] Student Dashboard (`/student/dashboard`)
- [ ] Admin Dashboard (`/admin/dashboard`)

**Priority 2: Essential Features**
- [ ] Student Profile
- [ ] Room Management
- [ ] Room Allocation
- [ ] Complaints
- [ ] Food Management

**Priority 3: Extended Features**
- [ ] Leave management
- [ ] Notices
- [ ] Payments
- [ ] Analytics

## 📚 Documentation

- **README.md** - Complete project overview
- **SETUP_INSTRUCTIONS.md** - Detailed setup guide
- **DEVELOPMENT_GUIDE.md** - How to build features
- **PROJECT_STATUS.md** - What's complete vs. pending
- **DEPLOYMENT_GUIDE.md** - Deploy to Vercel

## 🆘 Troubleshooting

**Can't connect to Supabase?**
- Check `.env.local` has correct URL and key
- Restart dev server

**Login not working?**
- Verify demo users created in Supabase
- Check SQL queries ran successfully
- Clear browser cookies

**Database errors?**
- Check SQL Editor for errors
- Verify schema.sql ran completely
- Check RLS policies

## 🎯 Development Workflow

1. Create a new page in `app/`
2. Fetch data from Supabase
3. Display in React component
4. Test locally
5. Commit to Git

## 💡 Quick Commands

```bash
# Start development
npm run dev

# Build for production
npm run build

# Check for errors
npm run lint

# Install dependencies
npm install
```

## 🚀 Deploy to Production

When ready:

1. Push code to GitHub
2. Connect to Vercel
3. Add environment variables in Vercel
4. Deploy

See **DEPLOYMENT_GUIDE.md** for details.

## 📧 Getting Help

If stuck:
1. Check error message
2. Review documentation
3. Check Supabase logs
4. Verify environment variables

---

## 🎉 You're Ready!

The foundation is complete and working. Start building features following the **DEVELOPMENT_GUIDE.md**.

**Next Step**: Create the student dashboard page.
