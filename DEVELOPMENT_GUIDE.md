# VJIT Hostel - Development Guide

This guide explains how to continue building the platform, understanding the architecture, and implementing remaining features.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT SIDE                          │
│  ┌────────────┐  ┌────────────┐  ┌──────────────────────┐  │
│  │  Next.js   │  │   React    │  │   Tailwind CSS       │  │
│  │  App Router│  │  TypeScript│  │   Lucide Icons       │  │
│  └────────────┘  └────────────┘  └──────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                     SUPABASE CLIENT                         │
│  ┌────────────┐  ┌────────────┐  ┌──────────────────────┐  │
│  │    Auth    │  │  Database  │  │      Storage         │  │
│  │  Session   │  │   Client   │  │   (Documents)        │  │
│  └────────────┘  └────────────┘  └──────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                     SUPABASE BACKEND                        │
│  ┌────────────┐  ┌────────────┐  ┌──────────────────────┐  │
│  │ PostgreSQL │  │    RLS     │  │   Triggers/Views     │  │
│  │  Database  │  │  Policies  │  │    Functions         │  │
│  └────────────┘  └────────────┘  └──────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Project Structure Explained

```
dbms hostel management project/
│
├── app/                          # Next.js App Router
│   ├── layout.tsx               # Root layout (wrapper for all pages)
│   ├── page.tsx                 # Landing page (/)
│   ├── globals.css              # Global styles
│   │
│   ├── auth/                    # Authentication pages
│   │   └── login/
│   │       └── page.tsx         # Login page
│   │
│   ├── student/                 # Student portal (to be created)
│   │   ├── layout.tsx           # Student portal layout
│   │   ├── dashboard/
│   │   ├── profile/
│   │   ├── room/
│   │   ├── food/
│   │   ├── complaints/
│   │   ├── leave/
│   │   ├── notices/
│   │   └── payments/
│   │
│   └── admin/                   # Admin portal (to be created)
│       ├── layout.tsx           # Admin portal layout
│       ├── dashboard/
│       ├── students/
│       ├── rooms/
│       └── ...
│
├── components/                  # Reusable React components (to be created)
│   ├── ui/                      # Base UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Table.tsx
│   │   └── Modal.tsx
│   │
│   ├── layout/                  # Layout components
│   │   ├── Navbar.tsx
│   │   ├── Sidebar.tsx
│   │   └── Footer.tsx
│   │
│   ├── dashboard/               # Dashboard widgets
│   │   ├── StatsCard.tsx
│   │   ├── OccupancyChart.tsx
│   │   └── RecentActivity.tsx
│   │
│   └── forms/                   # Form components
│       ├── StudentForm.tsx
│       ├── ComplaintForm.tsx
│       └── LeaveForm.tsx
│
├── lib/                         # Utility libraries
│   ├── supabase/
│   │   └── client.ts           # Supabase client instance
│   │
│   ├── types/
│   │   └── database.ts         # Database type definitions
│   │
│   ├── utils/                  # Utility functions (to be created)
│   │   ├── date.ts            # Date formatting
│   │   ├── validators.ts      # Input validation
│   │   └── helpers.ts         # Helper functions
│   │
│   └── hooks/                  # Custom React hooks (to be created)
│       ├── useAuth.ts         # Authentication hook
│       ├── useStudent.ts      # Student data hook
│       └── useNotifications.ts # Notifications hook
│
├── supabase/
│   └── schema.sql              # Complete database schema
│
└── Configuration files
    ├── package.json
    ├── tsconfig.json
    ├── tailwind.config.ts
    ├── next.config.js
    └── .env.local (create this)
```

## How to Build a New Page

Let's walk through creating a new page step-by-step.

### Example: Building Student Dashboard

#### 1. Create the Page File

```bash
# Create directory
mkdir -p app/student/dashboard

# Create page file
# File: app/student/dashboard/page.tsx
```

#### 2. Basic Page Structure

