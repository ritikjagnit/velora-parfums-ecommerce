import { useState } from 'react';
import { Mail, Clock, ShieldCheck } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { PageTransition } from '../animations/MotionPrimitives';

export default function ContactPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', orderNumber: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    showToast('Thank you. Our discreet care team will respond within 24 hours.');
    setForm({ name: '', email: '', orderNumber: '', message: '' });
  };

  return (
    <PageTransition>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <span className="text-xs tracking-[0.22em] uppercase text-burgundy font-semibold">Concierge</span>
          <h1 className="font-editorial text-4xl sm:text-5xl">Contact Us</h1>
          <p className="text-sm text-charcoal-muted leading-relaxed">
            Questions about sizing, discreet delivery, or an existing order? Reach out to our private support desk.
          </p>
          <div className="space-y-4 pt-2 text-sm">
            <p className="flex items-center gap-3"><Mail className="w-4 h-4 text-burgundy" /> care@velora.in</p>
            <p className="flex items-center gap-3"><Clock className="w-4 h-4 text-burgundy" /> Mon – Sat, 10:00 AM – 7:00 PM IST</p>
            <p className="flex items-center gap-3"><ShieldCheck className="w-4 h-4 text-burgundy" /> All inquiries handled confidentially</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 bg-white rounded-3xl p-7 sm:p-9 border border-charcoal/10 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your Name"
              className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
            />
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Your Email"
              className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
            />
          </div>
          <input
            value={form.orderNumber}
            onChange={(e) => setForm({ ...form, orderNumber: e.target.value })}
            placeholder="Order Number (optional)"
            className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
          />
          <textarea
            rows={4}
            required
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="How can we help?"
            className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
          />
          <button
            type="submit"
            className="px-8 py-3.5 rounded-full bg-burgundy text-ivory text-xs tracking-[0.16em] uppercase font-semibold hover:bg-burgundy-deep transition-colors"
          >
            Send Message
          </button>
        </form>
      </div>
    </PageTransition>
  );
}
