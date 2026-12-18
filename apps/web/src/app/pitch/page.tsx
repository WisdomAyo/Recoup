'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Calculator, Globe } from 'lucide-react';
import { PageFade } from '@/components/MotionPrimitives';
import type { IndustryPackId } from '@/lib/api-client';

const VERTICAL_PITCHES: Array<{
  id: IndustryPackId;
  shortName: string;
  subdomain: string;
  headline: string;
  wedgeOffer: string;
  defaultBillingM: number;
  defaultLeakPct: number;
  defaultFeePct: number;
}> = [
  {
    id: 'healthcare_hmo',
    shortName: 'Healthcare',
    subdomain: 'health.recoupos.ng',
    headline: 'Recover 20–40% of rejected HMO claims without replacing your EMR.',
    wedgeOffer: '₦0 upfront · 15% only on verified dead HMO cash recovered.',
    defaultBillingM: 45,
    defaultLeakPct: 24,
    defaultFeePct: 15,
  },
  {
    id: 'wholesale_trade',
    shortName: 'Wholesale',
    subdomain: 'trade.recoupos.ng',
    headline: 'Block fake WhatsApp alerts & recover overdue retailer credit automatically.',
    wedgeOffer: '₦0 upfront · 10% on overdue bad debt recovered.',
    defaultBillingM: 80,
    defaultLeakPct: 15,
    defaultFeePct: 10,
  },
  {
    id: 'logistics_ports',
    shortName: 'Logistics',
    subdomain: 'logistics.recoupos.ng',
    headline: 'Unlock millions trapped in container deposits, detention & diesel padding.',
    wedgeOffer: '₦0 upfront · 18% only when refunds land in your bank.',
    defaultBillingM: 60,
    defaultLeakPct: 18,
    defaultFeePct: 18,
  },
  {
    id: 'estates_facilities',
    shortName: 'Estates',
    subdomain: 'estates.recoupos.ng',
    headline: 'Lift estate service-charge collection to 90%+ & cut inflated vendor quotes.',
    wedgeOffer: 'Funded purely from recovered arrears & vendor savings.',
    defaultBillingM: 30,
    defaultLeakPct: 35,
    defaultFeePct: 5,
  },
  {
    id: 'credit_mfb',
    shortName: 'MFBs & Credit',
    subdomain: 'credit.recoupos.ng',
    headline: 'Recover overdue loans with 100% FCCPC & CBN compliant multilingual AI.',
    wedgeOffer: '₦0 upfront · 14% on recovered NPLs (08:00–20:00 WAT).',
    defaultBillingM: 50,
    defaultLeakPct: 22,
    defaultFeePct: 14,
  },
];

