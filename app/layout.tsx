import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { Toaster } from 'sonner';
import './globals.css';

const sans = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

export const metadata: Metadata = {
  title: {
    default: 'VJIT Hostel — Vidya Jyothi Institute of Technology',
    template: '%s · VJIT Hostel',
  },
  description: 'One place for hostel life, services and management at Vidya Jyothi Institute of Technology — rooms, mess, complaints, leave, notices and payments.',
  applicationName: 'VJIT Hostel',
  icons: { icon: '/assets/vjit/favicon.png', apple: '/assets/vjit/favicon.png' },
};

export const viewport: Viewport = {
  themeColor: '#1C2951',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={sans.variable}>
      <body className="font-sans">
        {children}
        <Toaster position="top-center" closeButton toastOptions={{ classNames: { toast: 'font-sans text-sm' } }} />
      </body>
    </html>
  );
}
