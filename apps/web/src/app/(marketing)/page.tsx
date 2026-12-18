'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, UserCheck, Wrench } from 'lucide-react';
import { AnimatedNaira } from '@/components/MotionPrimitives';
import { AnimatedRecoveryPipeline } from '@/components/marketing/AnimatedRecoveryPipeline';
import { BeforeAfterSlider } from '@/components/marketing/BeforeAfterSlider';
import { IndustryVisualBento } from '@/components/marketing/IndustryVisualBento';
import { InteractiveFaqSection } from '@/components/marketing/InteractiveFaqSection';
import {
  KineticCard,
  LiveProofMarquee,
  MagneticButton,
  MaskedWordReveal,
} from '@/components/marketing/KineticPrimitives';
import { NigerianCustomerStories } from '@/components/marketing/NigerianCustomerStories';
import { TrustSecurityStrip } from '@/components/marketing/TrustSecurityStrip';
import { VisualStoryTimeline } from '@/components/marketing/VisualStoryTimeline';
import { WhatsAppLiveMockupSection } from '@/components/marketing/WhatsAppLiveMockupSection';

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden pb-24">
      {/* Drifting Soft-Sky Ambient Aurora Mesh */}
      <motion.div
        animate={{ x: [0, 36, 0], y: [0, -22, 0], scale: [1, 1.08, 1] }}
        transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -left-24 top-8 -z-10 h-96 w-96 rounded-full bg-sky-200/40 blur-3xl"
      />
      <motion.div
        animate={{ x: [0, -32, 0], y: [0, 26, 0], scale: [1, 1.06, 1] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -right-24 top-28 -z-10 h-[26rem] w-[26rem] rounded-full bg-blue-200/35 blur-3xl"
      />

      {/* 1. HERO WITH WORD-BY-WORD MASK REVEAL & MAGNETIC CTAS */}
      <section className="mx-auto max-w-5xl px-5 pt-14 text-center lg:px-8 lg:pt-20">
        <motion.span
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1 text-xs font-semibold text-sky-600 shadow-sm ring-1 ring-sky-200/80"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Pay ₦0 Upfront · Autonomous Recovery for Nigeria
        </motion.span>

        <MaskedWordReveal
          text="Turn messy WhatsApp & PDFs into"
          accentText="verified cash in your bank."
          className="mx-auto mt-5 max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl"
        />

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.38, duration: 0.4 }}
          className="mx-auto mt-4 max-w-lg text-sm text-slate-500 sm:text-base"
        >
          AI agents that catch short-paid HMOs, fake transfer alerts, overdue credit & trapped
          deposits — automatically.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.46, duration: 0.4 }}
          className="mt-7 flex flex-wrap items-center justify-center gap-3"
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
            <Link
              href="/client"
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/90 px-5 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-sky-300 hover:text-sky-600"
            >
              Live Client Portal
            </Link>
          </MagneticButton>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.56 }}
          className="mx-auto mt-8 inline-flex flex-wrap items-center justify-center gap-6 rounded-2xl border border-slate-200/70 bg-white/80 px-6 py-3 text-xs shadow-sm backdrop-blur-md"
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

      {/* 2. SILKY INFINITE MARQUEE RIBBON */}
      <section className="mx-auto mt-10 max-w-6xl px-5 lg:px-8">
        <LiveProofMarquee />
      </section>

      {/* 3. CLICKABLE INTERACTIVE PICTORIAL RECOVERY PIPELINE */}
      <section className="mx-auto mt-8 max-w-6xl px-5 lg:px-8">
        <AnimatedRecoveryPipeline />
      </section>

      {/* 4. INTERACTIVE DRAGGABLE BEFORE / AFTER WIPE SLIDER */}
      <section className="mx-auto mt-24 max-w-5xl px-5 lg:px-8">
        <BeforeAfterSlider />
      </section>

      {/* 5. INTERACTIVE WHATSAPP LIVE PHONE MOCKUP */}
      <section className="mx-auto mt-28 max-w-6xl px-5 lg:px-8">
        <WhatsAppLiveMockupSection />
      </section>

      {/* 6. 3D SPOTLIGHT PICTORIAL 3-STEP STORY */}
      <section className="mx-auto mt-28 max-w-6xl px-5 lg:px-8">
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

      {/* 7. 3D SPOTLIGHT KINETIC 5-INDUSTRY BENTO */}
      <section className="mx-auto mt-28 max-w-6xl px-5 lg:px-8">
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

      {/* 8. BANK-GRADE SECURITY, NDPA & NIGERIAN RAILS */}
      <section className="mx-auto mt-28 max-w-6xl px-5 lg:px-8">
        <div className="mb-10 text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-sky-500">
            Trust & Compliance
          </span>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Engineered for Nigerian Financial Integrity
          </h2>
        </div>
        <TrustSecurityStrip />
      </section>

      {/* 9. REAL NIGERIAN PROOF STORIES */}
      <section className="mx-auto mt-28 max-w-6xl px-5 lg:px-8">
        <div className="mb-10 text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-sky-500">
            Real Outcomes
          </span>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Recovered Across Lagos, Abuja & Apapa
          </h2>
        </div>
        <NigerianCustomerStories />
      </section>

      {/* 10. CLIENT VS OPERATOR 3D KINETIC DOORS */}
      <section className="mx-auto mt-28 max-w-6xl px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <KineticCard className="rounded-3xl border border-slate-200/80 bg-white/90 shadow-sm">
            <div className="flex items-center justify-between gap-4 p-7">
              <div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-50 text-sky-500">
                  <UserCheck className="h-5 w-5" />
                </span>
                <h3 className="mt-3.5 text-lg font-bold text-slate-900">Client Portal</h3>
                <p className="mt-1 text-xs text-slate-500">
                  See found cash, tap Approve, track bank payouts.
                </p>
              </div>
              <MagneticButton>
                <Link
                  href="/client"
                  className="inline-block shrink-0 rounded-2xl bg-sky-50 px-4 py-2.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-100"
                >
                  Open →
                </Link>
              </MagneticButton>
            </div>
          </KineticCard>

          <KineticCard className="rounded-3xl border border-sky-200/80 bg-gradient-to-br from-white to-sky-50/70 shadow-sm">
            <div className="flex items-center justify-between gap-4 p-7">
              <div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-400 text-white shadow-sm shadow-sky-200">
                  <Wrench className="h-5 w-5" />
                </span>
                <h3 className="mt-3.5 text-lg font-bold text-slate-900">Operator Console</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Manage leads, batch audits, AI agents & fees.
                </p>
              </div>
              <MagneticButton>
                <Link
                  href="/admin"
                  className="inline-block shrink-0 rounded-2xl bg-gradient-to-r from-sky-400 to-blue-400 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500"
                >
                  Open →
                </Link>
              </MagneticButton>
            </div>
          </KineticCard>
        </div>
      </section>

      {/* 11. SPRING-ANIMATED QUICK FAQ */}
      <section className="mx-auto mt-28 max-w-6xl px-5 lg:px-8">
        <div className="mb-8 text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-sky-500">FAQ</span>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Common Questions
          </h2>
        </div>
        <InteractiveFaqSection />
      </section>

      {/* 12. SOFT SKY AURORA FINAL CTA BANNER */}
      <section className="mx-auto mt-24 max-w-5xl px-5 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          className="relative overflow-hidden rounded-[32px] border border-sky-200/80 bg-gradient-to-br from-sky-50 via-white to-blue-50/90 p-10 text-center shadow-[0_24px_60px_-24px_rgba(56,189,248,0.3)] sm:p-14"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-sky-600 shadow-sm ring-1 ring-sky-200/70">
            <Sparkles className="h-3.5 w-3.5" />
            48-Hour Forensic Audit
          </span>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Stop leaving millions trapped in unpaid bills.
          </h2>
          <p className="mx-auto mt-2.5 max-w-md text-xs text-slate-500 sm:text-sm">
            Send your last 90 days of statements. Pay ₦0 upfront — only a % when cash hits your
            bank.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <MagneticButton>
              <Link
                href="/free-audit"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-400 to-blue-400 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500"
              >
                Request Free 90-Day Audit
                <ArrowRight className="h-4 w-4" />
              </Link>
            </MagneticButton>
            <MagneticButton>
              <Link
                href="/client"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 shadow-sm hover:border-sky-300 hover:text-sky-600"
              >
                Explore Client Portal
              </Link>
            </MagneticButton>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
