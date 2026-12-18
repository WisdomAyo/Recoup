'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, UserCheck, Wrench } from 'lucide-react';
import { AnimatedNaira, PageFade } from '@/components/MotionPrimitives';
import { AnimatedRecoveryPipeline } from '@/components/marketing/AnimatedRecoveryPipeline';
import { IndustryVisualBento } from '@/components/marketing/IndustryVisualBento';
import { VisualStoryTimeline } from '@/components/marketing/VisualStoryTimeline';

export default function LandingPage() {
  return (
    <PageFade className="relative overflow-hidden pb-24">
      {/* Subtle Drifting Ambient Soft-Sky Orbs */}
      <motion.div
        animate={{ x: [0, 30, 0], y: [0, -18, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -left-24 top-10 -z-10 h-80 w-80 rounded-full bg-sky-200/35 blur-3xl"
      />
      <motion.div
        animate={{ x: [0, -28, 0], y: [0, 22, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -right-24 top-32 -z-10 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl"
      />

      {/* COMPACT SLEEK HERO */}
      <section className="mx-auto max-w-5xl px-5 pt-14 text-center lg:px-8 lg:pt-20">
        <motion.span
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1 text-xs font-semibold text-sky-600 shadow-sm ring-1 ring-sky-200/80"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Pay ₦0 Upfront · Autonomous Recovery for Nigeria
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.45 }}
          className="mx-auto mt-5 max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl"
        >
          Turn messy WhatsApp & PDFs into{' '}
          <span className="bg-gradient-to-r from-sky-400 via-sky-500 to-blue-500 bg-clip-text text-transparent">
            verified cash in your bank.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16, duration: 0.4 }}
          className="mx-auto mt-4 max-w-xl text-sm text-slate-500 sm:text-base"
        >
          AI agents that catch short-paid HMOs, fake transfer alerts, overdue credit, and trapped
          deposits — automatically.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22, duration: 0.4 }}
          className="mt-7 flex flex-wrap items-center justify-center gap-3"
        >
          <Link
            href="/free-audit"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-400 to-blue-400 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-sky-200 transition hover:scale-[1.02] hover:from-sky-500 hover:to-blue-500"
          >
            Get Free 90-Day Audit
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/client"
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/90 px-5 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-sky-300 hover:text-sky-600"
          >
            Live Client Portal
          </Link>
        </motion.div>

        {/* Sleek Floating Telemetry Pill Strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.32 }}
          className="mx-auto mt-8 inline-flex flex-wrap items-center justify-center gap-6 rounded-2xl border border-slate-200/70 bg-white/75 px-6 py-3 text-xs backdrop-blur-md"
        >
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Detected Leakage</span>
            <strong className="text-sm font-bold text-slate-900">
              <AnimatedNaira kobo={1_488_300_000} />
            </strong>
          </div>
          <span className="hidden h-4 w-px bg-slate-200 sm:block" />
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Upfront Fee</span>
            <strong className="text-sm font-bold text-sky-600">₦0</strong>
          </div>
          <span className="hidden h-4 w-px bg-slate-200 sm:block" />
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Audit Speed</span>
            <strong className="text-sm font-bold text-slate-900">48 hrs</strong>
          </div>
        </motion.div>
      </section>

      {/* CENTERPIECE: INTERACTIVE PICTORIAL RECOVERY PIPELINE */}
      <section className="mx-auto mt-12 max-w-6xl px-5 lg:px-8">
        <AnimatedRecoveryPipeline />
      </section>

      {/* VISUAL 3-STEP ANIMATED STORY */}
      <section className="mx-auto mt-24 max-w-6xl px-5 lg:px-8">
        <div className="mb-10 text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-sky-500">
            How It Flows
          </span>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            From WhatsApp Chaos to Bank Credit
          </h2>
        </div>
        <VisualStoryTimeline />
      </section>

      {/* KINETIC 5-INDUSTRY BENTO GRID */}
      <section className="mx-auto mt-24 max-w-6xl px-5 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-sky-500">
              5 Sectors · 1 Core Engine
            </span>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Built for Nigerian Cashflows
            </h2>
          </div>
          <Link
            href="/industries"
            className="text-xs font-semibold text-sky-600 hover:text-sky-700"
          >
            Compare all 5 →
          </Link>
        </div>
        <IndustryVisualBento />
      </section>

      {/* CLIENT VS OPERATOR TWO-DOOR PREVIEW */}
      <section className="mx-auto mt-24 max-w-6xl px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <motion.div
            whileHover={{ y: -4 }}
            className="flex items-center justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white/90 p-7 shadow-sm"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-50 text-sky-500">
                <UserCheck className="h-5 w-5" />
              </span>
              <h3 className="mt-3.5 text-lg font-bold text-slate-900">Client Portal</h3>
              <p className="mt-1 text-xs text-slate-500">
                See found cash, tap Approve, track bank payouts.
              </p>
            </div>
            <Link
              href="/client"
              className="shrink-0 rounded-2xl bg-sky-50 px-4 py-2.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-100"
            >
              Open →
            </Link>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            className="flex items-center justify-between gap-4 rounded-3xl border border-sky-200/80 bg-gradient-to-br from-white to-sky-50/70 p-7 shadow-sm"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-400 text-white shadow-sm shadow-sky-200">
                <Wrench className="h-5 w-5" />
              </span>
              <h3 className="mt-3.5 text-lg font-bold text-slate-900">Operator Console</h3>
              <p className="mt-1 text-xs text-slate-500">
                Manage leads, batch audits, AI agents & fees.
              </p>
            </div>
            <Link
              href="/admin"
              className="shrink-0 rounded-2xl bg-gradient-to-r from-sky-400 to-blue-400 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500"
            >
              Open →
            </Link>
          </motion.div>
        </div>
      </section>
    </PageFade>
  );
}
