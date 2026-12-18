'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  HeartPulse,
  ShieldAlert,
  ShieldCheck,
  Ship,
  ShoppingBag,
  Sparkles,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { AnimatedNaira, PageFade, StaggerCard, StaggerGrid } from '@/components/MotionPrimitives';

const INDUSTRIES = [
  {
    id: 'healthcare_hmo',
    name: 'Hospitals & Labs',
    leak: 'Rejected & short-paid HMO bills',
    stat: '20–40% leaked',
    fee: '15% on recovery',
    icon: HeartPulse,
    color: '#38bdf8',
  },
  {
    id: 'wholesale_trade',
    name: 'Wholesale & FMCG',
    leak: 'Fake alerts & overdue retailer credit',
    stat: '15% trapped',
    fee: '10% on recovery',
    icon: ShoppingBag,
    color: '#f59e0b',
  },
  {
    id: 'logistics_ports',
    name: 'Logistics & Ports',
    leak: 'Unclaimed container deposits & diesel',
    stat: '₦1.2M / box',
    fee: '18% on recovery',
    icon: Ship,
    color: '#60a5fa',
  },
  {
    id: 'estates_facilities',
    name: 'Estates & Plazas',
    leak: 'Unpaid service charge & vendor inflation',
    stat: '45% arrears',
    fee: '5% on recovery',
    icon: Building2,
    color: '#a78bfa',
  },
  {
    id: 'credit_mfb',
    name: 'MFBs & Asset Finance',
    leak: 'Overdue loans (FCCPC compliant)',
    stat: '10–30% NPL',
    fee: '14% on recovery',
    icon: CreditCard,
    color: '#f472b6',
  },
] as const;

