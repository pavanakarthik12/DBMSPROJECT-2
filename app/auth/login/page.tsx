'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Building2, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

// Mock authentication (using local data)
const mockAuth = {
  student: { email: 'demo.student@vjit.ac.in', password: 'Demo@123' },
  admin: { email: 'demo.admin@vjit.ac.in', password: 'Admin@123' },
};

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = searchParams.get('role') || 'student';
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // Check credentials
      const credentials = role === 'student' ? mockAuth.student : mockAuth.admin;
      
      if (email === credentials.email && password === credentials.password) {
        // Store session
        localStorage.setItem('vjit_role', role);
        localStorage.setItem('vjit_email', email);
        
        toast.success('Login successful!');
        
        // Redirect to dashboard
        if (role === 'student') {
          router.push('/student/dashboard');
        } else {
          router.push('/admin/dashboard');
        }
      } else {
        throw new Error('Invalid email or password');
      }
    } catch (err: any) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="p-4 sm:p-6 bg-white border-b border-gray-200">
        <Link href="/" className="inline-flex items-center gap-2 text-gray-700 hover:text-primary-600">
          <div className="w-8 h-8 bg-primary-600 rounded flex items-center justify-center">
            <div className="w-5 h-5 border-2 border-white rounded-full"></div>
          </div>
          <span className="font-semibold">VJIT Hostel</span>
        </Link>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Login Card */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded mb-4">
                <div className="w-10 h-10 border-2 border-white rounded-full"></div>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {role === 'student' ? 'Student Login' : 'Admin Login'}
              </h1>
              <p className="text-gray-600 text-sm">
                {role === 'student' 
                  ? 'Access your hostel dashboard' 
                  : 'Manage hostel operations'}
              </p>
            </div>

            {/* Role Switcher */}
            <div className="flex gap-2 p-1 bg-gray-100 rounded-lg mb-6">
              <Link
                href="/auth/login?role=student"
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium text-center transition-colors ${
                  role === 'student'
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Student
              </Link>
              <Link
                href="/auth/login?role=admin"
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium text-center transition-colors ${
                  role === 'admin'
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Admin
              </Link>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            {/* Demo Credentials */}
            <div className="mb-6 p-4 bg-primary-50 border border-primary-200 rounded-lg">
              <p className="text-sm font-medium text-primary-900 mb-2">Demo Credentials:</p>
              <div className="text-xs text-primary-700 space-y-1 font-mono">
                {role === 'student' ? (
                  <>
                    <p>Email: demo.student@vjit.ac.in</p>
                    <p>Password: Demo@123</p>
                  </>
                ) : (
                  <>
                    <p>Email: demo.admin@vjit.ac.in</p>
                    <p>Password: Admin@123</p>
                  </>
                )}
              </div>
            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 focus:border-transparent outline-none"
                    placeholder={role === 'student' ? 'student@vjit.ac.in' : 'admin@vjit.ac.in'}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 focus:border-transparent outline-none"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-600"
                  />
                  <span className="ml-2 text-sm text-gray-600">Remember me</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white font-semibold rounded-lg transition-colors"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-gray-600">
              {role === 'student' ? (
                <p>
                  <Link href="/auth/login?role=admin" className="text-primary-600 hover:text-primary-700 font-medium">
                    Admin Login
                  </Link>
                </p>
              ) : (
                <p>
                  <Link href="/auth/login?role=student" className="text-primary-600 hover:text-primary-700 font-medium">
                    Student Login
                  </Link>
                </p>
              )}
            </div>
          </div>

          {/* Footer */}
          <p className="text-center mt-6 text-sm text-gray-500">
            &copy; 2024 Vidya Jyothi Institute of Technology
          </p>
        </div>
      </div>
    </div>
  );
}
