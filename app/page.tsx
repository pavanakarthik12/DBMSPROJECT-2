import Link from 'next/link';
import { 
  Building2, 
  Users, 
  Utensils, 
  Wifi, 
  Shield, 
  BookOpen, 
  Wrench,
  Clock,
  Phone,
  Mail,
  ArrowRight,
  Home,
  FileText
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-gray-200 bg-white sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary-600 rounded-sm flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-white rounded-full"></div>
              </div>
              <div>
                <div className="font-bold text-lg text-gray-900">VJIT HOSTEL</div>
                <div className="text-xs text-gray-500 uppercase tracking-wide">Vidya Jyothi Institute of Technology</div>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <Link href="#facilities" className="text-sm text-gray-600 hover:text-primary-600 font-medium">
                Facilities
              </Link>
              <Link href="#timings" className="text-sm text-gray-600 hover:text-primary-600 font-medium">
                Timings
              </Link>
              <Link href="#contact" className="text-sm text-gray-600 hover:text-primary-600 font-medium">
                Contact
              </Link>
              <div className="flex items-center space-x-3">
                <Link
                  href="/auth/login?role=student"
                  className="px-5 py-2 text-sm text-secondary-900 hover:bg-gray-100 rounded font-medium border border-gray-200"
                >
                  Student Login
                </Link>
                <Link
                  href="/auth/login?role=admin"
                  className="px-5 py-2 bg-primary-600 text-white rounded hover:bg-primary-700 font-medium text-sm"
                >
                  Admin Login
                </Link>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative bg-white">
        <div className="absolute top-0 right-0 w-1/3 h-full vjit-dots opacity-30"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center space-x-2 px-3 py-1 bg-primary-50 rounded-full mb-6">
                <div className="w-2 h-2 bg-primary-600 rounded-full"></div>
                <span className="text-sm font-medium text-primary-700">Hostel Management System</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
                VJIT Hostel
              </h1>
              <p className="text-xl text-gray-600 mb-6">
                Digital hostel management for Vidya Jyothi Institute of Technology
              </p>
              <p className="text-gray-500 mb-8 max-w-lg">
                Manage room allocations, mess services, complaints, leave requests, and hostel operations in one unified platform.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/auth/login?role=student"
                  className="inline-flex items-center justify-center px-6 py-3 bg-primary-600 text-white rounded hover:bg-primary-700 font-medium"
                >
                  Student Portal
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
                <Link
                  href="/auth/login?role=admin"
                  className="inline-flex items-center justify-center px-6 py-3 border-2 border-secondary-900 text-secondary-900 rounded hover:bg-secondary-50 font-medium"
                >
                  Admin Portal
                </Link>
              </div>
            </div>
            
            <div className="relative">
              <div className="relative z-10 bg-white p-6 rounded-lg border-2 border-gray-200 shadow-lg">
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-primary-100 rounded flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Total Capacity</div>
                      <div className="text-2xl font-bold text-gray-900">700</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500">Occupancy</div>
                    <div className="text-2xl font-bold text-primary-600">92%</div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Boys Hostels</span>
                    <span className="text-sm font-semibold text-gray-900">2 Blocks</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Girls Hostels</span>
                    <span className="text-sm font-semibold text-gray-900">1 Block</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Active Students</span>
                    <span className="text-sm font-semibold text-gray-900">644</span>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-primary-100 rounded-lg -z-10"></div>
              <div className="absolute -top-4 -left-4 w-24 h-24 border-2 border-secondary-900 rounded-lg -z-10"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { icon: Building2, label: 'Room Management', desc: 'Digital allocation' },
              { icon: Utensils, label: 'Mess Services', desc: 'Menu & feedback' },
              { icon: FileText, label: 'Complaints', desc: 'Quick resolution' },
              { icon: Clock, label: 'Leave Requests', desc: 'Online approval' },
            ].map((item, idx) => (
              <div key={idx} className="bg-white p-6 rounded-lg border border-gray-200">
                <item.icon className="w-10 h-10 text-primary-600 mb-4" />
                <h3 className="font-semibold text-gray-900 mb-1">{item.label}</h3>
                <p className="text-sm text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Facilities */}
      <section id="facilities" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Hostel Facilities</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Modern infrastructure and essential amenities for comfortable campus living
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Building2, label: 'Accommodation', desc: 'Spacious rooms with beds and storage' },
              { icon: Utensils, label: 'Mess', desc: 'Hygienic kitchen serving nutritious meals' },
              { icon: Wifi, label: 'Wi-Fi', desc: 'High-speed internet connectivity' },
              { icon: Shield, label: 'Security', desc: '24/7 security and CCTV surveillance' },
              { icon: BookOpen, label: 'Study Areas', desc: 'Quiet reading rooms for students' },
              { icon: Users, label: 'Recreation', desc: 'Indoor games and common areas' },
              { icon: Wrench, label: 'Maintenance', desc: 'Prompt maintenance services' },
              { icon: Home, label: 'Student Support', desc: 'Dedicated staff assistance' },
            ].map((item, idx) => (
              <div key={idx} className="p-5 rounded-lg border border-gray-200 hover:border-primary-200 hover:bg-primary-50/30">
                <item.icon className="w-8 h-8 text-primary-600 mb-3" />
                <h3 className="font-semibold text-gray-900 mb-1 text-sm">{item.label}</h3>
                <p className="text-xs text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timings */}
      <section id="timings" className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Daily Schedule</h2>
            <p className="text-gray-600">Important timings for hostel operations</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-200">
            {[
              { label: 'Gate Opening', time: '06:00 AM' },
              { label: 'Breakfast', time: '07:00 AM - 09:00 AM' },
              { label: 'Lunch', time: '01:00 PM - 03:00 PM' },
              { label: 'Snacks', time: '04:30 PM - 05:30 PM' },
              { label: 'Dinner', time: '07:30 PM - 09:30 PM' },
              { label: 'Gate Closing', time: '09:30 PM' },
              { label: 'Office Hours', time: '09:00 AM - 05:00 PM' },
            ].map((timing, idx) => (
              <div key={idx} className="flex justify-between items-center p-4">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-primary-600" />
                  <span className="font-medium text-gray-900">{timing.label}</span>
                </div>
                <span className="text-gray-600 font-semibold text-sm">{timing.time}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Get in Touch</h2>
            <p className="text-gray-600">Contact hostel administration for assistance</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="p-6 rounded-lg border border-gray-200 bg-gray-50">
              <h3 className="font-semibold text-gray-900 mb-4">Hostel Office</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-primary-600 mt-0.5" />
                  <div>
                    <div className="text-xs text-gray-500">Phone</div>
                    <div className="text-sm font-medium text-gray-900">Available via portal</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-primary-600 mt-0.5" />
                  <div>
                    <div className="text-xs text-gray-500">Email</div>
                    <div className="text-sm font-medium text-gray-900">Available via portal</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-6 rounded-lg border border-gray-200 bg-gray-50">
              <h3 className="font-semibold text-gray-900 mb-4">Emergency</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-primary-600 mt-0.5" />
                  <div>
                    <div className="text-xs text-gray-500">Security</div>
                    <div className="text-sm font-medium text-gray-900">24/7 Available</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Wrench className="w-5 h-5 text-primary-600 mt-0.5" />
                  <div>
                    <div className="text-xs text-gray-500">Maintenance</div>
                    <div className="text-sm font-medium text-gray-900">Submit via complaint system</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary-900 text-gray-300 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-primary-600 rounded flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white rounded-full"></div>
                </div>
                <span className="font-bold text-white">VJIT HOSTEL</span>
              </div>
              <p className="text-sm text-gray-400">Digital hostel management for VJIT</p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3 text-sm">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="#facilities" className="hover:text-primary-400">Facilities</Link></li>
                <li><Link href="#timings" className="hover:text-primary-400">Timings</Link></li>
                <li><Link href="#contact" className="hover:text-primary-400">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3 text-sm">For Students</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/auth/login?role=student" className="hover:text-primary-400">Student Login</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3 text-sm">For Admins</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/auth/login?role=admin" className="hover:text-primary-400">Admin Login</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 pt-6 text-center text-sm">
            <p>&copy; {new Date().getFullYear()} Vidya Jyothi Institute of Technology. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
