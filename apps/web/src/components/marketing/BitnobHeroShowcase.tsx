'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Wifi,
} from 'lucide-react';
import { AnimatedNaira } from '@/components/MotionPrimitives';
import { BrandLogo, type BrandKey } from './BrandLogos';
import { KineticCard, MagneticButton, MaskedWordReveal } from './KineticPrimitives';

const LIVE_ALERTS: Array<{
  id: string;
  brand: BrandKey;
  title: string;
  sub: string;
  amount: string;
  tone: 'sky' | 'rose';
}> = [
  {
    id: 'hyg',
    brand: 'nhia',
    title: 'Hygeia HMO Appeal Credited',
    sub: 'PA-HYG-902145 verified · Ikeja Hospital',
    amount: '+₦650,000',
    tone: 'sky',
  },
  {
    id: 'opay',
    brand: 'opay',
    title: 'Fake OPay Alert Blocked',
    sub: 'Zero NIP settlement · Cement truck held',
    amount: '₦1.95M Saved',
    tone: 'rose',
  },
  {
    id: 'msc',
    brand: 'maersk',
    title: 'Container Deposit Refund',
    sub: 'Stamped EIR matched · Apapa Depot',
    amount: '+₦2,400,000',
    tone: 'sky',
  },
];

/**
 * Bitnob-Inspired Split African Fintech Hero:
 * Bold minimal headline on left + Floating Virtual Collection Account Card
 * layered over live Nigerian credit alert stream on right.
 */
export function BitnobHeroShowcase() {
  const [alertIdx, setAlertIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setAlertIdx((i) => (i + 1) % LIVE_ALERTS.length), 3200);
    return () => clearInterval(timer);
  }, []);

  const currentAlert = LIVE_ALERTS[alertIdx];

  return (
    <section className="mx-auto max-w-6xl px-5 pt-12 lg:px-8 lg:pt-18">
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* LEFT: Crisp Bitnob-Grade Copy + Magnetic CTAs */}
        <div className="lg:col-span-6">
          <motion.span
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1 text-xs font-semibold text-sky-600 shadow-sm ring-1 ring-sky-200/80"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Pay ₦0 Upfront · Built for Nigeria
          </motion.span>

          <MaskedWordReveal
            text="Recover trapped cash from"
            accentText="WhatsApp, PDFs & unpaid bills."
            className="mt-5 text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl"
          />

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="mt-4 max-w-md text-sm leading-relaxed text-slate-500 sm:text-base"
          >
            Autonomous AI workflows that audit HMO cuts, block fake alerts, chase overdue credit,
            and land verified naira straight in your bank.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.44 }}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <MagneticButton>
              <Link
                href="/free-audit"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-400 to-blue-400 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500"
              >
                Get Free 90-Day Audit
                <ArrowRight className="h-4 w-4" />
              </Link>
            </MagneticButton>

            <MagneticButton>
              <a
                href="#workflow-canvas"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/90 px-5 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-sky-300 hover:text-sky-600"
              >
                Try Live AI Canvas
              </a>
            </MagneticButton>
          </motion.div>

          {/* Bitnob-Style Compact Trust Badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.56 }}
            className="mt-8 flex flex-wrap items-center gap-5 text-xs text-slate-500"
          >
            <span className="inline-flex items-center gap-1.5 font-medium">
              <ShieldCheck className="h-4 w-4 text-sky-500" />
              NDPA 2023 ZDR
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="h-4 w-4 text-sky-500" />
              48-Hr Free Audit
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="inline-flex -space-x-1">
                <BrandLogo brand="mono" className="h-4 w-4 rounded-sm ring-1 ring-white" />
                <BrandLogo brand="paystack" className="h-4 w-4 rounded-sm ring-1 ring-white" />
              </span>
              Mono & Paystack Rails
            </span>
          </motion.div>
        </div>

        {/* RIGHT: Bitnob-Style Floating Virtual Collection Card + Live Naira Recovery Stream */}
        <div className="relative lg:col-span-6">
          <div className="relative mx-auto max-w-lg">
            {/* Soft Glow Behind Composition */}
            <div className="pointer-events-none absolute -inset-4 rounded-[36px] bg-gradient-to-tr from-sky-200/45 via-blue-100/35 to-transparent blur-2xl" />

            {/* Floating Virtual Collection Account Card (Bitnob Signature Card Aesthetic!) */}
            <KineticCard
              tiltMax={7}
              className="relative rounded-[28px] border border-sky-200/90 bg-gradient-to-br from-sky-400 via-sky-500 to-blue-500 p-6 text-white shadow-[0_26px_60px_-20px_rgba(14,165,233,0.48)]"
            >
              {/* Subtle Glass Sheen */}
              <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/15 blur-2xl" />

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-widest text-sky-100">
                    RecoupOS Recovery Vault
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-white/90">
                    NIBSS · Paystack Virtual Split
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold backdrop-blur-md">
                  <Wifi className="h-3 w-3 rotate-90" />
                  LIVE FEED
                </div>
              </div>

              <div className="mt-7">
                <div className="text-[11px] font-medium text-sky-100">
                  Trapped Cash Identified Across 5 Packs
                </div>
                <div className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
                  <AnimatedNaira kobo={1_488_300_000} />
                </div>
              </div>

              <div className="mt-7 flex items-end justify-between border-t border-white/20 pt-4 text-xs">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-sky-100">
                    Virtual Settlement ID
                  </div>
                  <div className="mt-0.5 font-mono text-xs font-semibold tracking-wider">
                    NG · 9904 · 2026 · 8812
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] uppercase tracking-wider text-sky-100">Upfront</div>
                  <div className="mt-0.5 font-bold">₦0.00</div>
                </div>
              </div>
            </KineticCard>

            {/* Floating Overlapping Live Nigerian Alert Pill (Bitnob Layered Card Motion!) */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="relative z-20 mx-3 -mt-6 rounded-2xl border border-slate-200/85 bg-white/95 p-4 shadow-[0_18px_40px_-14px_rgba(15,23,42,0.14)] backdrop-blur-xl sm:mx-6"
            >
              <div className="mb-2.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-sky-400" />
                  Live Autonomous Activity
                </span>
                <div className="flex gap-1">
                  {LIVE_ALERTS.map((a, idx) => (
                    <button
                      key={a.id}
                      type="button"
                      aria-label={a.title}
                      onClick={() => setAlertIdx(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        alertIdx === idx ? 'w-5 bg-sky-400' : 'w-1.5 bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentAlert.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                        currentAlert.tone === 'rose'
                          ? 'border-rose-200/80 bg-rose-50/70'
                          : 'border-sky-200/80 bg-sky-50/60'
                      }`}
                    >
                      <BrandLogo brand={currentAlert.brand} className="h-6 w-6" />
                    </span>
                    <div>
                      <div className="text-xs font-bold text-slate-900">{currentAlert.title}</div>
                      <div className="text-[11px] text-slate-400">{currentAlert.sub}</div>
                    </div>
                  </div>

                  <span
                    className={`tabular-nums shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                      currentAlert.tone === 'rose'
                        ? 'bg-rose-50 text-rose-600'
                        : 'bg-sky-50 text-sky-700'
                    }`}
                  >
                    {currentAlert.amount}
                  </span>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
