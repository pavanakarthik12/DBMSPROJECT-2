/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return [
      { source: '/auth/login', destination: '/login', permanent: false },
      { source: '/student/dashboard', destination: '/student', permanent: false },
      { source: '/admin/dashboard', destination: '/admin', permanent: false },
    ];
  },
};

module.exports = nextConfig;
