'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Building2,
  User,
  Utensils,
  Clock,
  AlertCircle,
  FileText,
  Home,
  Bell,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { getDemoStudent } from '@/lib/data/students';
import { getHostelById, getRoomById } from '@/lib/data/hostels';
import { getTodayMeals, getNextMeal } from '@/lib/data/food';
import { getLatestNotices } from '@/lib/data/notices';
import { getComplaints } from '@/lib/data/complaints';

export default function StudentDashboard() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check auth
    const role = localStorage.getItem('vjit_role');
    if (role !== 'student') {
      router.push('/auth/login?role=student');
      return;
    }
    setLoading(false);
  }, [router]);

  const student = getDemoStudent();
  const hostel = getHostelById(student.hostelId);
  const room = getRoomById(student.roomId);
  const todayMeals = getTodayMeals();
  const nextMeal = getNextMeal();
  const notices = getLatestNotices(3);
  const myComplaints = getComplaints().filter(c => c.studentId === student.id);

  const handleLogout = () => {
    localStorage.removeItem('vjit_role');
    localStorage.removeItem('vjit_email');
    router.push('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className={`fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 z-50 transform transition-transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-600 rounded flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white rounded-full"></div>
              </div>
              <span className="font-bold text-gray-900">VJIT HOSTEL</span>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="md:hidden">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <nav className="p-4 space-y-1">
          {[
            { icon: Home, label: 'Dashboard', href: '/student/dashboard', active: true },
            { icon: User, label: 'Profile', href: '/student/profile' },
            { icon: Building2, label: 'My Room', href: '/student/room' },
            { icon: Utensils, label: 'Food', href: '/student/food' },
            { icon: AlertCircle, label: 'Complaints', href: '/student/complaints' },
            { icon: FileText, label: 'Leave', href: '/student/leave' },
            { icon: Bell, label: 'Notices', href: '/student/notices' },
          ].map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                item.active
                  ? 'bg-primary-50 text-primary-700 font-medium'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-sm">{item.label}</span>
            </a>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors w-full"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="md:ml-64 min-h-screen">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button onClick={() => setSidebarOpen(true)} className="md:hidden">
                  <Menu className="w-6 h-6" />
                </button>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Welcome, {student.name}</h1>
                  <p className="text-sm text-gray-500">{student.studentId} • {student.department}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <button className="relative p-2 hover:bg-gray-100 rounded-lg">
                  <Bell className="w-5 h-5 text-gray-700" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-primary-600 rounded-full"></span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-4 sm:p-6 lg:p-8 space-y-6">
          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-primary-100 rounded flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Hostel</p>
                  <p className="text-sm font-semibold text-gray-900">{hostel?.name}</p>
                </div>
              </div>
            </div>
            <div className="bg-white p-5 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-green-100 rounded flex items-center justify-center">
                  <Home className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Room</p>
                  <p className="text-sm font-semibold text-gray-900">Room {room?.roomNumber}</p>
                </div>
              </div>
            </div>
            <div className="bg-white p-5 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-orange-100 rounded flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Complaints</p>
                  <p className="text-sm font-semibold text-gray-900">{myComplaints.length} Active</p>
                </div>
              </div>
            </div>
            <div className="bg-white p-5 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-blue-100 rounded flex items-center justify-center">
                  <Clock className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Gate Closes</p>
                  <p className="text-sm font-semibold text-gray-900">09:30 PM</p>
                </div>
              </div>
            </div>
          </div>

          {/* Today's Schedule & Next Meal */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Next Meal */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900">Next Meal</h2>
                <Utensils className="w-5 h-5 text-primary-600" />
              </div>
              {nextMeal ? (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-gray-900 capitalize">{nextMeal.mealType}</span>
                    <span className="text-xs text-gray-500">{nextMeal.time}</span>
                  </div>
                  <div className="space-y-1">
                    {nextMeal.items.map((item, idx) => (
                      <div key={idx} className="text-sm text-gray-600">• {item}</div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-500">No more meals today</p>
              )}
            </div>

            {/* Today's Schedule */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900">Today's Schedule</h2>
                <Clock className="w-5 h-5 text-primary-600" />
              </div>
              <div className="space-y-2">
                {todayMeals.map((meal) => (
                  <div key={meal.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                    <span className="text-sm font-medium text-gray-900 capitalize">{meal.mealType}</span>
                    <span className="text-xs text-gray-500">{meal.time}</span>
                  </div>
                ))}
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm font-medium text-gray-900">Gate Closing</span>
                  <span className="text-xs text-gray-500">09:30 PM</span>
                </div>
              </div>
            </div>
          </div>

          {/* Room Details & Notices */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* My Room */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-900 mb-4">My Room</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Hostel</span>
                  <span className="text-sm font-medium text-gray-900">{hostel?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Room</span>
                  <span className="text-sm font-medium text-gray-900">Room {room?.roomNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Bed</span>
                  <span className="text-sm font-medium text-gray-900">Bed 1</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Capacity</span>
                  <span className="text-sm font-medium text-gray-900">{room?.capacity} students</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Occupancy</span>
                  <span className="text-sm font-medium text-gray-900">{room?.currentOccupancy}/{room?.capacity}</span>
                </div>
              </div>
            </div>

            {/* Latest Notices */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900">Latest Notices</h2>
                <Bell className="w-5 h-5 text-primary-600" />
              </div>
              <div className="space-y-3">
                {notices.map((notice) => (
                  <div key={notice.id} className="pb-3 border-b border-gray-100 last:border-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span className="text-sm font-medium text-gray-900">{notice.title}</span>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        notice.priority === 'urgent' ? 'bg-red-100 text-red-700' :
                        notice.priority === 'important' ? 'bg-orange-100 text-orange-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {notice.priority}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 line-clamp-2">{notice.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Complaints */}
          {myComplaints.length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-900 mb-4">My Complaints</h2>
              <div className="space-y-3">
                {myComplaints.map((complaint) => (
                  <div key={complaint.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <div className="text-sm font-medium text-gray-900 mb-1">{complaint.subject}</div>
                      <div className="text-xs text-gray-500">{complaint.complaintNumber}</div>
                    </div>
                    <span className={`px-3 py-1 rounded text-xs font-medium ${
                      complaint.status === 'resolved' ? 'bg-green-100 text-green-700' :
                      complaint.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {complaint.status.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
