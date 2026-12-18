'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, FileSpreadsheet, Landmark, MessageSquare, Sparkles } from 'lucide-react';

/**
 * Pictorial 3-Step Visual Story (Scroll-triggered mini UI mockups instead of heavy text).
 */
export function VisualStoryTimeline() {
  return (
    <div className="relative">
      {/* Subtle Horizontal Connecting Line on Desktop */}
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        style={{ originX: 0 }}
        className="pointer-events-none absolute left-10 right-10 top-12 hidden h-px bg-gradient-to-r from-sky-200 via-sky-400/60 to-blue-300 md:block"
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* STEP 1 — Visual Input Drop */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          whileHover={{ y: -4 }}
          className="relative rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-[0_6px_24px_-10px_rgba(15,23,42,0.08)]"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 font-mono text-xs font-bold text-sky-600 ring-1 ring-sky-200/70">
              01
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Capture
            </span>
          </div>

          {/* Mini Animated UI Visual */}
          <div className="mt-4 flex h-36 flex-col justify-center gap-2 rounded-2xl bg-slate-50/90 p-3.5 ring-1 ring-slate-100">
            <motion.div
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-[11px] shadow-sm ring-1 ring-slate-100"
            >
              <MessageSquare className="h-3.5 w-3.5 text-sky-500" />
              <span className="truncate font-medium text-slate-700">
                &quot;Abeg PA code for Hygeia...&quot;
              </span>
            </motion.div>
            <motion.div
              animate={{ y: [0, 3, 0] }}
              transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
              className="flex items-center justify-between rounded-xl bg-sky-50/80 px-3 py-2 text-[11px] ring-1 ring-sky-100"
            >
              <span className="inline-flex items-center gap-1.5 font-medium text-sky-700">
                <FileSpreadsheet className="h-3.5 w-3.5" />
                Nov_HMO_Batch.csv
              </span>
              <span className="font-mono text-[10px] text-sky-500">200 rows</span>
            </motion.div>
          </div>

          <h3 className="mt-4 text-base font-bold text-slate-900">Drop Messy Chaos</h3>
          <p className="mt-1 text-xs text-slate-500">
            WhatsApp voice notes, CSVs, PDFs — zero EMR switch.
          </p>
        </motion.div>

        {/* STEP 2 — Live Scanning Radar Visual */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          whileHover={{ y: -4 }}
          className="relative rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-[0_6px_24px_-10px_rgba(15,23,42,0.08)]"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 font-mono text-xs font-bold text-sky-600 ring-1 ring-sky-200/70">
              02
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-500">
              Reconcile
            </span>
          </div>

          {/* Mini Scanning Ledger Visual */}
          <div className="relative mt-4 flex h-36 flex-col justify-center gap-2 overflow-hidden rounded-2xl bg-slate-50/90 p-3.5 ring-1 ring-slate-100">
            {/* Animated Scanning Beam */}
            <motion.div
              animate={{ y: [-24, 120, -24] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-x-0 h-8 bg-gradient-to-b from-transparent via-sky-300/25 to-transparent"
            />
            <div className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 text-[10px] ring-1 ring-slate-100">
              <span className="font-mono text-slate-500">HYG/00481</span>
              <span className="font-semibold text-sky-600">Match 99%</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-rose-50/90 px-2.5 py-1.5 text-[10px] ring-1 ring-rose-200/70">
              <span className="font-semibold text-rose-600">False Missing PA</span>
              <span className="font-mono font-bold text-rose-600">-₦650k</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 text-[10px] ring-1 ring-slate-100">
              <span className="inline-flex items-center gap-1 font-medium text-sky-600">
                <Sparkles className="h-3 w-3" /> Appeal Auto-Drafted
              </span>
              <span className="text-slate-400">PA Proof ✓</span>
            </div>
          </div>

          <h3 className="mt-4 text-base font-bold text-slate-900">AI Proves Every Naira</h3>
          <p className="mt-1 text-xs text-slate-500">
            Integer-kobo math catches cuts, fakes & missing deposits.
          </p>
        </motion.div>

        {/* STEP 3 — Popping Bank Credit Alert Visual */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          whileHover={{ y: -4 }}
          className="relative rounded-3xl border border-sky-200/80 bg-gradient-to-br from-white to-sky-50/60 p-5 shadow-[0_8px_28px_-10px_rgba(56,189,248,0.22)]"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-400 font-mono text-xs font-bold text-white shadow-sm shadow-sky-200">
              03
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-600">
              Paid
            </span>
          </div>

          {/* Mini Popping Credit Alert Visual */}
          <div className="mt-4 flex h-36 flex-col justify-center rounded-2xl bg-white/95 p-3.5 shadow-inner ring-1 ring-sky-100">
            <motion.div
              animate={{ scale: [1, 1.025, 1] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              className="rounded-xl border border-sky-200/80 bg-sky-50/70 p-3"
            >
              <div className="flex items-center justify-between text-[10px] text-sky-600">
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Landmark className="h-3 w-3" /> Credit Alert
                </span>
                <CheckCircle2 className="h-3.5 w-3.5 text-sky-500" />
              </div>
              <div className="tabular-nums mt-1 text-xl font-bold text-slate-900">
                +₦3,200,000
              </div>
              <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500">
                <span>Hygeia Appeal Settled</span>
                <span className="font-semibold text-sky-600">₦0 upfront</span>
              </div>
            </motion.div>
          </div>

          <h3 className="mt-4 text-base font-bold text-slate-900">Cash Lands, Then Pay</h3>
          <p className="mt-1 text-xs text-slate-500">
            Client taps Approve; we take % only after bank credit hits.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
