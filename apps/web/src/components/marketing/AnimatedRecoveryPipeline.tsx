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
  ShieldCheck,
  Ship,
  ShoppingBag,
} from 'lucide-react';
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
  engineStages: string[];
  outputs: [
    { title: string; amount: string; tone: 'sky' | 'rose' | 'emerald' },
    { title: string; amount: string; tone: 'sky' | 'rose' | 'emerald' },
    { title: string; amount: string; tone: 'sky' | 'rose' | 'emerald' },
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
    engineStages: ['Matching fuzzy patient names…', 'Pulling nurse PA proof…', 'Auditing HMO tariff kobo…'],
    outputs: [
      { title: 'False "Missing PA" Caught', amount: '+₦650k', tone: 'rose' },
      { title: 'Tariff Haircut Rebutted', amount: '+₦1.73M', tone: 'sky' },
      { title: 'Recovered Into Bank', amount: '+₦3.20M', tone: 'emerald' },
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
    engineStages: ['Cross-checking NIP session…', 'Linking wife OPay transfer…', 'Sending Pidgin follow-up…'],
    outputs: [
      { title: 'Fake Alert Blocked', amount: '₦1.95M Saved', tone: 'rose' },
      { title: '3rd-Party Pay Linked', amount: '₦1.50M Matched', tone: 'sky' },
      { title: 'Overdue Credit Cleared', amount: '+₦3.40M', tone: 'emerald' },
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
    engineStages: ['Validating empty-return EIR…', 'Flagging 340L diesel pad…', 'Filing shipping refund…'],
    outputs: [
      { title: 'Diesel Padding Caught', amount: '₦423k Saved', tone: 'rose' },
      { title: 'Truck Detention Billed', amount: '+₦740k', tone: 'sky' },
      { title: 'Container Deposit Refund', amount: '+₦2.40M', tone: 'emerald' },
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
    engineStages: ['Verifying resident NIP…', 'Checking 14 Lekki quotes…', 'Issuing virtual account…'],
    outputs: [
      { title: 'Unverified Alert Held', amount: '₦950k Guarded', tone: 'rose' },
      { title: 'Vendor Quote Cut', amount: '₦435k Saved', tone: 'sky' },
      { title: 'Arrears Collected', amount: '92% Rate', tone: 'emerald' },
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
    engineStages: ['Checking FCCPC 08–20 WAT…', 'Drafting 2-part plan…', 'Reconciling partial pay…'],
    outputs: [
      { title: 'FCCPC Violations', amount: '0 Blocked', tone: 'rose' },
      { title: 'Restructure Activated', amount: '2x Split Plan', tone: 'sky' },
      { title: 'NPL Cash Recovered', amount: '+₦1.09M', tone: 'emerald' },
    ],
  },
];

function InputIcon({ kind }: { kind: 'whatsapp' | 'pdf' | 'bank' }) {
  if (kind === 'whatsapp') return <MessageSquare className="h-4 w-4 text-sky-500" />;
  if (kind === 'pdf') return <FileText className="h-4 w-4 text-blue-400" />;
  return <Landmark className="h-4 w-4 text-indigo-400" />;
}

export function AnimatedRecoveryPipeline() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [stageIdx, setStageIdx] = useState(0);

  const scenario = SCENARIOS[selectedIdx];

  useEffect(() => {
    const timer = setInterval(() => {
      setStageIdx((prev) => (prev + 1) % 3);
    }, 2200);
    return () => clearInterval(timer);
  }, [selectedIdx]);

  return (
    <div className="rounded-[28px] border border-slate-200/80 bg-white/85 p-5 shadow-[0_24px_60px_-24px_rgba(56,189,248,0.28)] backdrop-blur-xl sm:p-7">
      {/* Top Interactive Industry Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-sky-400" />
          <span className="text-xs font-semibold text-slate-700">Live Pictorial Flow</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SCENARIOS.map((sc, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  setSelectedIdx(idx);
                  setStageIdx(0);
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
      </div>

      {/* 3-Column Pictorial Flow with Animated SVG Data Streams */}
      <div className="relative mt-6 grid grid-cols-1 items-center gap-6 lg:grid-cols-11">
        {/* LEFT COLUMN: 3 Messy Inputs */}
        <div className="space-y-3 lg:col-span-4">
          <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            1 · Messy Inputs
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={`in-${scenario.id}`}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-2.5"
            >
              {scenario.inputs.map((item, i) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-3 shadow-sm"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-slate-100">
                    <InputIcon kind={item.icon} />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-slate-800">
                      {item.title}
                    </div>
                    <div className="font-mono text-[10px] text-slate-400">{item.tag}</div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* CENTER COLUMN: Animated SVG Connectors + Pulsing RecoupOS AI Core */}
        <div className="relative flex flex-col items-center justify-center py-4 lg:col-span-3">
          {/* Animated Desktop Flowing SVG Beams */}
          <svg
            viewBox="0 0 260 220"
            className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
            fill="none"
          >
            {/* Left -> Center curves */}
            <path d="M 0 36 C 55 36, 70 110, 130 110" stroke="#e0f2fe" strokeWidth="2.5" />
            <path d="M 0 110 L 130 110" stroke="#e0f2fe" strokeWidth="2.5" />
            <path d="M 0 184 C 55 184, 70 110, 130 110" stroke="#e0f2fe" strokeWidth="2.5" />

            {/* Center -> Right curves */}
            <path d="M 130 110 C 190 110, 205 36, 260 36" stroke="#bae6fd" strokeWidth="2.5" />
            <path d="M 130 110 L 260 110" stroke="#bae6fd" strokeWidth="2.5" />
            <path d="M 130 110 C 190 110, 205 184, 260 184" stroke="#bae6fd" strokeWidth="2.5" />

            {/* Traveling Glowing Data Pulses (Left -> Center) */}
            <motion.path
              d="M 0 36 C 55 36, 70 110, 130 110"
              stroke="#38bdf8"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="18 140"
              animate={{ strokeDashoffset: [158, 0] }}
              transition={{ duration: 1.9, repeat: Infinity, ease: 'linear' }}
            />
            <motion.path
              d="M 0 110 L 130 110"
              stroke="#60a5fa"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="16 120"
              animate={{ strokeDashoffset: [136, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'linear', delay: 0.35 }}
            />
            <motion.path
              d="M 0 184 C 55 184, 70 110, 130 110"
              stroke="#38bdf8"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="18 140"
              animate={{ strokeDashoffset: [158, 0] }}
              transition={{ duration: 2.1, repeat: Infinity, ease: 'linear', delay: 0.7 }}
            />

            {/* Traveling Glowing Recovery Pulses (Center -> Right) */}
            <motion.path
              d="M 130 110 C 190 110, 205 36, 260 36"
              stroke="#0ea5e9"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="20 140"
              animate={{ strokeDashoffset: [160, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'linear', delay: 0.2 }}
            />
            <motion.path
              d="M 130 110 L 260 110"
              stroke="#38bdf8"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="18 120"
              animate={{ strokeDashoffset: [138, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'linear', delay: 0.5 }}
            />
            <motion.path
              d="M 130 110 C 190 110, 205 184, 260 184"
              stroke="#0ea5e9"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="20 140"
              animate={{ strokeDashoffset: [160, 0] }}
              transition={{ duration: 2.0, repeat: Infinity, ease: 'linear', delay: 0.9 }}
            />
          </svg>

          {/* Pulsing Core Engine Node */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="relative flex h-24 w-24 items-center justify-center">
              {/* Outer breathing ring */}
              <motion.span
                animate={{ scale: [1, 1.24, 1], opacity: [0.45, 0.08, 0.45] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-0 rounded-full bg-sky-200/70"
              />
              {/* Spinning dashed orbital ring */}
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-1 rounded-full border border-dashed border-sky-300"
              />
              {/* Core frosted badge */}
              <div className="relative flex h-16 w-16 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-400 text-white shadow-lg shadow-sky-200">
                <Cpu className="h-6 w-6" />
                <span className="mt-0.5 text-[8px] font-bold uppercase tracking-wider">AI Core</span>
              </div>
            </div>

            <div className="mt-3 h-6 text-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${scenario.id}-${stageIdx}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-1 text-[10px] font-semibold text-sky-700 ring-1 ring-sky-200/70"
                >
                  {scenario.engineStages[stageIdx]}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: 3 Verified Bank & Recovery Outcomes */}
        <div className="space-y-3 lg:col-span-4">
          <div className="text-[10px] font-semibold uppercase tracking-widest text-sky-500">
            3 · Verified Cash & Protection
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={`out-${scenario.id}`}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              transition={{ duration: 0.25 }}
              className="space-y-2.5"
            >
              {scenario.outputs.map((out, i) => {
                const badgeCls =
                  out.tone === 'rose'
                    ? 'bg-rose-50 text-rose-600 ring-rose-200/70'
                    : out.tone === 'emerald'
                      ? 'bg-sky-50 text-sky-700 ring-sky-200'
                      : 'bg-blue-50 text-blue-600 ring-blue-200/70';

                return (
                  <motion.div
                    key={out.title}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07 }}
                    whileHover={{ x: 3 }}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-3 shadow-sm"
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