export default function LandingPage() {
  const [activeFeedIdx, setActiveFeedIdx] = useState(0);

  const liveFindings = [
    {
      tag: 'Hospital HMO',
      title: 'Hygeia False "Missing PA" Caught',
      detail: 'Timestamped PA-HYG-902145 found in nurse WhatsApp vault',
      amountKobo: 65_000_000,
      badge: 'Recoverable',
    },
    {
      tag: 'Wholesale Shield',
      title: 'Fake OPay Alert Blocked Before Dispatch',
      detail: 'Screenshot claimed ₦1.95M — zero matching credit on bank feed',
      amountKobo: 195_000_000,
      badge: 'Saved',
    },
    {
      tag: 'Apapa Port',
      title: 'Unclaimed MSC Container Deposits',
      detail: 'Stamped empty-return EIR matched — refund dossier auto-sent',
      amountKobo: 240_000_000,
      badge: 'Recoverable',
    },
  ];

  const currentFinding = liveFindings[activeFeedIdx];

  return (
    <PageFade className="space-y-20 pb-24">
      {/* HERO */}
      <section className="mx-auto max-w-6xl px-5 pt-14 lg:px-8 lg:pt-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-600 ring-1 ring-sky-200/80">
              <Sparkles className="h-3.5 w-3.5" />
              Pay ₦0 Upfront · Built for Nigeria
            </span>

            <h1 className="mt-5 text-4xl font-bold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl">
              Recover the millions stuck in your{' '}
              <span className="bg-gradient-to-r from-sky-500 to-blue-500 bg-clip-text text-transparent">
                WhatsApp, PDFs & unpaid bills.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-500">
              Nigerian businesses lose 15%–35% of earned revenue to short-paid HMOs, fake transfer
              alerts, unpaid credit, and unclaimed deposits. Our AI agents find it, prove it, and
              chase it until cash lands in your bank.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/free-audit"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-400 to-blue-400 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500"
              >
                Get Free 90-Day Audit
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/client"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/90 px-5 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-sky-300 hover:text-sky-600"
              >
                Try Client Portal
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-500 transition hover:text-sky-600"
              >
                Open Operator Console →
              </Link>
            </div>
          </div>

          {/* Interactive Live Proof Card */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-[0_20px_50px_-18px_rgba(56,189,248,0.28)] backdrop-blur-xl"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Live Recovery Engine
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-0.5 text-[10px] font-semibold text-sky-600">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
                  Scanning
                </span>
              </div>

              <div className="mt-4 rounded-2xl bg-sky-50/70 p-4 ring-1 ring-sky-100">
                <div className="text-[11px] font-medium text-slate-500">
                  Trapped Revenue Detected Across Demo Accounts
                </div>
                <div className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                  <AnimatedNaira kobo={1_488_300_000} />
                </div>
              </div>

              {/* Clickable Mini Tabs */}
              <div className="mt-4 flex gap-1.5">
                {liveFindings.map((item, idx) => (
                  <button
                    key={item.tag}
                    type="button"
                    onClick={() => setActiveFeedIdx(idx)}
                    className={`flex-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition ${
                      activeFeedIdx === idx
                        ? 'bg-sky-500 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200/70'
                    }`}
                  >
                    {item.tag}
                  </button>
                ))}
              </div>

              <motion.div
                key={activeFeedIdx}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-sky-600 ring-1 ring-sky-200/80">
                    {currentFinding.badge}
                  </span>
                  <span className="tabular-nums text-base font-bold text-slate-900">
                    <AnimatedNaira kobo={currentFinding.amountKobo} />
                  </span>
                </div>
                <div className="mt-2.5 text-sm font-semibold text-slate-900">
                  {currentFinding.title}
                </div>
                <p className="mt-1 text-xs text-slate-500">{currentFinding.detail}</p>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3 SIMPLE STEPS */}
      <section className="mx-auto max-w-6xl px-5 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-sky-500">
            Simple Workflow
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Zero software migration. Results in 48 hours.
          </h2>
        </div>

        <StaggerGrid className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Send Your Messy Files',
              body: 'Upload CSVs/PDFs or forward WhatsApp alerts. Keep your existing EMR, Excel, or bank accounts.',
            },
            {
              step: '02',
              title: 'AI Finds Every Missing Naira',
              body: 'Deterministic kobo math catches silent deductions, fake screenshots, and unclaimed deposits.',
            },
            {
              step: '03',
              title: 'Cash Lands, Then You Pay',
              body: 'Our agents chase payers with exact proof. You pay ₦0 upfront — only a % of verified recovered cash.',
            },
          ].map((item) => (
            <StaggerCard
              key={item.step}
              className="rounded-3xl border border-slate-200/70 bg-white/90 p-6 shadow-[0_2px_14px_-4px_rgba(15,23,42,0.05)]"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-sky-50 font-mono text-xs font-bold text-sky-600 ring-1 ring-sky-200/70">
                {item.step}
              </span>
              <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">{item.body}</p>
            </StaggerCard>
          ))}
        </StaggerGrid>
      </section>

      {/* 5 NIGERIAN INDUSTRIES */}
      <section className="mx-auto max-w-6xl px-5 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-sky-500">
              5 Industries · 1 Engine
            </span>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
              Where Nigerian Businesses Leak Cash
            </h2>
          </div>
          <Link
            href="/industries"
            className="text-xs font-semibold text-sky-600 hover:text-sky-700"
          >
            Explore all 5 industries →
          </Link>
        </div>

        <StaggerGrid className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {INDUSTRIES.map((ind) => {
            const Icon = ind.icon;
            return (
              <StaggerCard key={ind.id}>
                <Link
                  href={`/industries?focus=${ind.id}`}
                  className="flex h-full flex-col justify-between rounded-2xl border border-slate-200/70 bg-white/90 p-5 shadow-sm transition hover:border-sky-300 hover:shadow-md"
                >
                  <div>
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-xl"
                      style={{ backgroundColor: `${ind.color}1c`, color: ind.color }}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="mt-3.5 text-sm font-bold text-slate-900">{ind.name}</h3>
                    <p className="mt-1 text-xs text-slate-500">{ind.leak}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px]">
                    <span className="font-semibold text-sky-600">{ind.stat}</span>
                    <span className="text-slate-400">{ind.fee}</span>
                  </div>
                </Link>
              </StaggerCard>
            );
          })}
        </StaggerGrid>
      </section>

      {/* TWO SIDES CLEARLY EXPLAINED: CLIENT vs OPERATOR */}
      <section className="mx-auto max-w-6xl px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200/80 bg-white/90 p-7 shadow-sm">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
              <UserCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">For Business Owners (Clients)</h3>
            <p className="mt-1.5 text-xs text-slate-500">
              Your staff stay on WhatsApp. You log in once a week only to see trapped cash found,
              tap Approve, and watch money land in your bank.
            </p>
            <ul className="mt-4 space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-sky-500" />
                Zero training or EMR migration required
              </li>
              <li className="flex items-center gap-2">
                <ShieldAlert className="h-3.5 w-3.5 text-sky-500" />
                Instant Fake Transfer Alert protection on WhatsApp
              </li>
            </ul>
            <Link
              href="/client"
              className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-sky-50 px-4 py-2.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-100"
            >
              Preview Client Portal <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white/90 p-7 shadow-sm">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
              <Wrench className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              For RecoupOS Operators (Your Back Office)
            </h3>
            <p className="mt-1.5 text-xs text-slate-500">
              Manage all 5 industries from one console: receive Free Audit leads, run batch
              reconciliations, supervise AI appeals, and track your 10%–18% commissions.
            </p>
            <ul className="mt-4 space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-sky-500" />
                NDPA 2023 + FCCPC guardrails built into every workflow
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-sky-500" />
                One shared engine powering 5 high-margin Nigerian sectors
              </li>
            </ul>
            <Link
              href="/admin"
              className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-400 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500"
            >
              Open Operator Console <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="mx-auto max-w-4xl px-5 lg:px-8">
        <div className="rounded-3xl border border-sky-200/70 bg-gradient-to-r from-sky-50 via-white to-blue-50/70 p-8 text-center shadow-sm sm:p-10">
          <h2 className="text-2xl font-bold text-slate-900">
            See how much cash is trapped in your last 90 days.
          </h2>
          <p className="mt-2 text-xs text-slate-500">
            Free forensic audit · ₦0 upfront · Report delivered in 48 hours.
          </p>
          <Link
            href="/free-audit"
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-400 to-blue-400 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500"
          >
            Request Free 90-Day Audit <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </PageFade>
  );
}
