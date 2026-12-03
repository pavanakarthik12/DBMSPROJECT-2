# VJIT Hostel - Quick Setup Instructions

Follow these steps to get the application running locally.

## Prerequisites Checklist

- [ ] Node.js 18.x or higher installed
- [ ] npm or yarn installed
- [ ] A Supabase account (free tier is fine)
- [ ] Git installed (optional, for version control)

## Step 1: Verify Node.js Installation

Open terminal and run:

```bash
node --version
npm --version
```

You should see version numbers. If not, install Node.js from [nodejs.org](https://nodejs.org/).

## Step 2: Navigate to Project Directory

```bash
cd "c:\Users\pavan\OneDrive\Desktop\dbms hostel management project"
```

## Step 3: Dependencies Are Already Installed

The dependencies have been installed. If you need to reinstall:

```bash
npm install
```

## Step 4: Set Up Supabase Database

### 4.1 Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in
3. Click **"New Project"**
4. Fill in:
   - **Name**: `vjit-hostel` (or any name)
   - **Database Password**: Create a strong password (save this!)
   - **Region**: Choose closest to you
5. Click **"Create new project"**
6. Wait 2-3 minutes for provisioning

### 4.2 Get Your API Keys

1. In your Supabase project dashboard
2. Go to **Settings** (gear icon) → **API**
3. Copy these two values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon public** key (long string starting with `eyJ...`)

### 4.3 Run Database Schema

1. In Supabase dashboard, go to **SQL Editor** (left sidebar)
2. Click **"New query"**
3. Open the file `supabase/schema.sql` from this project in a text editor
4. Copy ALL the contents (Ctrl+A, Ctrl+C)
5. Paste into the Supabase SQL Editor
6. Click **"Run"** (or press Ctrl+Enter)
7. You should see "Success. No rows returned"

**What this does:**
- Creates all database tables
- Sets up security policies
- Creates sample hostels, blocks, and rooms
- Sets up triggers and functions

## Step 5: Configure Environment Variables

1. In the project root, find `.env.example`
2. Create a NEW file called `.env.local`
3. Copy the contents from `.env.example` to `.env.local`
4. Replace the placeholder values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
NEXT_PUBLIC_APP_NAME=VJIT Hostel
NEXT_PUBLIC_INSTITUTION_NAME=Vidya Jyothi Institute of Technology
```

**IMPORTANT**: Replace `https://your-project-id.supabase.co` and `your-anon-key-here` with the actual values you copied in Step 4.2.

## Step 6: Create Demo User Accounts

### 6.1 Create Auth Users

1. In Supabase dashboard, go to **Authentication** → **Users**
2. Click **"Add user"** → **"Create new user"**

**For Student Demo Account:**
- Email: `demo.student@vjit.ac.in`
- Password: `Demo@123`
- Check "Auto Confirm User"
- Click "Create user"

**For Admin Demo Account:**
- Email: `demo.admin@vjit.ac.in`
- Password: `Admin@123`
- Check "Auto Confirm User"
- Click "Create user"

### 6.2 Link Users to Database

1. Go to **SQL Editor**
2. Run this query for the STUDENT account:

```sql
-- Get the auth user ID
SELECT id FROM auth.users WHERE email = 'demo.student@vjit.ac.in';

-- Copy the ID from the result, then run these (replace 'USER_ID_HERE'):

INSERT INTO users (id, email, role, status)
VALUES (
  'USER_ID_HERE',
  'demo.student@vjit.ac.in',
  'student',
  'active'
);

INSERT INTO students (
  user_id, student_id, full_name, email, phone,
  gender, date_of_birth, department, branch, course,
  year, semester, admission_year,
  parent_name, parent_phone,
  emergency_contact_name, emergency_contact_phone
)
VALUES (
  'USER_ID_HERE',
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
```

3. Run this query for the ADMIN account:

```sql
-- Get the auth user ID
SELECT id FROM auth.users WHERE email = 'demo.admin@vjit.ac.in';

-- Copy the ID from the result, then run these (replace 'USER_ID_HERE'):

INSERT INTO users (id, email, role, status)
VALUES (
  'USER_ID_HERE',
  'demo.admin@vjit.ac.in',
  'admin',
  'active'
);

INSERT INTO admins (user_id, name, phone, designation, department)
VALUES (
  'USER_ID_HERE',
  'Demo Admin',
  '9876543213',
  'Hostel Warden',
  'Administration'
);
```

**Alternative (Easier Method):**

Run this single query in SQL Editor:

```sql
-- For Student
DO $$
DECLARE
  v_student_auth_id UUID;
BEGIN
  SELECT id INTO v_student_auth_id FROM auth.users WHERE email = 'demo.student@vjit.ac.in';
  
  INSERT INTO users (id, email, role, status)
  VALUES (v_student_auth_id, 'demo.student@vjit.ac.in', 'student', 'active')
  ON CONFLICT (id) DO NOTHING;
  
  INSERT INTO students (user_id, student_id, full_name, email, phone, gender, date_of_birth, 
                       department, branch, course, year, semester, admission_year,
                       parent_name, parent_phone, emergency_contact_name, emergency_contact_phone)
  VALUES (v_student_auth_id, 'VJIT2024001', 'Demo Student', 'demo.student@vjit.ac.in', '9876543210',
         'male', '2004-01-15', 'Computer Science', 'CSE', 'B.Tech', 2, 4, 2024,
         'Parent Name', '9876543211', 'Emergency Contact', '9876543212')
  ON CONFLICT (user_id) DO NOTHING;
END $$;

-- For Admin
DO $$
DECLARE
  v_admin_auth_id UUID;
BEGIN
  SELECT id INTO v_admin_auth_id FROM auth.users WHERE email = 'demo.admin@vjit.ac.in';
  
  INSERT INTO users (id, email, role, status)
  VALUES (v_admin_auth_id, 'demo.admin@vjit.ac.in', 'admin', 'active')
  ON CONFLICT (id) DO NOTHING;
  
  INSERT INTO admins (user_id, name, phone, designation, department)
  VALUES (v_admin_auth_id, 'Demo Admin', '9876543213', 'Hostel Warden', 'Administration')
  ON CONFLICT (user_id) DO NOTHING;
END $$;
```

## Step 7: Start the Development Server

```bash
npm run dev
```

You should see:

```
  ▲ Next.js 14.1.0
  - Local:        http://localhost:3000
  - Ready in X.Xs
```

## Step 8: Test the Application

1. Open your browser and go to: **http://localhost:3000**
2. You should see the VJIT Hostel landing page
3. Click **"Student Login"**
4. Use the demo credentials:
   - Email: `demo.student@vjit.ac.in`
   - Password: `Demo@123`
5. If successful, you'll be redirected to the student dashboard

## Step 9: Test Admin Login

1. Click logout (if logged in)
2. Go to **Admin Login**
3. Use demo credentials:
   - Email: `demo.admin@vjit.ac.in`
   - Password: `Admin@123`
4. You'll be redirected to the admin dashboard

## Troubleshooting

### "Network request failed" or "Failed to fetch"

**Problem**: Can't connect to Supabase

**Solution**:
1. Check your `.env.local` file has correct URL and key
2. Verify your Supabase project is active (green status in dashboard)
3. Restart the dev server (`Ctrl+C` then `npm run dev`)

### "User profile not found"

**Problem**: Auth user exists but database profile doesn't

**Solution**:
- Rerun the SQL queries in Step 6.2
- Make sure you're using the correct user ID from `auth.users`

### "Cannot find module" errors

**Problem**: Dependencies not installed

**Solution**:
```bash
rm -rf node_modules
rm package-lock.json
npm install
```

### Database schema errors

**Problem**: Schema didn't run completely

**Solution**:
1. Go to Supabase SQL Editor
2. Run each CREATE TABLE statement one by one
3. Check for error messages

### Port 3000 already in use

**Problem**: Another app is using port 3000

**Solution**:
```bash
npm run dev -- -p 3001
```

This runs on port 3001 instead.

## Next Steps

Once everything is working:

1. **Explore the platform**: Try different features
2. **Create more test data**: Add students, rooms, complaints
3. **Customize**: Change colors, college name in `.env.local`
4. **Deploy**: Follow `DEPLOYMENT_GUIDE.md` to deploy to Vercel

## Important Files

- `.env.local` - Your environment variables (NEVER commit this to Git)
- `supabase/schema.sql` - Complete database schema
- `README.md` - Full project documentation
- `DEPLOYMENT_GUIDE.md` - Instructions for deploying to production

## Getting Help

If you're stuck:
1. Check the error message carefully
2. Review this guide step-by-step
3. Check your Supabase project logs
4. Verify all environment variables are set correctly

## Security Notes

- Change demo passwords before any real deployment
- Never commit `.env.local` to version control
- Use strong passwords for production
- Enable email confirmation for production users
- Review and customize Row Level Security policies for your needs

---

**Congratulations!** Your VJIT Hostel Management Platform should now be running locally.
