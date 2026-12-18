'use client';

import { motion } from 'framer-motion';
import { Calculator, Lock, Scale, ShieldCheck } from 'lucide-react';
import { BrandLogo, type BrandKey } from './BrandLogos';
import { KineticCard } from './KineticPrimitives';

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'NDPA 2023 Native',
    sub: 'Zero-data-retention AI (store: false) + signed DPA.',
  },
  {
    icon: Calculator,
    title: 'Integer Kobo Math',
    sub: 'Deterministic code does all arithmetic — never LLMs.',
  },
  {
    icon: Scale,
    title: 'FCCPC & NHIA Safe',
    sub: 'Hardcoded 08:00–20:00 WAT & 60-min PA SLA guardrails.',
  },
  {
    icon: Lock,
    title: 'Read-Only Bank Feed',
    sub: 'Verifies real NIP credits without touching client funds.',
  },
];

const RAILS: readonly { name: string; brand: BrandKey }[] = [
  { name: 'WhatsApp', brand: 'whatsapp' },
  { name: 'Mono', brand: 'mono' },
  { name: 'Paystack', brand: 'paystack' },
  { name: 'Moniepoint', brand: 'moniepoint' },
  { name: 'OPay', brand: 'opay' },
  { name: 'NIBSS', brand: 'nibss' },
  { name: 'Google Gemini', brand: 'gemini' },
  { name: 'Cloudflare R2', brand: 'cloudflare' },
];

export function TrustSecurityStrip() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PILLARS.map((p, idx) => {
          const Icon = p.icon;
          return (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: idx * 0.06 }}
            >
              <KineticCard className="h-full rounded-2xl border border-slate-200/75 bg-white/90 p-5 shadow-sm">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-500">
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="mt-3.5 text-sm font-bold text-slate-900">{p.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{p.sub}</p>
              </KineticCard>
            </motion.div>
          );
        })}
      </div>

      {/* Connected Nigerian Infrastructure Strip with Authentic Brand Logos */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 rounded-2xl border border-slate-200/70 bg-white/80 px-5 py-4 shadow-sm backdrop-blur-md">
        <span className="mr-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Built on Trusted Rails
        </span>
        {RAILS.map((rail) => (
          <span
            key={rail.name}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 shadow-sm"
          >
            <BrandLogo brand={rail.brand} className="h-4 w-4 shrink-0" />
            {rail.name}
          </span>
        ))}
      </div>
    </div>
  );
}
