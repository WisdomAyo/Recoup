'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'Do we need to replace our EMR, Excel sheets, or accounting app?',
    a: 'No. RecoupOS sits right on top of what you already use — WhatsApp, Excel/CSV exports, remittance PDFs, and your existing bank alerts.',
  },
  {
    q: 'How much do we pay upfront to start?',
    a: '₦0 upfront. We audit your last 90 days for free, show you the exact missing cash with proof, and only charge 5%–18% after verified money lands in your bank.',
  },
  {
    q: 'Is patient and company financial data protected under NDPA 2023?',
    a: 'Yes. We run zero-data-retention AI (store: false), sign a formal Data Processing Agreement, and isolate every client workspace with full immutable audit logs.',
  },
  {
    q: 'How quickly do we see our first Executive Leakage Report?',
    a: 'Within 48 hours of submitting your last 90 days of invoices, HMO batches, or remittance statements.',
  },
];

export function InteractiveFaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-3xl space-y-2.5">
      {FAQS.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div
            key={item.q}
            className={`overflow-hidden rounded-2xl border bg-white/90 transition ${
              isOpen ? 'border-sky-200 shadow-sm' : 'border-slate-200/75 hover:border-sky-200/80'
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <span className="text-sm font-semibold text-slate-900">{item.q}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-sky-500' : ''
                }`}
              />
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="border-t border-slate-100 px-5 pb-4 pt-3 text-xs leading-relaxed text-slate-500">
                    {item.a}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
