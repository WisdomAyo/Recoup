'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  GripVertical,
  Landmark,
  MessageSquare,
  ShieldAlert,
} from 'lucide-react';

/**
 * Interactive Draggable Before / After Chaos-to-Cash Visual Wipe Slider
 */
export function BeforeAfterSlider() {
  const [splitPct, setSplitPct] = useState(52);

  return (
    <div className="rounded-[28px] border border-slate-200/80 bg-white/90 p-5 shadow-[0_20px_50px_-20px_rgba(56,189,248,0.22)] backdrop-blur-xl sm:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-sky-500">
            Interactive Wipe Comparison
          </span>
          <h3 className="mt-0.5 text-lg font-bold text-slate-900">
            Drag to Wipe Away Paperwork Chaos
          </h3>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-semibold">
          <span className="rounded-full bg-rose-50 px-2.5 py-1 text-rose-600">Without RecoupOS</span>
          <span className="rounded-full bg-sky-50 px-2.5 py-1 text-sky-600">With RecoupOS</span>
        </div>
      </div>

      {/* Draggable Stage */}
      <div className="relative h-72 w-full select-none overflow-hidden rounded-2xl border border-slate-200/80 sm:h-64">
        {/* BASE LAYER (Right / AFTER — Clean Recovered Cash) */}
        <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-br from-sky-50/90 via-white to-blue-50/70 p-6">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-[11px] font-bold text-sky-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              With RecoupOS · Automated
            </span>
            <span className="tabular-nums text-lg font-bold text-sky-600">+₦3,200,000</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-sky-200/80 bg-white p-3.5 shadow-sm">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-sky-600">
                <CheckCircle2 className="h-3.5 w-3.5" /> PA Proof Matched
              </div>
              <div className="mt-1 font-mono text-xs font-bold text-slate-900">PA-HYG-902145</div>
              <div className="mt-0.5 text-[10px] text-slate-400">Auto-attached to appeal</div>
            </div>

            <div className="rounded-2xl border border-sky-200/80 bg-white p-3.5 shadow-sm">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-sky-600">
                <ShieldAlert className="h-3.5 w-3.5" /> Fake Alert Held
              </div>
              <div className="mt-1 font-mono text-xs font-bold text-slate-900">₦1.95M Blocked</div>
              <div className="mt-0.5 text-[10px] text-slate-400">Bank feed verified in 2s</div>
            </div>

            <div className="rounded-2xl border border-sky-200/80 bg-sky-500 p-3.5 text-white shadow-sm">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold text-sky-100">
                <Landmark className="h-3.5 w-3.5" /> Bank Credit Alert
              </div>
              <div className="tabular-nums mt-1 text-base font-bold">+₦3,200,000</div>
              <div className="mt-0.5 text-[10px] text-sky-100">Settled · ₦0 upfront</div>
            </div>
          </div>
        </div>

        {/* CLIPPED OVERLAY LAYER (Left / BEFORE — Manual Chaos) */}
        <div
          style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
          className="absolute inset-0 flex flex-col justify-between bg-gradient-to-br from-slate-100 via-slate-50 to-rose-50/50 p-6"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-[11px] font-bold text-rose-700">
              <AlertCircle className="h-3.5 w-3.5" />
              Without RecoupOS · Manual Chaos
            </span>
            <span className="tabular-nums text-lg font-bold text-rose-600">-₦3,200,000 Lost</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-rose-200/70 bg-white/90 p-3.5">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-rose-600">
                <MessageSquare className="h-3.5 w-3.5" /> Buried on WhatsApp
              </div>
              <div className="mt-1 text-xs font-semibold text-slate-700">Lost PA Code Slip</div>
              <div className="mt-0.5 text-[10px] text-slate-400">Claim auto-rejected</div>
            </div>

            <div className="rounded-2xl border border-rose-200/70 bg-white/90 p-3.5">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-rose-600">
                <AlertCircle className="h-3.5 w-3.5" /> Fake OPay Alert
              </div>
              <div className="mt-1 text-xs font-semibold text-slate-700">Truck Released</div>
              <div className="mt-0.5 text-[10px] text-slate-400">Zero money in bank</div>
            </div>

            <div className="rounded-2xl border border-rose-200/70 bg-rose-50 p-3.5">
              <div className="text-[10px] font-bold text-rose-600">30-Page Remittance</div>
              <div className="tabular-nums mt-1 text-base font-bold text-rose-700">Written Off</div>
              <div className="mt-0.5 text-[10px] text-rose-500">No time to fight 400 rows</div>
            </div>
          </div>
        </div>

        {/* Glowing Divider Handle */}
        <div
          style={{ left: `${splitPct}%` }}
          className="pointer-events-none absolute inset-y-0 z-20 -ml-px w-0.5 bg-gradient-to-b from-sky-300 via-sky-500 to-blue-400 shadow-[0_0_16px_rgba(56,189,248,0.85)]"
        >
          <motion.div
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 2.2, repeat: Infinity }}
            className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-sky-400 to-blue-400 text-white shadow-lg shadow-sky-300/60"
          >
            <GripVertical className="h-4 w-4" />
          </motion.div>
        </div>

        {/* Accessible Full-Area Range Input for Silky Drag on Mouse & Touch */}
        <input
          aria-label="Drag to compare before and after RecoupOS"
          type="range"
          min={8}
          max={92}
          value={splitPct}
          onChange={(e) => setSplitPct(Number(e.target.value))}
          className="absolute inset-0 z-30 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
    </div>
  );
}
