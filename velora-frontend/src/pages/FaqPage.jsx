import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { PageTransition } from '../animations/MotionPrimitives';

const FAQS = [
  {
    q: 'How long do VELORA Extrait de Parfums and Attars last?',
    a: 'Our Extrait de Parfum editions carry a 28–30% fragrance oil concentration and last 10–12+ hours. Our alcohol-free Pure Attar oils last 12–16 hours close to the skin.',
  },
  {
    q: 'How does the complimentary 2ml sample work?',
    a: 'Every full-size bottle arrives with a matching 2ml glass tester vial. Try the sample first—if it isn’t your signature scent, you can return the unopened, sealed full bottle within 7 days.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We support Cash / UPI on Delivery (COD) and encrypted online payments via Razorpay (UPI, Credit/Debit Cards, NetBanking). We never store card details on our servers.',
  },
  {
    q: 'How long does shipping take?',
    a: 'Metro PIN codes typically receive orders within 1–2 business days, and other serviceable Indian PIN codes within 2–4 business days.',
  },
  {
    q: 'Are VELORA attars alcohol-free?',
    a: 'Yes. All fragrances in our Artisanal Attars collection are 100% alcohol-free pure botanical perfume oils crafted on an aged sandalwood base.',
  },
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <PageTransition>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 lg:py-20">
        <div className="text-center mb-12">
          <span className="text-xs tracking-[0.22em] uppercase text-burgundy font-semibold">Help Center</span>
          <h1 className="font-editorial text-4xl sm:text-5xl mt-2">Frequently Asked Questions</h1>
        </div>
        <div className="space-y-3">
          {FAQS.map((faq, idx) => (
            <div key={faq.q} className="bg-white rounded-2xl border border-charcoal/10 overflow-hidden">
              <button
                onClick={() => setOpenIdx(openIdx === idx ? -1 : idx)}
                className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 font-medium"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${openIdx === idx ? 'rotate-180 text-burgundy' : ''}`} />
              </button>
              {openIdx === idx && (
                <div className="px-6 pb-5 text-sm text-charcoal-muted leading-relaxed">{faq.a}</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </PageTransition>
  );
}
