'use client';

import { BedDouble, CalendarCheck, ClipboardList, CreditCard, HelpCircle, House, Megaphone, UserRound, Utensils } from 'lucide-react';
import { PortalShell, type NavItem } from '@/components/portal/PortalShell';
import { useCurrentStudent } from '@/components/portal/useCurrent';
import { isOpen } from '@/lib/services/complaintService';
import { visibleNotices } from '@/lib/services/noticeService';
import { paymentStatus } from '@/lib/services/paymentService';

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const { db, session, student } = useCurrentStudent();
  const openComplaints = student ? db.complaints.filter((c) => c.studentId === student.id && isOpen(c)).length : 0;
  const leaveAttention = student ? db.leaves.filter((l) => l.studentId === student.id && l.status === 'clarification').length : 0;
  const dues = student ? db.payments.filter((p) => p.studentId === student.id && paymentStatus(p) === 'overdue').length : 0;
  const urgent = visibleNotices(db, session).filter((n) => n.priority === 'urgent').length;

  const nav: NavItem[] = [
    { href: '/student', label: 'Dashboard', icon: House },
    { href: '/student/hostel', label: 'My hostel', icon: BedDouble },
    { href: '/student/food', label: 'Food', icon: Utensils },
    { href: '/student/complaints', label: 'Complaints', icon: ClipboardList, badge: openComplaints },
    { href: '/student/leave', label: 'Leave', icon: CalendarCheck, badge: leaveAttention },
    { href: '/student/payments', label: 'Payments', icon: CreditCard, badge: dues },
    { href: '/student/notices', label: 'Notices', icon: Megaphone, badge: urgent },
    { href: '/student/profile', label: 'Profile', icon: UserRound, section: 'Account' },
    { href: '/student/help', label: 'Help', icon: HelpCircle, section: 'Account' },
  ];
  const tabs: NavItem[] = [
    { href: '/student', label: 'Home', icon: House },
    { href: '/student/food', label: 'Food', icon: Utensils },
    { href: '/student/complaints', label: 'Complaints', icon: ClipboardList, badge: openComplaints },
    { href: '/student/leave', label: 'Leave', icon: CalendarCheck, badge: leaveAttention },
  ];

  return (
    <PortalShell area="student" nav={nav} mobileTabs={tabs}>
      {children}
    </PortalShell>
  );
}
