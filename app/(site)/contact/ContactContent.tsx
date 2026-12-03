'use client';

import { useState } from 'react';
import { Clock, Mail, MapPin, Phone, Siren } from 'lucide-react';
import { toast } from 'sonner';
import { HelpArt } from '@/components/art/Scenes';
import { PageIntro } from '@/components/site/Shared';
import { Button } from '@/components/ui/Button';
import { SelectInput, TextArea, TextInput } from '@/components/ui/Form';
import { STAFF_ROLE_LABEL } from '@/lib/labels';
import { isEmail } from '@/lib/services/core';
import { useDb } from '@/lib/store/store';

export function ContactContent() {
  const db = useDb();
  const { settings } = db;
  const [form, setForm] = useState({ name: '', email: '', topic: 'admission', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const contacts = db.staff.filter((s) => ['warden', 'assistant_warden', 'mess_manager', 'accountant'].includes(s.role) && s.status === 'active');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = 'Please enter your name.';
    if (!isEmail(form.email)) next.email = 'Enter a valid email address.';
    if (form.message.trim().length < 10) next.message = 'Please write a little more so we can help.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setSending(true);
    await new Promise((r) => setTimeout(r, 500));
    setSending(false);
    setSent(true);
    toast.success('Message recorded', { description: 'Demo mode: messages are not emailed anywhere.' });
  };

  return (
    <>
      <PageIntro eyebrow="Contact" title="Talk to the hostel office." art={<HelpArt />}>
        <p>Residents should raise issues through Complaints in the portal so they can be tracked. For admissions, fees or anything else, reach the office below.</p>
      </PageIntro>
      <section className="container-page grid gap-10 py-12 md:grid-cols-[1fr_1.2fr]">
        <div className="space-y-6">
          <ul className="space-y-4 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden />
              <span>
                <span className="block font-semibold text-ink-900">Hostel office</span>
                <span className="text-ink-600">{settings.address}</span>
              </span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden />
              <span>
                <span className="block font-semibold text-ink-900">Phone</span>
                <span className="text-ink-600">{settings.supportPhone}</span>
              </span>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden />
              <span>
                <span className="block font-semibold text-ink-900">Email</span>
                <span className="text-ink-600">{settings.supportEmail}</span>
              </span>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden />
              <span>
                <span className="block font-semibold text-ink-900">Office hours</span>
                <span className="text-ink-600">Monday–Saturday, 9:30 AM – 5:00 PM</span>
              </span>
            </li>
          </ul>
          <div className="flex gap-3 rounded-lg border border-brand-200 bg-brand-50 p-4 text-sm">
            <Siren className="h-5 w-5 shrink-0 text-brand-700" aria-hidden />
            <span>
              <span className="block font-semibold text-brand-800">24×7 emergency</span>
              <span className="text-brand-800">{settings.emergencyPhone}</span>
            </span>
          </div>
          <div>
            <h2 className="text-sm font-semibold">Key contacts</h2>
            <ul className="mt-3 divide-y divide-paper-200 rounded-lg border border-paper-200 bg-white">
              {contacts.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                  <span>
                    <span className="block font-medium text-ink-900">{c.name}</span>
                    <span className="text-xs text-ink-400">
                      {STAFF_ROLE_LABEL[c.role]}
                      {c.hostelId ? ` · ${db.hostels.find((h) => h.id === c.hostelId)?.name}` : ''}
                    </span>
                  </span>
                  <span className="tabular-nums text-ink-600">{c.phone}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="card p-6">
          {sent ? (
            <div className="py-10 text-center">
              <h2 className="text-lg font-bold">Thanks, {form.name.split(' ')[0]}.</h2>
              <p className="mt-2 text-sm text-ink-500">The hostel office usually replies within one working day.</p>
              <Button variant="secondary" className="mt-6" onClick={() => { setSent(false); setForm({ name: '', email: '', topic: 'admission', message: '' }); }}>
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4" noValidate>
              <h2 className="text-lg font-bold">Send a message</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput label="Your name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} autoComplete="name" />
                <TextInput label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} autoComplete="email" />
              </div>
              <SelectInput
                label="Topic"
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
                options={[
                  { value: 'admission', label: 'Hostel admission' },
                  { value: 'fees', label: 'Fees & payments' },
                  { value: 'parent', label: 'Parent enquiry' },
                  { value: 'other', label: 'Something else' },
                ]}
              />
              <TextArea label="Message" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} error={errors.message} rows={5} />
              <Button type="submit" loading={sending} className="w-full sm:w-auto">
                Send message
              </Button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
