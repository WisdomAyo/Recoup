'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { PageFade } from '@/components/MotionPrimitives';
import type { IndustryPackId } from '@/lib/api-client';

const VERTICALS: Array<{
  id: IndustryPackId;
  shortName: string;
  subdomain: string;
  headline: string;
  realExample: string;
  whatWeDo: string[];
  fee: string;
}> = [
  {
    id: 'healthcare_hmo',
    shortName: 'Healthcare (HMO)',
    subdomain: 'health.recoupos.ng',
    headline: 'Stop losing 20–40% of HMO bills to missing PA codes & silent tariff cuts.',
    realExample:
      'Hospital bills Hygeia ₦10M → Hygeia pays ₦6.8M claiming "missing PA". RecoupOS pulls the nurse\'s WhatsApp PA proof & recovers the ₦3.2M.',
    whatWeDo: [
      '60-min NHIA PA-code tracker on WhatsApp',
      'Line-by-line remittance vs. tariff audit',
      'Auto-generated appeal & NHIA complaint packets',
    ],
    fee: '₦0 upfront · 15% of recovered HMO cash',
  },
  {
    id: 'wholesale_trade',
    shortName: 'Wholesale & FMCG',
    subdomain: 'trade.recoupos.ng',
    headline: 'Block fake WhatsApp transfer alerts & recover overdue retailer credit.',
    realExample:
      'Retailer sends a photoshopped ₦1.95M OPay alert while the truck waits. RecoupOS checks your real bank feed in 2 seconds and holds dispatch.',
    whatWeDo: [
      'Instant Fake Transfer Alert bank verification',
      'Auto-matches cousin/wife OPay partial transfers',
      'Multilingual English/Pidgin/Yoruba/Igbo/Hausa chasing',
    ],
    fee: '₦0 upfront · 10% of overdue debt recovered',
  },
  {
    id: 'logistics_ports',
    shortName: 'Logistics & Ports',
    subdomain: 'logistics.recoupos.ng',
    headline: 'Unlock millions trapped in container deposits, detention & padded diesel.',
    realExample:
      '2x 40ft Apapa boxes returned 90 days ago with ₦2.4M unrefunded by shipping line. RecoupOS bundles BL + TDO + EIR and chases refund to payout.',
    whatWeDo: [
      'Automated Maersk/MSC/CMA deposit refund chasing',
      'Truck detention & demurrage debit note billing',
      'Route diesel litres-per-km overbilling audit',
    ],
    fee: '₦0 upfront · 18% of recovered deposits & claims',
  },
  {
    id: 'estates_facilities',
    shortName: 'Estates & Plazas',
    subdomain: 'estates.recoupos.ng',
    headline: 'Lift estate service-charge collection to 90%+ & cut vendor inflation.',
    realExample:
      'Generator vendor quotes ₦920k for a 500kVA service; RecoupOS compares against 14 Lekki estates (₦485k median) and saves ₦435k instantly.',
    whatWeDo: [
      'Automated resident virtual accounts & zero fake alerts',
      'Transparent Band-A PHCN vs. diesel billing',
      'Cross-estate vendor quote benchmark audits',
    ],
    fee: '5% of recovered arrears & vendor savings',
  },
  {
    id: 'credit_mfb',
    shortName: 'MFBs & Credit',
    subdomain: 'credit.recoupos.ng',
    headline: 'Recover overdue loans & solar leases with 100% FCCPC-compliant AI.',
    realExample:
      'Hardcoded rules block abusive wording, contact shaming, and messages outside 08:00–20:00 WAT — protecting your CBN/FCCPC license.',
    whatWeDo: [
      'Hardcoded FCCPC & CBN ethical recovery guardrails',
      'Empathetic multilingual WhatsApp restructuring offers',
      'Dedicated virtual accounts for partial repayments',
    ],
    fee: '₦0 upfront · 14% of recovered NPLs',
  },
];

function IndustriesInner() {
  const searchParams = useSearchParams();
  const focus = searchParams.get('focus') as IndustryPackId | null;
  const initial = VERTICALS.some((v) => v.id === focus) ? (focus as IndustryPackId) : 'healthcare_hmo';
  const [selectedId, setSelectedId] = useState<IndustryPackId>(initial);
  const active = VERTICALS.find((v) => v.id === selectedId) ?? VERTICALS[0];

  return (
    <PageFade className="mx-auto max-w-5xl space-y-8 px-5 py-14 lg:px-8">
      <header className="text-center">
        <span className="text-xs font-semibold uppercase tracking-widest text-sky-500">
          5 Nigerian Verticals
        </span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          One Engine. Built for Five High-Leakage Sectors.
        </h1>
      </header>

      <div className="flex flex-wrap justify-center gap-1.5 rounded-2xl border border-slate-200/70 bg-white/80 p-1.5 shadow-sm">
        {VERTICALS.map((v) => {
          const isSelected = v.id === selectedId;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => setSelectedId(v.id)}
              className={`relative rounded-xl px-4 py-2 text-xs font-semibold transition ${
                isSelected ? 'text-sky-700' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="marketing-industry-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  className="absolute inset-0 -z-10 rounded-xl bg-sky-50 ring-1 ring-sky-200/80"
                />
              )}
              {v.shortName}
            </button>
          );
        })}
      </div>

      <motion.section
        key={active.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="rounded-3xl border border-slate-200/80 bg-white/95 p-8 shadow-[0_12px_36px_-14px_rgba(56,189,248,0.2)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-sky-50 px-3 py-1 font-mono text-xs font-semibold text-sky-600 ring-1 ring-sky-200/70">
            {active.subdomain}
          </span>
          <span className="text-xs font-semibold text-slate-500">{active.fee}</span>
        </div>

        <h2 className="mt-4 text-2xl font-bold text-slate-900">{active.headline}</h2>
        <p className="mt-3 rounded-2xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
          <strong className="text-slate-800">Real Scenario:</strong> {active.realExample}
        </p>

        <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {active.whatWeDo.map((pt) => (
            <li
              key={pt}
              className="flex items-start gap-2 rounded-2xl border border-slate-100 bg-sky-50/40 p-3.5 text-xs font-medium text-slate-700"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
              <span>{pt}</span>
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href={`/free-audit?pack=${active.id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-blue-400 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-sky-200 hover:from-sky-500 hover:to-blue-500"
          >
            Request Free Audit <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href={`/client?pack=${active.id}`}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:border-sky-300 hover:text-sky-600"
          >
            Preview Client Portal
          </Link>
          <Link
            href={`/admin/packs/${active.id}`}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-500 hover:text-sky-600"
          >
            Open Operator Ledger →
          </Link>
        </div>
      </motion.section>
    </PageFade>
  );
}

export default function IndustriesPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-400">Loading...</div>}>
      <IndustriesInner />
    </Suspense>
  );
}
