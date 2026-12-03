'use client';

import {
  Activity,
  BarChart3,
  BedDouble,
  Building2,
  CalendarCheck,
  ClipboardList,
  CreditCard,
  HelpCircle,
  KeyRound,
  LayoutDashboard,
  Megaphone,
  Settings,
  UserCog,
  Users,
  Utensils,
  Wrench,
} from 'lucide-react';
import { PortalShell, type NavItem } from '@/components/portal/PortalShell';
import { canAccess, type AdminModule } from '@/lib/auth/permissions';
import { isOpen } from '@/lib/services/complaintService';
import { useDb, useSession } from '@/lib/store/store';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const db = useDb();
  const session = useSession();
  const openComplaints = db.complaints.filter(isOpen).length;
  const pendingLeave = db.leaves.filter((l) => l.status === 'pending').length;
  const activeTasks = db.maintenance.filter((m) => m.status !== 'completed').length;
  const unallocated = db.students.filter((s) => s.status === 'active' && !db.allocations.some((a) => a.studentId === s.id && a.status === 'active')).length;

  const all: (NavItem & { module: AdminModule })[] = [
    { module: 'dashboard', href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { module: 'students', href: '/admin/students', label: 'Students', icon: Users, section: 'People & rooms' },
    { module: 'allocations', href: '/admin/allocations', label: 'Allocations', icon: KeyRound, badge: unallocated, section: 'People & rooms' },
    { module: 'rooms', href: '/admin/rooms', label: 'Rooms', icon: BedDouble, section: 'People & rooms' },
    { module: 'hostels', href: '/admin/hostels', label: 'Hostels', icon: Building2, section: 'People & rooms' },
    { module: 'staff', href: '/admin/staff', label: 'Staff', icon: UserCog, section: 'People & rooms' },
    { module: 'complaints', href: '/admin/complaints', label: 'Complaints', icon: ClipboardList, badge: openComplaints, section: 'Operations' },
    { module: 'leave', href: '/admin/leave', label: 'Leave', icon: CalendarCheck, badge: pendingLeave, section: 'Operations' },
    { module: 'maintenance', href: '/admin/maintenance', label: 'Maintenance', icon: Wrench, badge: activeTasks, section: 'Operations' },
    { module: 'food', href: '/admin/food', label: 'Food & mess', icon: Utensils, section: 'Operations' },
    { module: 'payments', href: '/admin/payments', label: 'Payments', icon: CreditCard, section: 'Operations' },
    { module: 'notices', href: '/admin/notices', label: 'Notices', icon: Megaphone, section: 'Operations' },
    { module: 'reports', href: '/admin/reports', label: 'Reports', icon: BarChart3, section: 'Insights' },
    { module: 'activity', href: '/admin/activity', label: 'Activity log', icon: Activity, section: 'Insights' },
    { module: 'settings', href: '/admin/settings', label: 'Settings', icon: Settings, section: 'System' },
    { module: 'help', href: '/admin/help', label: 'Help', icon: HelpCircle, section: 'System' },
  ];
  const nav = all.filter((n) => canAccess(session?.role, n.module));

  return (
    <PortalShell area="admin" nav={nav}>
      {children}
    </PortalShell>
  );
}
