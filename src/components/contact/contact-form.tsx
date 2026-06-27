'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { createSupportTicket } from '@/lib/actions';
import toast from 'react-hot-toast';

export function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const result = await createSupportTicket(form);
    setLoading(false);
    if (result.success) {
      toast.success('Message sent! We will respond within 24 hours.');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } else {
      toast.error(result.error || 'Failed to send');
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <h2 className="font-display text-3xl mb-2">Send a Message</h2>
      <Input placeholder="Name *" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
      <div className="grid grid-cols-2 gap-4">
        <Input type="email" placeholder="Email *" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        <Input type="tel" placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
      </div>
      <Input placeholder="Subject *" required value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} />
      <Textarea placeholder="Message *" required rows={6} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
      <Button type="submit" size="lg" disabled={loading}>{loading ? 'Sending...' : 'Send Message'}</Button>
    </form>
  );
}