```typescript
'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { Student } from '@/lib/types/database';

export default function StudentDashboard() {
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStudentData();
  }, []);

  const loadStudentData = async () => {
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        // Fetch student data
        const { data, error } = await supabase
          .from('students')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (error) throw error;
        setStudent(data);
      }
    } catch (error) {
      console.error('Error loading student:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Welcome, {student?.full_name}</h1>
      {/* Add dashboard content */}
    </div>
  );
}
```

#### 3. Add Layout (Optional, Shared Across Student Portal)

```typescript
// File: app/student/layout.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      router.push('/auth/login?role=student');
      return;
    }

    // Verify user is a student
    const { data } = await supabase
      .from('users')
      .select('role')
      .eq('id', session.user.id)
      .single();

    if (data?.role !== 'student') {
      router.push('/auth/login?role=student');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r">
        {/* Navigation */}
      </aside>

      {/* Main content */}
      <main className="ml-64">
        {children}
      </main>
    </div>
  );
}
```

## Database Query Patterns

### Fetching Data

```typescript
// Get single record
const { data, error } = await supabase
  .from('students')
  .select('*')
  .eq('id', studentId)
  .single();

// Get multiple records
const { data, error } = await supabase
  .from('students')
  .select('*')
  .eq('hostel_status', 'allocated')
  .order('created_at', { ascending: false });

// Get with relationships
const { data, error } = await supabase
  .from('room_allocations')
  .select(`
    *,
    student:students(*),
    room:rooms(*),
    bed:beds(*)
  `)
  .eq('status', 'active');

// Get with count
const { count, error } = await supabase
  .from('students')
  .select('*', { count: 'exact', head: true })
  .eq('hostel_status', 'allocated');
```

### Inserting Data

```typescript
const { data, error } = await supabase
  .from('students')
  .insert({
    user_id: userId,
    student_id: 'VJIT2024001',
    full_name: 'John Doe',
    email: 'john@vjit.ac.in',
    // ... other fields
  })
  .select()
  .single();
```

### Updating Data

```typescript
const { data, error } = await supabase
  .from('students')
  .update({
    phone: '9876543210',
    address: 'New Address',
  })
  .eq('id', studentId)
  .select()
  .single();
```

### Deleting Data (Soft Delete Preferred)

```typescript
// Soft delete (preferred)
const { data, error } = await supabase
  .from('students')
  .update({ hostel_status: 'vacated' })
  .eq('id', studentId);

// Hard delete (use cautiously)
const { error } = await supabase
  .from('students')
  .delete()
  .eq('id', studentId);
```

## Common Patterns

### 1. Protected Page Component

```typescript
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';

export default function ProtectedPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      router.push('/auth/login');
      return;
    }

    setAuthorized(true);
  };

  if (!authorized) {
    return <div>Checking authorization...</div>;
  }

  return <div>Protected content</div>;
}
```

### 2. Data Table Component

```typescript
interface TableProps<T> {
  data: T[];
  columns: Array<{
    key: keyof T;
    label: string;
  }>;
}

export function Table<T>({ data, columns }: TableProps<T>) {
  return (
    <table className="min-w-full divide-y divide-gray-200">
      <thead className="bg-gray-50">
        <tr>
          {columns.map((column) => (
            <th key={String(column.key)} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="bg-white divide-y divide-gray-200">
        {data.map((row, idx) => (
          <tr key={idx}>
            {columns.map((column) => (
              <td key={String(column.key)} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {String(row[column.key])}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

### 3. Form with Validation

```typescript
'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { toast } from 'sonner';

export default function StudentForm() {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.full_name.trim()) {
      newErrors.full_name = 'Name is required';
    }

    if (!formData.email.includes('@')) {
      newErrors.email = 'Invalid email';
    }

    if (formData.phone.length !== 10) {
      newErrors.phone = 'Phone must be 10 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from('students')
        .insert(formData);

      if (error) throw error;

      toast.success('Student created successfully');
      // Reset form or redirect
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Full Name
        </label>
        <input
          type="text"
          value={formData.full_name}
          onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        />
        {errors.full_name && (
          <p className="mt-1 text-sm text-red-600">{errors.full_name}</p>
        )}
      </div>

      {/* More fields... */}

      <button
        type="submit"
        disabled={loading}
        className="px-4 py-2 bg-primary-600 text-white rounded-lg disabled:bg-gray-400"
      >
        {loading ? 'Saving...' : 'Save'}
      </button>
    </form>
  );
}
```

### 4. Custom Hook Example

```typescript
// File: lib/hooks/useAuth.ts
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { User } from '@/lib/types/database';

