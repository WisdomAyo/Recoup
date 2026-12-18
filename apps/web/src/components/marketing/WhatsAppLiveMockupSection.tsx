'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCheck, MessageSquare, ShieldCheck, Sparkles } from 'lucide-react';

const CHAT_SCENARIOS = [
  {
    id: 'pa',
    label: 'Ward Nurse PA',
    contact: 'Nurse Amaka · Ward 3',
    incoming:
      'Abeg help me get urgent PA code for Mrs. Adeyemi HYG/2026/00912 under Hygeia, emergency C-section ₦650k',
    aiTag: 'NHIA 60-Min SLA Started',
    reply:
      'Submitted to Hygeia desk. PA-HYG-902145 issued & locked permanently to Mrs. Adeyemi’s encounter.',
    badge: 'PA Proof Archived ✓',
  },
  {
    id: 'fake',
    label: 'Fake OPay Alert',
    contact: 'Warehouse Dispatch · Trade Fair',
    incoming:
      'Customer Chidi sent ₦1,950,000 OPay screenshot ref FAKE-99210 — driver is waiting to load cement',
    aiTag: 'Bank Feed Checked (1.8s)',
    reply:
      'HOLD DISPATCH. Zero matching credit on Mono/Paystack bank feed. High-risk fake alert (97/100) flagged.',
    badge: '₦1.95M Saved ✓',
  },
  {
    id: 'port',
    label: 'Apapa EIR Proof',
    contact: 'Clearing Clerk Tunde',
    incoming:
      'Returned 2x 40ft empty MSC containers to Lilypond bay, stamped EIR photo attached for ₦2.4M deposit',
    aiTag: 'Deposit Dossier Compiled',
    reply:
      'Stamped EIR verified. Complete refund bundle (BL + TDO + EIR) sent to MSC Nigeria & 7-day SLA timer active.',
    badge: '₦2.40M Claim Filed ✓',
  },
] as const;

export function WhatsAppLiveMockupSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = CHAT_SCENARIOS[activeIdx];

  return (
    <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
      {/* Left Narrative + Interactive Scenario Switcher */}
      <div className="lg:col-span-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-[11px] font-semibold text-sky-600 ring-1 ring-sky-200/70">
          <MessageSquare className="h-3.5 w-3.5" />
          WhatsApp-Native Operations
        </span>

        <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-slate-900">
          Your staff stay on WhatsApp.{' '}
          <span className="text-sky-500">Zero retraining.</span>
        </h2>

        <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500">
          Nurses, drivers, and storekeepers message our agent in English or Pidgin. Every proof is
          verified and archived automatically.
        </p>

        {/* Interactive Scenario Buttons */}
        <div className="mt-6 flex flex-wrap gap-2">
          {CHAT_SCENARIOS.map((sc, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`relative rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  active ? 'text-sky-700' : 'text-slate-500 hover:bg-white hover:text-slate-800'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="wa-mockup-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className="absolute inset-0 -z-10 rounded-xl bg-white shadow-sm ring-1 ring-sky-200"
                  />
                )}
                {sc.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3 text-xs">
          {[
            { top: '1.8s', label: 'Alert check' },
            { top: '60m', label: 'NHIA PA SLA' },
            { top: '5 Langs', label: 'EN / Pidgin+' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200/70 bg-white/80 p-3.5 text-center shadow-sm"
            >
              <div className="font-mono text-base font-bold text-slate-900">{stat.top}</div>
              <div className="mt-0.5 text-[11px] text-slate-400">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Interactive Sleek Phone Mockup */}
      <div className="lg:col-span-6">
        <div className="mx-auto max-w-md rounded-[34px] border border-slate-200/90 bg-white/95 p-3 shadow-[0_26px_64px_-24px_rgba(56,189,248,0.34)] backdrop-blur-xl">
          <div className="overflow-hidden rounded-[26px] border border-slate-100 bg-slate-50/90">
            {/* Phone Header */}
            <div className="flex items-center justify-between border-b border-slate-200/70 bg-white px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-blue-400 text-white">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">RecoupOS Desk AI</div>
                  <div className="text-[10px] font-medium text-sky-500">Online · Verified</div>
                </div>
              </div>
              <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[10px] font-semibold text-sky-600">
                WhatsApp Cloud
              </span>
            </div>

            {/* Animated Chat Stream */}
            <div className="min-h-[268px] space-y-3.5 p-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24 }}
                  className="space-y-3.5"
                >
                  {/* Incoming Bubble */}
                  <motion.div
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.28 }}
                    className="max-w-[86%] rounded-2xl rounded-tl-sm border border-slate-200/70 bg-white px-3.5 py-2.5 shadow-sm"
                  >
                    <div className="text-[10px] font-semibold text-slate-400">
                      {current.contact}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      {current.incoming}
                    </p>
                  </motion.div>

                  {/* Center AI Action Pill */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.16, duration: 0.25 }}
                    className="flex justify-center"
                  >
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100/80 px-3 py-1 text-[10px] font-semibold text-sky-700">
                      <ShieldCheck className="h-3 w-3" />
                      {current.aiTag}
                    </span>
                  </motion.div>

                  {/* Outgoing RecoupOS Reply Bubble */}
                  <motion.div
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.28, duration: 0.3 }}
                    className="ml-auto max-w-[88%] rounded-2xl rounded-tr-sm bg-gradient-to-br from-sky-400 to-blue-400 px-3.5 py-2.5 text-white shadow-sm shadow-sky-200"
                  >
                    <p className="text-xs leading-relaxed">{current.reply}</p>
                    <div className="mt-2 flex items-center justify-between border-t border-white/20 pt-1.5 text-[10px] text-sky-50">
                      <span className="font-semibold">{current.badge}</span>
                      <CheckCheck className="h-3.5 w-3.5" />
                    </div>
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