export default function PitchPage() {
  const [selectedId, setSelectedId] = useState<IndustryPackId>('healthcare_hmo');
  const active = VERTICAL_PITCHES.find((p) => p.id === selectedId) ?? VERTICAL_PITCHES[0];

  const [monthlyBillingM, setMonthlyBillingM] = useState(active.defaultBillingM);
  const [leakPct, setLeakPct] = useState(active.defaultLeakPct);
  const [feePct, setFeePct] = useState(active.defaultFeePct);
  const [clientCount, setClientCount] = useState(15);

  function selectVertical(id: IndustryPackId) {
    setSelectedId(id);
    const next = VERTICAL_PITCHES.find((p) => p.id === id);
    if (next) {
      setMonthlyBillingM(next.defaultBillingM);
      setLeakPct(next.defaultLeakPct);
      setFeePct(next.defaultFeePct);
    }
  }

  const recoveredPerClientM = monthlyBillingM * (leakPct / 100) * 0.7;
  const feePerClientM = recoveredPerClientM * (feePct / 100);
  const totalMonthlyM = feePerClientM * clientCount;
  const totalAnnualM = totalMonthlyM * 12;

  return (
    <PageFade className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-500">
            ₦0-Upfront Outcome Economics
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">ROI & Pitch</h1>
        </div>

        <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-slate-200/70 bg-white/80 p-1">
          {VERTICAL_PITCHES.map((v) => {
            const isSelected = v.id === selectedId;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => selectVertical(v.id)}
                className={`relative rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  isSelected ? 'text-sky-700' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="pitch-vertical-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    className="absolute inset-0 -z-10 rounded-xl bg-sky-50 ring-1 ring-sky-200/70"
                  />
                )}
                {v.shortName}
              </button>
            );
          })}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <motion.section
          key={active.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="flex flex-col justify-between rounded-3xl border border-slate-200/70 bg-gradient-to-br from-white via-white to-sky-50/70 p-7 shadow-[0_4px_20px_-6px_rgba(56,189,248,0.16)] lg:col-span-3"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 font-mono text-[11px] font-semibold text-sky-600 ring-1 ring-sky-200/70">
              <Globe className="h-3.5 w-3.5" />
              {active.subdomain}
            </span>
            <h2 className="mt-5 text-2xl font-bold leading-snug text-slate-900">
              {active.headline}
            </h2>
            <p className="mt-4 rounded-2xl bg-sky-50/70 px-4 py-3 text-xs font-medium text-sky-800 ring-1 ring-sky-100">
              {active.wedgeOffer}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-2.5">
            <Link
              href={`/packs/${active.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-blue-400 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500"
            >
              Open Workspace <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href={`/audit-upload?pack=${active.id}`}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 hover:border-sky-300 hover:text-sky-600"
            >
              Upload Sample CSV
            </Link>
          </div>
        </motion.section>

        <section className="rounded-3xl border border-slate-200/70 bg-white/90 p-6 shadow-[0_2px_14px_-4px_rgba(15,23,42,0.05)] lg:col-span-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
            <Calculator className="h-4 w-4 text-sky-500" />
            ARR Simulator
          </div>

          <div className="mt-5 space-y-4 text-xs">
            {[
              {
                label: 'Monthly Volume',
                val: `₦${monthlyBillingM}M`,
                min: 5,
                max: 200,
                step: 5,
                current: monthlyBillingM,
                set: setMonthlyBillingM,
              },
              {
                label: 'Leakage Rate',
                val: `${leakPct}%`,
                min: 5,
                max: 45,
                step: 1,
                current: leakPct,
                set: setLeakPct,
              },
              {
                label: 'Outcome Fee',
                val: `${feePct}%`,
                min: 3,
                max: 25,
                step: 1,
                current: feePct,
                set: setFeePct,
              },
              {
                label: 'Active Clients',
                val: `${clientCount}`,
                min: 1,
                max: 60,
                step: 1,
                current: clientCount,
                set: setClientCount,
              },
            ].map((s) => (
              <div key={s.label}>
                <div className="flex justify-between">
                  <span className="text-slate-500">{s.label}</span>
                  <span className="font-mono font-bold text-slate-800">{s.val}</span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={s.current}
                  onChange={(e) => s.set(Number(e.target.value))}
                  className="mt-1.5 w-full accent-sky-400"
                />
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-2xl bg-sky-50/70 p-4 ring-1 ring-sky-100">
            <div className="flex items-baseline justify-between text-xs text-slate-500">
              <span>Monthly Revenue</span>
              <span className="tabular-nums text-base font-bold text-sky-700">
                ₦{totalMonthlyM.toFixed(1)}M/mo
              </span>
            </div>
            <div className="mt-2 flex items-baseline justify-between border-t border-sky-200/60 pt-2">
              <span className="text-xs font-semibold text-slate-700">Annual Run Rate</span>
              <span className="tabular-nums text-xl font-bold text-slate-900">
                ₦{totalAnnualM.toFixed(1)}M/yr
              </span>
            </div>
          </div>
        </section>
      </div>
    </PageFade>
  );
}