export function useAuth() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        setUser(null);
        router.push('/auth/login');
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const loadUser = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        const { data } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single();

        setUser(data);
      }
    } catch (error) {
      console.error('Auth error:', error);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  return { user, loading, logout };
}
```

## Styling Guidelines

### Tailwind Class Patterns

```typescript
// Buttons
"px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-400"

// Cards
"bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md"

// Inputs
"w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 focus:border-transparent"

// Tables
"min-w-full divide-y divide-gray-200"

// Status badges
// Success
"px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium"

// Warning
"px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium"

// Error
"px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium"
```

### Color Scheme

The project uses a blue primary color theme:

- Primary: `#0ea5e9` (Sky Blue)
- Hover: Darker shade
- Text: Gray scale
- Background: White and light gray

## Testing Your Work

### Manual Testing Checklist

For each page you build:

- [ ] Page loads without errors
- [ ] Data displays correctly
- [ ] Forms validate input
- [ ] Success/error messages show
- [ ] Loading states work
- [ ] Responsive on mobile
- [ ] Protected routes work
- [ ] Database updates persist
- [ ] Navigation works
- [ ] Logout works

## Development Workflow

### 1. Start Development Server

```bash
npm run dev
```

### 2. Make Changes

Edit files in `app/`, `components/`, or `lib/`

### 3. Hot Reload

Changes appear automatically in browser

### 4. Test Locally

Verify functionality works as expected

### 5. Commit to Git

```bash
git add .
git commit -m "Add student dashboard"
git push
```

## Debugging Tips

### Check Browser Console

Press F12 to open Developer Tools, check:
- Console for JavaScript errors
- Network tab for API failures
- Application tab for local storage

### Check Supabase Logs

1. Supabase Dashboard
2. Database → Query Performance
3. See failed queries and errors

### Add Console Logs

```typescript
console.log('Student data:', student);
console.error('Error:', error);
```

### Use TypeScript

TypeScript will catch many errors before runtime:
```typescript
// This will error at compile time
const name: string = 123; // Type error!
```

## Common Issues & Solutions

### "Cannot read property of undefined"

**Problem**: Trying to access data before it loads

**Solution**: Add loading check
```typescript
if (!student) return <div>Loading...</div>;
```

### "Missing required prop"

**Problem**: Component expects prop not provided

**Solution**: Check component definition and pass all required props

### "Module not found"

**Problem**: Import path wrong

**Solution**: Check import path, use `@/` for root imports

### Database query returns empty

**Problem**: RLS policy blocking access

**Solution**:
1. Check RLS policies in Supabase
2. Verify user has permission
3. Check query filters

## Next Steps

Prioritize building in this order:

1. **Student Dashboard** - Core student view
2. **Admin Dashboard** - Core admin view
3. **Room Management** - Critical hostel function
4. **Room Allocation** - Critical hostel function
5. **Student Profile** - User management
6. **Complaints** - Important feature
7. **Food Management** - Daily operations
8. **Leave Management** - Regular feature
9. **Notices** - Communication
10. **Payments** - Financial tracking

## Resources

- **Next.js Docs**: https://nextjs.org/docs
- **React Docs**: https://react.dev
- **Tailwind CSS**: https://tailwindcss.com/docs
- **Supabase Docs**: https://supabase.com/docs
- **TypeScript**: https://www.typescriptlang.org/docs
- **Lucide Icons**: https://lucide.dev/icons

---

**Happy Coding!** Build features incrementally, test thoroughly, and commit regularly.
