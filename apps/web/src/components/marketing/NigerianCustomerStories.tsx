'use client';

import { motion } from 'framer-motion';
import { KineticCard } from './KineticPrimitives';

const STORIES = [
  {
    metric: '+₦4.8M',
    caption: 'Recovered in 45 days',
    quote:
      'We wrote off millions in HMO deductions every quarter. RecoupOS pulled our nurses’ old WhatsApp PA codes and brought the cash back.',
    author: 'Dr. Adewale O.',
    org: '40-Bed Private Hospital · Ikeja, Lagos',
  },
  {
    metric: '₦1.95M',
    caption: 'Fake alert stopped Day 1',
    quote:
      'A buyer sent a clean OPay screenshot while the truck was loading cement. RecoupOS flagged zero bank credit in two seconds.',
    author: 'Alhaji Musa D.',
    org: 'Wholesale Depot · Trade Fair, Lagos',
  },
  {
    metric: '+₦3.6M',
    caption: 'Container deposits unlocked',
    quote:
      'Shipping lines held our empty container deposits for months. Now EIR proofs auto-file refund packs without us chasing emails.',
    author: 'Chuka E.',
    org: 'Import & Haulage Fleet · Apapa',
  },
];

export function NigerianCustomerStories() {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
      {STORIES.map((story, idx) => (
        <motion.div
          key={story.author}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ delay: idx * 0.08 }}
        >
          <KineticCard className="h-full rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-sm">
            <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
              <span className="tabular-nums text-2xl font-bold text-sky-600">{story.metric}</span>
              <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[10px] font-semibold text-sky-700">
                {story.caption}
              </span>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-slate-600">&ldquo;{story.quote}&rdquo;</p>
            <div className="mt-5 pt-2">
              <div className="text-xs font-bold text-slate-900">{story.author}</div>
              <div className="text-[11px] text-slate-400">{story.org}</div>
            </div>
          </KineticCard>
        </motion.div>
      ))}
    </div>
  );
}
