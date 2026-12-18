'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Cpu,
  CreditCard,
  FileText,
  HeartPulse,
  Landmark,
  MessageSquare,
  Play,
  ShieldCheck,
  Ship,
  ShoppingBag,
} from 'lucide-react';
import { AnimatedNaira } from '@/components/MotionPrimitives';
import type { IndustryPackId } from '@/lib/api-client';

interface PipelineScenario {
  id: IndustryPackId;
  label: string;
  color: string;
  icon: React.ReactNode;
  inputs: [
    { title: string; tag: string; icon: 'whatsapp' | 'pdf' | 'bank' },
    { title: string; tag: string; icon: 'whatsapp' | 'pdf' | 'bank' },
    { title: string; tag: string; icon: 'whatsapp' | 'pdf' | 'bank' },
  ];
  engineStages: [string, string, string];
  outputs: [
    { title: string; amount: string; kobo: number; tone: 'sky' | 'rose' | 'emerald' },
    { title: string; amount: string; kobo: number; tone: 'sky' | 'rose' | 'emerald' },
    { title: string; amount: string; kobo: number; tone: 'sky' | 'rose' | 'emerald' },
  ];
}

const SCENARIOS: readonly PipelineScenario[] = [
  {
    id: 'healthcare_hmo',
    label: 'Hospital HMO',
    color: '#38bdf8',
    icon: <HeartPulse className="h-3.5 w-3.5" />,
    inputs: [
      { title: 'Ward WhatsApp PA Chat', tag: 'PA-HYG-902145', icon: 'whatsapp' },
      { title: '30-Page Remittance PDF', tag: '200 patient rows', icon: 'pdf' },
      { title: 'Hospital Bank Feed', tag: '₦6.8M of ₦10M paid', icon: 'bank' },
    ],
    engineStages: ['Pulling nurse PA proof…', 'Auditing HMO tariff kobo…', 'Confirming bank credit…'],
    outputs: [
      { title: 'False "Missing PA" Caught', amount: '+₦650k', kobo: 65_000_000, tone: 'rose' },
      { title: 'Tariff Haircut Rebutted', amount: '+₦1.73M', kobo: 173_000_000, tone: 'sky' },
      { title: 'Recovered Into Bank', amount: '+₦3.20M', kobo: 320_000_000, tone: 'emerald' },
    ],
  },
  {
    id: 'wholesale_trade',
    label: 'Wholesale & FMCG',
    color: '#f59e0b',
    icon: <ShoppingBag className="h-3.5 w-3.5" />,
    inputs: [
      { title: 'Buyer OPay Screenshot', tag: 'Ref FAKE-99210', icon: 'whatsapp' },
      { title: '14-Day Credit Ledger', tag: '300 bags cement', icon: 'pdf' },
      { title: 'Live NIP Bank Credits', tag: 'Mono / Paystack', icon: 'bank' },
    ],
    engineStages: ['Cross-checking NIP session…', 'Linking wife OPay transfer…', 'Clearing overdue invoice…'],
    outputs: [
      { title: 'Fake Alert Blocked', amount: '₦1.95M Saved', kobo: 195_000_000, tone: 'rose' },
      { title: '3rd-Party Pay Linked', amount: '₦1.50M Matched', kobo: 150_000_000, tone: 'sky' },
      { title: 'Overdue Credit Cleared', amount: '+₦3.40M', kobo: 340_000_000, tone: 'emerald' },
    ],
  },
  {
    id: 'logistics_ports',
    label: 'Logistics & Ports',
    color: '#60a5fa',
    icon: <Ship className="h-3.5 w-3.5" />,
    inputs: [
      { title: 'Driver Fuel & Gate Photo', tag: 'Agbara 4-day wait', icon: 'whatsapp' },
      { title: 'BL + TDO + Stamped EIR', tag: '2x 40ft MSC boxes', icon: 'pdf' },
      { title: 'Route Diesel Benchmark', tag: '980L Lagos–Kano', icon: 'bank' },
    ],
    engineStages: ['Flagging 340L diesel pad…', 'Validating empty-return EIR…', 'Filing shipping refund…'],
    outputs: [
      { title: 'Diesel Padding Caught', amount: '₦423k Saved', kobo: 42_300_000, tone: 'rose' },
      { title: 'Truck Detention Billed', amount: '+₦740k', kobo: 74_000_000, tone: 'sky' },
      { title: 'Container Deposit Refund', amount: '+₦2.40M', kobo: 240_000_000, tone: 'emerald' },
    ],
  },
  {
    id: 'estates_facilities',
    label: 'Estates & Plazas',
    color: '#a78bfa',
    icon: <Building2 className="h-3.5 w-3.5" />,
    inputs: [
      { title: 'Resident Transfer Alert', tag: 'Flat C4B Levy', icon: 'whatsapp' },
      { title: '500kVA Generator Quote', tag: '₦920k billed', icon: 'pdf' },
      { title: 'Estate Collection Feed', tag: 'Band-A Power Split', icon: 'bank' },
    ],
    engineStages: ['Verifying resident NIP…', 'Checking 14 Lekki quotes…', 'Collecting arrears…'],
    outputs: [
      { title: 'Unverified Alert Held', amount: '₦950k Guarded', kobo: 95_000_000, tone: 'rose' },
      { title: 'Vendor Quote Cut', amount: '₦435k Saved', kobo: 43_500_000, tone: 'sky' },
      { title: 'Arrears Collected', amount: '+₦1.38M', kobo: 138_500_000, tone: 'emerald' },
    ],
  },
  {
    id: 'credit_mfb',
    label: 'MFBs & Credit',
    color: '#f472b6',
    icon: <CreditCard className="h-3.5 w-3.5" />,
    inputs: [
      { title: 'Borrower Pidgin Voice', tag: 'LN-FCT-99201', icon: 'whatsapp' },
      { title: 'Overdue Loan Schedule', tag: '54 Days Past Due', icon: 'pdf' },
      { title: 'Virtual Account Credits', tag: 'Paystack / NIBSS', icon: 'bank' },
    ],
    engineStages: ['Checking FCCPC 08–20 WAT…', 'Activating 2-part plan…', 'Reconciling partial pay…'],
    outputs: [
      { title: 'FCCPC Violations', amount: '0 Blocked', kobo: 0, tone: 'rose' },
      { title: 'Restructure Activated', amount: '+₦420k', kobo: 42_000_000, tone: 'sky' },
      { title: 'NPL Cash Recovered', amount: '+₦1.09M', kobo: 109_000_000, tone: 'emerald' },
    ],
  },
];

