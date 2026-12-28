'use client';
import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FAQItem {
  _id: string;
  question: string;
  answer: string;
  order: number;
}

const FALLBACK: FAQItem[] = [
  { _id: '1', question: 'What brands does VISTORA carry?', answer: 'VISTORA is the exclusive distributor of 10+ global sanitaryware and bathware brands in Bangladesh, including premium European and Asian manufacturers.', order: 0 },
  { _id: '2', question: 'Do you offer installation services?', answer: 'Yes. Our certified technicians provide professional installation across all product categories — from tiles to freestanding tubs and kitchen sinks.', order: 1 },
  { _id: '3', question: 'What is your warranty policy?', answer: 'All VISTORA products come with a comprehensive 5-year warranty covering manufacturing defects. Extended warranty plans are also available.', order: 2 },
  { _id: '4', question: 'Can I visit a showroom before purchasing?', answer: 'Absolutely. We have 12+ showrooms across Bangladesh. Visit any location to see our full collection in person with guidance from our design consultants.', order: 3 },
  { _id: '5', question: 'Do you deliver across Bangladesh?', answer: 'Yes, we offer free delivery nationwide for orders above ৳50,000 with white-glove handling to ensure your products arrive in perfect condition.', order: 4 },
  { _id: '6', question: 'Can I customise tile or product orders?', answer: 'Yes. Our design team can assist with custom orders, bulk procurement, and project-specific sourcing for developers and architects.', order: 5 },
];

export default function FAQSection() {
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/faq')
      .then(r => r.json())
      .then(d => { if (d.success && d.data?.length) setFaqs(d.data); else setFaqs(FALLBACK); })
      .catch(() => setFaqs(FALLBACK));
  }, []);

  const items = faqs.length ? faqs : FALLBACK;

  return (
    <section id="faq" className="py-24 bg-t-bg relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.025] pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle, #c9a96e 1px, transparent 1px)', backgroundSize: '40px 40px' }}
      />

      <div className="max-w-4xl mx-auto px-6 relative">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="reveal flex items-center justify-center gap-4 mb-4">
            <div className="line-expand h-px bg-[#c9a96e]/50" />
            <span className="text-[#c9a96e] text-xs tracking-[0.3em] uppercase">Got Questions?</span>
            <div className="line-expand h-px bg-[#c9a96e]/50" />
          </div>
          <h2 className="reveal from-up text-4xl md:text-5xl font-light text-t-primary mb-4">
            Frequently Asked <span className="gold-text font-bold">Questions</span>
          </h2>
          <p className="reveal delay-200 text-t-muted max-w-xl mx-auto">
            Everything you need to know about VISTORA products, services, and support.
          </p>
        </div>

        {/* Accordion */}
        <div className="space-y-3">
          {items.map((faq, i) => {
            const isOpen = open === faq._id;
            return (
              /* Static wrapper carries the reveal animation — React never touches its className */
              <div key={faq._id} className={`reveal delay-${Math.min(i * 100, 400)}`}>
                {/* Inner div carries all dynamic open/close classes */}
                <div
                  className={`group border rounded-2xl transition-all duration-300 overflow-hidden ${
                    isOpen
                      ? 'border-[#c9a96e]/40 bg-[#c9a96e]/5'
                      : 'border-t-border bg-t-card hover:border-[#c9a96e]/20'
                  }`}
                >
                  <button
                    onClick={() => setOpen(isOpen ? null : faq._id)}
                    className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className={`font-medium text-sm md:text-base transition-colors ${isOpen ? 'text-[#c9a96e]' : 'text-t-primary group-hover:text-t-primary'}`}>
                      {faq.question}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`flex-shrink-0 transition-all duration-300 ${isOpen ? 'rotate-180 text-[#c9a96e]' : 'text-t-muted'}`}
                    />
                  </button>

                  <div
                    className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-96' : 'max-h-0'}`}
                  >
                    <p className="px-6 pb-5 text-t-secondary text-sm leading-relaxed border-t border-t-border/50 pt-4">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="reveal delay-400 mt-14 text-center">
          <p className="text-t-muted text-sm mb-5">Still have questions? Our team is here to help.</p>
          <a href="#" className="btn-gold inline-flex items-center gap-2 text-xs">
            Contact Us
          </a>
        </div>
      </div>
    </section>
  );
}
