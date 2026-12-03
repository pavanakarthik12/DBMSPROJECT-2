import type { Metadata } from 'next';
import { ContactContent } from './ContactContent';

export const metadata: Metadata = { title: 'Contact', description: 'Reach the VJIT hostel office, wardens and emergency support.' };

export default function ContactPage() {
  return <ContactContent />;
}
