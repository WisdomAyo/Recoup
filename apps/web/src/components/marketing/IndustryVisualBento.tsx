'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Building2,
  CreditCard,
  HeartPulse,
  ShieldAlert,
  Ship,
  ShoppingBag,
} from 'lucide-react';
import { KineticCard } from './KineticPrimitives';

/**
 * Kinetic 3D Spotlight Bento Grid across all 5 Nigerian Industries
 */
export function IndustryVisualBento() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
      {/* 1. Healthcare (Span 3) */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        className="md:col-span-3"
      >
        <KineticCard className="h-full rounded-3xl border border-slate-200/80 bg-white/90 shadow-sm transition hover:border-sky-300 hover:shadow-[0_16px_38px_-14px_rgba(56,189,248,0.28)]">
          <Link href="/industries?focus=healthcare_hmo" className="flex h-full flex-col justify-between p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-500">
                  <HeartPulse className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-sm font-bold text-slate-900">Hospitals & Labs</div>
                  <div className="text-[11px] text-slate-400">HMO Claims & PA Codes</div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-sky-500" />
            </div>

            <div className="mt-5 space-y-2 rounded-2xl bg-slate-50/80 p-3.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-slate-600">Hygeia · AXA · Reliance</span>
                <span className="font-bold text-sky-600">20–40% leaked</span>
              </div>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-200/70">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: '68%' }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                  className="bg-slate-400/50"
                />
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: '32%' }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, delay: 0.25 }}
                  className="bg-gradient-to-r from-sky-400 to-blue-400"
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>Initial HMO Pay</span>
                <span className="font-semibold text-sky-600">RecoupOS Recovers Gap</span>
              </div>
            </div>
          </Link>
        </KineticCard>
      </motion.div>

      {/* 2. Wholesale & FMCG (Span 3) */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ delay: 0.06 }}
        className="md:col-span-3"
      >
        <KineticCard className="h-full rounded-3xl border border-slate-200/80 bg-white/90 shadow-sm transition hover:border-sky-300 hover:shadow-[0_16px_38px_-14px_rgba(56,189,248,0.28)]">
          <Link href="/industries?focus=wholesale_trade" className="flex h-full flex-col justify-between p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
                  <ShoppingBag className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-sm font-bold text-slate-900">Wholesale & FMCG</div>
                  <div className="text-[11px] text-slate-400">Fake-Alert Shield & Credit</div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-sky-500" />
            </div>

            <div className="mt-5 flex items-center justify-between rounded-2xl border border-rose-100 bg-rose-50/50 p-3.5">
              <div className="flex items-center gap-2.5">
                <motion.span
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-rose-500 shadow-sm"
                >
                  <ShieldAlert className="h-4 w-4" />
                </motion.span>
                <div>
                  <div className="text-xs font-bold text-slate-800">Fake OPay Alert Caught</div>
                  <div className="text-[10px] text-slate-500">Dispatch auto-held in 2s</div>
                </div>
              </div>
              <span className="rounded-full bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-rose-600 ring-1 ring-rose-200">
                ₦1.95M
              </span>
            </div>
          </Link>
        </KineticCard>
      </motion.div>

      {/* 3. Logistics & Ports (Span 2) */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ delay: 0.1 }}
        className="md:col-span-2"
      >
        <KineticCard className="h-full rounded-3xl border border-slate-200/80 bg-white/90 shadow-sm transition hover:border-sky-300">
          <Link href="/industries?focus=logistics_ports" className="flex h-full flex-col justify-between p-5">
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-500">
                <Ship className="h-4 w-4" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-sky-500" />
            </div>
            <div className="mt-4">
              <div className="text-sm font-bold text-slate-900">Logistics & Ports</div>
              <div className="mt-1 text-xs text-slate-500">Container deposits & diesel</div>
            </div>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-sky-50/70 px-3 py-2 text-[11px]">
              <span className="font-mono text-slate-500">Apapa / Tin Can</span>
              <span className="font-bold text-sky-600">₦1.2M / box</span>
            </div>
          </Link>
        </KineticCard>
      </motion.div>

      {/* 4. Estates & Plazas (Span 2) */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ delay: 0.15 }}
        className="md:col-span-2"
      >
        <KineticCard className="h-full rounded-3xl border border-slate-200/80 bg-white/90 shadow-sm transition hover:border-sky-300">
          <Link href="/industries?focus=estates_facilities" className="flex h-full flex-col justify-between p-5">
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-500">
                <Building2 className="h-4 w-4" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-sky-500" />
            </div>
            <div className="mt-4">
              <div className="text-sm font-bold text-slate-900">Estates & Plazas</div>
              <div className="mt-1 text-xs text-slate-500">Service charge & vendors</div>
            </div>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-violet-50/70 px-3 py-2 text-[11px]">
              <span className="text-slate-500">Collection Lift</span>
              <span className="font-bold text-violet-600">55% → 92%</span>
            </div>
          </Link>
        </KineticCard>
      </motion.div>

      {/* 5. MFBs & Credit (Span 2) */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ delay: 0.2 }}
        className="md:col-span-2"
      >
        <KineticCard className="h-full rounded-3xl border border-slate-200/80 bg-white/90 shadow-sm transition hover:border-sky-300">
          <Link href="/industries?focus=credit_mfb" className="flex h-full flex-col justify-between p-5">
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-50 text-pink-500">
                <CreditCard className="h-4 w-4" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-sky-500" />
            </div>
            <div className="mt-4">
              <div className="text-sm font-bold text-slate-900">MFBs & Credit</div>
              <div className="mt-1 text-xs text-slate-500">Ethical multilingual AI</div>
            </div>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-pink-50/70 px-3 py-2 text-[11px]">
              <span className="text-slate-500">FCCPC Safe</span>
              <span className="font-bold text-pink-600">08–20 WAT</span>
            </div>
          </Link>
        </KineticCard>
      </motion.div>
    </div>
  );
}
