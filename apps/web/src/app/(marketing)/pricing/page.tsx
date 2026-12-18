'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Calculator, CheckCircle2 } from 'lucide-react';
import { PageFade } from '@/components/MotionPrimitives';

export default function PricingPage() {
  const [monthlyVolumeM, setMonthlyVolumeM] = useState(40);
  const [leakPct, setLeakPct] = useState(22);
  const [feePct, setFeePct] = useState(15);

  const recoveredMonthlyM = monthlyVolumeM * (leakPct / 100) * 0.7;
  const feeMonthlyM = recoveredMonthlyM * (feePct / 100);
  const netClientCashMonthlyM = recoveredMonthlyM - feeMonthlyM;

  return (
    <PageFade className="mx-auto max-w-5xl space-y-12 px-5 py-14 lg:px-8">
      <header className="text-center">
        <span className="text-xs font-semibold uppercase tracking-widest text-sky-500">
          Outcome-Based Pricing
        </span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          Pay ₦0 Upfront. Pay Only When Cash Lands.
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
          No expensive SaaS seat licenses. If RecoupOS doesn&apos;t put real naira back in your
          bank account, you owe nothing.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Plans */}
        <div className="space-y-4">
          <div className="rounded-3xl border border-sky-200 bg-white/95 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
                Stage 1 · Historical Recovery
              </span>
              <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-700">
                ₦0 Upfront
              </span>
            </div>
            <div className="mt-3 text-3xl font-bold text-slate-900">
              10% – 18% <span className="text-sm font-medium text-slate-400">of cash recovered</span>
            </div>
            <ul className="mt-4 space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-sky-500" />
                Free 90-day forensic leakage audit in 48 hours
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-sky-500" />
                Full evidence-backed appeals & regulator escalation
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-sky-500" />
                Zero risk — invoiced only after bank credit confirms
              </li>
            </ul>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Stage 2 · Always-On Guard
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                Monthly GaaS
              </span>
            </div>
            <div className="mt-3 text-2xl font-bold text-slate-900">
              ₦200k/mo <span className="text-sm font-medium text-slate-400">+ 2%–3% ongoing</span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Live WhatsApp PA-code agent, Fake-Alert Bank Shield, pre-submission scrubber, and
              automated monthly chasing.
            </p>
          </div>
        </div>

        {/* Client ROI Calculator */}
        <div className="rounded-3xl border border-slate-200/80 bg-white/95 p-7 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Calculator className="h-4 w-4 text-sky-500" />
            Estimate Cash Returned to Your Business
          </div>

          <div className="mt-5 space-y-4 text-xs">
            {[
              {
                label: 'Monthly Billed / Credit Volume',
                val: `₦${monthlyVolumeM}M`,
                min: 5,
                max: 200,
                step: 5,
                v: monthlyVolumeM,
                set: setMonthlyVolumeM,
              },
              {
                label: 'Estimated Leakage / Short-Pay Rate',
                val: `${leakPct}%`,
                min: 5,
                max: 45,
                step: 1,
                v: leakPct,
                set: setLeakPct,
              },
              {
                label: 'Success Fee (Only on Recovery)',
                val: `${feePct}%`,
                min: 5,
                max: 20,
                step: 1,
                v: feePct,
                set: setFeePct,
              },
            ].map((s) => (
              <div key={s.label}>
                <div className="flex justify-between">
                  <span className="text-slate-500">{s.label}</span>
                  <span className="font-mono font-bold text-slate-900">{s.val}</span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={s.v}
                  onChange={(e) => s.set(Number(e.target.value))}
                  className="mt-1.5 w-full accent-sky-400"
                />
              </div>
            ))}
          </div>

          <div className="mt-6 space-y-2 rounded-2xl bg-sky-50/70 p-4 ring-1 ring-sky-100">
            <div className="flex justify-between text-xs text-slate-600">
              <span>Net Cash Returned / Month</span>
              <span className="tabular-nums text-base font-bold text-sky-700">
                ₦{netClientCashMonthlyM.toFixed(2)}M
              </span>
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>RecoupOS Outcome Fee</span>
              <span className="tabular-nums font-semibold text-slate-700">
                ₦{feeMonthlyM.toFixed(2)}M
              </span>
            </div>
            <div className="flex justify-between border-t border-sky-200/60 pt-2 text-xs font-bold text-slate-900">
              <span>Extra Cash Kept Per Year</span>
              <span className="tabular-nums text-lg text-slate-900">
                ₦{(netClientCashMonthlyM * 12).toFixed(1)}M / yr
              </span>
            </div>
          </div>

          <Link
            href="/free-audit"
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-400 to-blue-400 px-5 py-3 text-xs font-semibold text-white shadow-sm shadow-sky-200 hover:from-sky-500 hover:to-blue-500"
          >
            Start My Free 90-Day Audit <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </PageFade>
  );
}