function InputIcon({ kind }: { kind: 'whatsapp' | 'pdf' | 'bank' }) {
  if (kind === 'whatsapp') return <MessageSquare className="h-4 w-4 text-sky-500" />;
  if (kind === 'pdf') return <FileText className="h-4 w-4 text-blue-400" />;
  return <Landmark className="h-4 w-4 text-indigo-400" />;
}

const LEFT_PATHS = [
  'M 0 36 C 55 36, 70 110, 130 110',
  'M 0 110 L 130 110',
  'M 0 184 C 55 184, 70 110, 130 110',
];

const RIGHT_PATHS = [
  'M 130 110 C 190 110, 205 36, 260 36',
  'M 130 110 L 260 110',
  'M 130 110 C 190 110, 205 184, 260 184',
];

export function AnimatedRecoveryPipeline() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [activeLane, setActiveLane] = useState(0);
  const [pulseCount, setPulseCount] = useState(1);

  const scenario = SCENARIOS[selectedIdx];
  const cumulativeKobo = scenario.outputs
    .slice(0, activeLane + 1)
    .reduce((acc, item) => acc + item.kobo, 0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveLane((prev) => (prev + 1) % 3);
      setPulseCount((c) => c + 1);
    }, 2600);
    return () => clearInterval(timer);
  }, [selectedIdx]);

  function triggerLane(laneIndex: number) {
    setActiveLane(laneIndex);
    setPulseCount((c) => c + 1);
  }

  return (
    <div className="rounded-[30px] border border-slate-200/80 bg-white/85 p-5 shadow-[0_28px_70px_-28px_rgba(56,189,248,0.34)] backdrop-blur-xl sm:p-7">
      {/* Top Bar: Industry Switcher + Live Simulated Value */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
        <div className="flex flex-wrap gap-1.5">
          {SCENARIOS.map((sc, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  setSelectedIdx(idx);
                  setActiveLane(0);
                  setPulseCount((c) => c + 1);
                }}
                className={`relative inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition ${
                  active ? 'text-sky-700' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="pipeline-industry-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-xl bg-sky-50 ring-1 ring-sky-200/80"
                  />
                )}
                <span style={{ color: sc.color }}>{sc.icon}</span>
                {sc.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-sky-50/80 px-3 py-1.5 text-[11px] ring-1 ring-sky-200/60">
            <span className="text-slate-500">Live Value: </span>
            <AnimatedNaira kobo={cumulativeKobo} className="font-bold text-sky-700" />
          </div>
          <button
            type="button"
            onClick={() => triggerLane((activeLane + 1) % 3)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-400 px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500 active:scale-95"
          >
            <Play className="h-3 w-3 fill-current" />
            Fire Pulse
          </button>
        </div>
      </div>

      {/* 3-Column Interactive Pictorial Pipeline */}
      <div className="relative mt-6 grid grid-cols-1 items-center gap-6 lg:grid-cols-11">
        {/* LEFT: Clickable Messy Input Cards */}
        <div className="space-y-2.5 lg:col-span-4">
          <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            <span>1 · Click Any Input</span>
            <span className="text-sky-500">Interactive</span>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={`in-${scenario.id}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-2.5"
            >
              {scenario.inputs.map((item, i) => {
                const isLaneActive = activeLane === i;
                return (
                  <motion.button
                    key={item.title}
                    type="button"
                    onClick={() => triggerLane(i)}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left transition ${
                      isLaneActive
                        ? 'border-sky-300 bg-sky-50/70 shadow-[0_8px_22px_-10px_rgba(56,189,248,0.38)] ring-2 ring-sky-100'
                        : 'border-slate-200/80 bg-slate-50/70 hover:border-sky-200 hover:bg-white'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-slate-100">
                        <InputIcon kind={item.icon} />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-slate-800">
                          {item.title}
                        </div>
                        <div className="font-mono text-[10px] text-slate-400">{item.tag}</div>
                      </div>
                    </div>
                    {isLaneActive && (
                      <span className="h-2 w-2 shrink-0 animate-ping rounded-full bg-sky-400" />
                    )}
                  </motion.button>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* CENTER: SVG Energy Wires + Shockwave AI Core */}
        <div className="relative flex flex-col items-center justify-center py-4 lg:col-span-3">
          <svg
            viewBox="0 0 260 220"
            className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
            fill="none"
          >
            {LEFT_PATHS.map((d, i) => (
              <path
                key={`base-l-${i}`}
                d={d}
                stroke={activeLane === i ? '#7dd3fc' : '#e2e8f0'}
                strokeWidth={activeLane === i ? '3' : '2'}
              />
            ))}
            {RIGHT_PATHS.map((d, i) => (
              <path
                key={`base-r-${i}`}
                d={d}
                stroke={activeLane === i ? '#7dd3fc' : '#e2e8f0'}
                strokeWidth={activeLane === i ? '3' : '2'}
              />
            ))}

            {/* High-Energy Active Lane Burst (Left -> Core -> Right) */}
            <motion.path
              key={`burst-l-${pulseCount}`}
              d={LEFT_PATHS[activeLane]}
              stroke="#0ea5e9"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="28 160"
              initial={{ strokeDashoffset: 188 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 0.9, ease: 'easeInOut' }}
            />
            <motion.path
              key={`burst-r-${pulseCount}`}
              d={RIGHT_PATHS[activeLane]}
              stroke="#38bdf8"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="28 160"
              initial={{ strokeDashoffset: 188 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 0.9, delay: 0.35, ease: 'easeInOut' }}
            />
          </svg>

          <div className="relative z-10 flex flex-col items-center">
            <div className="relative flex h-24 w-24 items-center justify-center">
              {/* Shockwave Ripple on Every Pulse */}
              <motion.span
                key={`shock-${pulseCount}`}
                initial={{ scale: 0.75, opacity: 0.75 }}
                animate={{ scale: 1.55, opacity: 0 }}
                transition={{ duration: 1.1, ease: 'easeOut' }}
                className="absolute inset-0 rounded-full border-2 border-sky-300"
              />
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 11, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-1 rounded-full border border-dashed border-sky-300"
              />
              <motion.div
                key={`core-${pulseCount}`}
                animate={{ scale: [1, 1.09, 1] }}
                transition={{ duration: 0.45 }}
                className="relative flex h-16 w-16 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-400 text-white shadow-lg shadow-sky-200"
              >
                <Cpu className="h-6 w-6" />
                <span className="mt-0.5 text-[8px] font-bold uppercase tracking-wider">AI Core</span>
              </motion.div>
            </div>

            <div className="mt-3 h-6 text-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${scenario.id}-${activeLane}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-1 text-[10px] font-semibold text-sky-700 ring-1 ring-sky-200/70"
                >
                  {scenario.engineStages[activeLane]}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* RIGHT: Synchronized Verified Recovery Cards */}
        <div className="space-y-2.5 lg:col-span-4">
          <div className="text-[10px] font-semibold uppercase tracking-widest text-sky-500">
            3 · Instant Bank Outcome
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={`out-${scenario.id}`}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              transition={{ duration: 0.22 }}
              className="space-y-2.5"
            >
              {scenario.outputs.map((out, i) => {
                const isLaneActive = activeLane === i;
                const badgeCls =
                  out.tone === 'rose'
                    ? 'bg-rose-50 text-rose-600 ring-rose-200/70'
                    : out.tone === 'emerald'
                      ? 'bg-sky-50 text-sky-700 ring-sky-200'
                      : 'bg-blue-50 text-blue-600 ring-blue-200/70';

                return (
                  <motion.div
                    key={out.title}
                    animate={
                      isLaneActive
                        ? { scale: 1.025, x: 3 }
                        : { scale: 1, x: 0 }
                    }
                    transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                    className={`flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-3 transition ${
                      isLaneActive
                        ? 'border-sky-300 bg-white shadow-[0_10px_26px_-10px_rgba(56,189,248,0.4)] ring-2 ring-sky-100'
                        : 'border-slate-200/80 bg-white/80 opacity-75'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {out.tone === 'rose' ? (
                        <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500" />
                      ) : out.tone === 'emerald' ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-500" />
                      ) : (
                        <ShieldCheck className="h-4 w-4 shrink-0 text-blue-400" />
                      )}
                      <span className="text-xs font-semibold text-slate-800">{out.title}</span>
                    </div>
                    <span
                      className={`tabular-nums shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${badgeCls}`}
                    >
                      {out.amount}
                    </span>
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
