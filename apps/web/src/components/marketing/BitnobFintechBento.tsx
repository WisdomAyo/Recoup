'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Lock, Unlock } from 'lucide-react';
import { BrandLogo } from './BrandLogos';
import { KineticCard } from './KineticPrimitives';

const PRESET_RATES = [
  { label: 'Hospital HMO', feePct: 15 },
  { label: 'Wholesale Credit', feePct: 10 },
  { label: 'Apapa Deposits', feePct: 18 },
  { label: 'Estates', feePct: 5 },
] as const;

/**
 * Bitnob-Inspired Interactive Fintech Widgets:
 * 1) Instant Recovery Split Calculator (like Bitnob's Send/Convert card!)
 * 2) One-Tap Fake-Alert Dispatch Freeze Control (like Bitnob's Virtual Card Freeze control!)
 */
export function BitnobFintechBento() {
  const [recoveredM, setRecoveredM] = useState(5);
  const [selectedRateIdx, setSelectedRateIdx] = useState(0);
  const [autoFreezeEnabled, setAutoFreezeEnabled] = useState(true);

  const activeRate = PRESET_RATES[selectedRateIdx];
  const feeM = recoveredM * (activeRate.feePct / 100);
  const clientKeepsM = recoveredM - feeM;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* LEFT (7 cols): Bitnob-Style Instant Naira Recovery Split Widget */}
      <KineticCard className="rounded-[28px] border border-slate-200/80 bg-white/95 p-6 shadow-sm lg:col-span-7 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-sky-500">
              Outcome Split Settlement
            </span>
            <h3 className="mt-0.5 text-lg font-bold text-slate-900">
              Pay ₦0 Upfront. Split Only Verified Payouts.
            </h3>
          </div>
          <span className="rounded-full bg-sky-50 px-3 py-1 text-[11px] font-bold text-sky-700">
            {activeRate.feePct}% Success Fee
          </span>
        </div>

        {/* Industry Fee Pills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {PRESET_RATES.map((preset, idx) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setSelectedRateIdx(idx)}
              className={`rounded-xl px-3 py-1.5 text-[11px] font-semibold transition ${
                selectedRateIdx === idx
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-sky-50 hover:text-sky-700'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Interactive Slider + Dual Currency Output Boxes (Bitnob Converter Pattern!) */}
        <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-slate-500">Recovered Trapped Cash</span>
            <span className="tabular-nums text-2xl font-bold text-slate-900">
              ₦{recoveredM.toFixed(1)}M
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={50}
            step={0.5}
            value={recoveredM}
            onChange={(e) => setRecoveredM(Number(e.target.value))}
            className="mt-3 w-full accent-sky-400"
          />
        </div>

        <div className="mt-4 grid grid-cols-1 items-center gap-3 sm:grid-cols-11">
          <div className="rounded-2xl border border-sky-200/80 bg-sky-50/70 p-4 sm:col-span-5">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase text-sky-600">
              <BrandLogo brand="paystack" className="h-3.5 w-3.5" /> You Keep
            </div>
            <div className="tabular-nums mt-1 text-2xl font-bold text-slate-900">
              ₦{clientKeepsM.toFixed(2)}M
            </div>
            <div className="text-[10px] text-slate-500">Wired straight to your bank</div>
          </div>

          <div className="hidden justify-center sm:col-span-1 sm:flex">
            <ArrowRight className="h-4 w-4 text-sky-400" />
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:col-span-5">
            <div className="text-[10px] font-semibold uppercase text-slate-400">
              RecoupOS Fee ({activeRate.feePct}%)
            </div>
            <div className="tabular-nums mt-1 text-2xl font-bold text-sky-600">
              ₦{feeM.toFixed(2)}M
            </div>
            <div className="text-[10px] text-slate-400">₦0 if nothing recovers</div>
          </div>
        </div>
      </KineticCard>

      {/* RIGHT (5 cols): Bitnob-Style One-Tap Guardrail Freeze Card */}
      <KineticCard className="flex flex-col justify-between rounded-[28px] border border-slate-200/80 bg-gradient-to-br from-white via-white to-sky-50/60 p-6 shadow-sm lg:col-span-5 sm:p-7">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-sky-500">
              Instant Fraud Control
            </span>
            <button
              type="button"
              onClick={() => setAutoFreezeEnabled((v) => !v)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                autoFreezeEnabled ? 'bg-sky-400' : 'bg-slate-200'
              }`}
              aria-label="Toggle Fake-Alert Auto-Freeze"
            >
              <motion.span
                layout
                transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm ${
                  autoFreezeEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <h3 className="mt-2 text-lg font-bold text-slate-900">Fake-Alert Auto-Freeze</h3>
          <p className="mt-1 text-xs text-slate-500">
            One tap automatically blocks warehouse dispatch or utility vending when a WhatsApp
            screenshot fails live bank verification.
          </p>
        </div>

        {/* Visual Status Switch Card */}
        <motion.div
          animate={{
            borderColor: autoFreezeEnabled ? 'rgba(56, 189, 248, 0.45)' : 'rgba(244, 63, 94, 0.35)',
          }}
          className="mt-6 rounded-2xl border bg-white p-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                  autoFreezeEnabled ? 'bg-sky-50 text-sky-500' : 'bg-rose-50 text-rose-500'
                }`}
              >
                {autoFreezeEnabled ? (
                  <Lock className="h-4 w-4" />
                ) : (
                  <Unlock className="h-4 w-4" />
                )}
              </span>
              <div>
                <div className="text-xs font-bold text-slate-900">
                  {autoFreezeEnabled ? 'Dispatch Shield Armed' : 'Manual Release Mode'}
                </div>
                <div className="text-[11px] text-slate-400">
                  {autoFreezeEnabled
                    ? 'OPay ref FAKE-99210 held (₦1.95M safe)'
                    : 'Warning: unverified alerts bypass hold'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <BrandLogo brand="opay" className="h-6 w-6" />
            </div>
          </div>
        </motion.div>
      </KineticCard>
    </div>
  );
}
