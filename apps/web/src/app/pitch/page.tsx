'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Calculator, CheckCircle2, Globe } from 'lucide-react';
import type { IndustryPackId } from '@/lib/api-client';

const VERTICAL_PITCHES: Array<{
  id: IndustryPackId;
  subdomain: string;
  headline: string;
  painQuote: string;
  wedgeOffer: string;
  defaultBillingM: number;
  defaultLeakPct: number;
  defaultFeePct: number;
  color: string;
}> = [
  {
    id: 'healthcare_hmo',
    subdomain: 'health.recoupos.ng',
    headline: 'Recover 20–40% of Silently Cut & Rejected HMO Claims — Without Touching Your EMR',
    painQuote:
      '"We billed HMOs ₦35M last month, they paid ₦24M with a 40-page PDF of deductions, and my billing desk has zero time to fight 400 patient lines."',
    wedgeOffer:
      'Send us your last 90 days of HMO claims & remittance PDFs. Pay ₦0 upfront — only 15% of verified dead HMO cash we recover into your bank.',
    defaultBillingM: 45,
    defaultLeakPct: 24,
    defaultFeePct: 15,
    color: '#2563eb',
  },
  {
    id: 'wholesale_trade',
    subdomain: 'trade.recoupos.ng',
    headline: 'Kill Fake WhatsApp Transfer Alerts & Recover Overdue Retailer Credit Automatically',
    painQuote:
      '"Retailers send partial transfers from their wife\'s OPay, try fake screenshots while the driver is waiting, and dodge follow-up calls for 45 days."',
    wedgeOffer:
      'Connect your bank alert feed & WhatsApp desk. Block fake screenshots instantly and pay 10% only on >30-day overdue bad debt we recover.',
    defaultBillingM: 80,
    defaultLeakPct: 15,
    defaultFeePct: 10,
    color: '#d97706',
  },
  {
    id: 'logistics_ports',
    subdomain: 'logistics.recoupos.ng',
    headline: 'Unlock Millions Trapped in Unclaimed Container Deposits, Detention & Diesel Padding',
    painQuote:
      '"Shipping lines are sitting on ₦18M of our Apapa/Tin Can container deposits, corporate clients ignore truck detention, and diesel bills keep inflating."',
    wedgeOffer:
      'Forward your last 6 months of BLs, TDOs, EIRs, and diesel logs. Pay ₦0 upfront — 18% only when refunds and detention hits your corporate bank.',
    defaultBillingM: 60,
    defaultLeakPct: 18,
    defaultFeePct: 18,
    color: '#0284c7',
  },
  {
    id: 'estates_facilities',
    subdomain: 'estates.recoupos.ng',
    headline: 'Raise Estate Service-Charge Collection From 55% to 90%+ & Audit Inflated Vendors',
    painQuote:
      '"Residents owe ₦85M in service charges and Band-A diesel levies, EXCO verifies screenshots manually on WhatsApp, and maintenance quotes are doubled."',
    wedgeOffer:
      'Automate virtual-account collections, transparent resident statements, and cross-estate vendor quote checks — funded purely from recovered arrears.',
    defaultBillingM: 30,
    defaultLeakPct: 35,
    defaultFeePct: 5,
    color: '#7c3aed',
  },
  {
    id: 'credit_mfb',
    subdomain: 'credit.recoupos.ng',
    headline: 'Recover Overdue Loans & Asset Leases With 100% FCCPC & CBN Compliant AI Agents',
    painQuote:
      '"Our NPLs are climbing, manual call centers are expensive, and aggressive collection agents put our CBN/FCCPC license at risk."',
    wedgeOffer:
      'Deploy empathetic English/Pidgin/Yoruba/Igbo/Hausa WhatsApp & Voice agents with hardcoded 08:00–20:00 WAT and anti-harassment guardrails.',
    defaultBillingM: 50,
    defaultLeakPct: 22,
    defaultFeePct: 14,
    color: '#db2777',
  },
];

export default function PitchPage() {
  const [selectedId, setSelectedId] = useState<IndustryPackId>('healthcare_hmo');
  const active = VERTICAL_PITCHES.find((p) => p.id === selectedId) ?? VERTICAL_PITCHES[0];

  const [monthlyBillingM, setMonthlyBillingM] = useState(active.defaultBillingM);
  const [leakPct, setLeakPct] = useState(active.defaultLeakPct);
  const [feePct, setFeePct] = useState(active.defaultFeePct);
  const [clientCount, setClientCount] = useState(15);

  function selectVertical(id: IndustryPackId) {
    setSelectedId(id);
    const next = VERTICAL_PITCHES.find((p) => p.id === id);
    if (next) {
      setMonthlyBillingM(next.defaultBillingM);
      setLeakPct(next.defaultLeakPct);
      setFeePct(next.defaultFeePct);
    }
  }

  const recoveredPerClientMonthlyM = monthlyBillingM * (leakPct / 100) * 0.7;
  const feePerClientMonthlyM = recoveredPerClientMonthlyM * (feePct / 100);
  const netReturnedToClientMonthlyM = recoveredPerClientMonthlyM - feePerClientMonthlyM;
  const totalMonthlyRevenueM = feePerClientMonthlyM * clientCount;
  const totalAnnualRevenueM = totalMonthlyRevenueM * 12;

  return (
    <div className="space-y-6">
      <header className="border-b border-slate-200 pb-5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
          Build Horizontally · Sell Vertically
        </span>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          5-Vertical Go-To-Market Pitch & ₦0-Upfront ROI Calculator
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Preview how each vertical subdomain pitches Nigerian buyers in their own language — and
          model your exact Naira ARR as you onboard clients across packs.
        </p>
      </header>

      {/* Vertical Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {VERTICAL_PITCHES.map((v) => {
          const isSelected = v.id === selectedId;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => selectVertical(v.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                isSelected
                  ? 'border-blue-500 bg-blue-50 text-blue-800 shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-slate-900'
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: v.color }} />
              {v.subdomain}
            </button>
          );
        })}
      </div>

      {/* Vertical Hero Preview + ROI Calculator */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-blue-50/50 p-6 shadow-sm xl:col-span-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 font-mono text-[11px] font-semibold text-blue-700">
              <Globe className="h-3.5 w-3.5" />
              https://{active.subdomain}
            </div>
            <h2 className="mt-4 text-2xl font-bold leading-snug text-slate-900">
              {active.headline}
            </h2>
            <blockquote className="mt-4 rounded-xl border-l-4 border-blue-600 bg-white p-4 text-xs italic leading-relaxed text-slate-600 shadow-sm">
              {active.painQuote}
            </blockquote>

            <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-800">
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                Irresistible Nigerian Wedge Offer (₦0 Upfront)
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{active.wedgeOffer}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/packs/${active.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
            >
              Open Live {active.subdomain} Workspace <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href={`/audit-upload?pack=${active.id}`}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-700"
            >
              Run Free 90-Day Audit
            </Link>
          </div>
        </section>

        {/* Naira GaaS Revenue Calculator */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">Naira GaaS Revenue Model</h3>
          </div>

          <div className="mt-4 space-y-4 text-xs">
            <div>
              <div className="flex justify-between text-slate-600">
                <span>Avg. Client Monthly Volume</span>
                <span className="font-mono font-bold text-slate-900">₦{monthlyBillingM}M / mo</span>
              </div>
              <input
                type="range"
                min={5}
                max={200}
                step={5}
                value={monthlyBillingM}
                onChange={(e) => setMonthlyBillingM(Number(e.target.value))}
                className="mt-1.5 w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-600">
                <span>Cash Leakage / Denial Rate</span>
                <span className="font-mono font-bold text-amber-700">{leakPct}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={45}
                value={leakPct}
                onChange={(e) => setLeakPct(Number(e.target.value))}
                className="mt-1.5 w-full accent-amber-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-600">
                <span>RecoupOS Outcome Fee</span>
                <span className="font-mono font-bold text-blue-700">{feePct}%</span>
              </div>
              <input
                type="range"
                min={3}
                max={25}
                value={feePct}
                onChange={(e) => setFeePct(Number(e.target.value))}
                className="mt-1.5 w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-600">
                <span>Active Clients in This Vertical</span>
                <span className="font-mono font-bold text-sky-700">{clientCount} clients</span>
              </div>
              <input
                type="range"
                min={1}
                max={60}
                value={clientCount}
                onChange={(e) => setClientCount(Number(e.target.value))}
                className="mt-1.5 w-full accent-sky-600"
              />
            </div>
          </div>

          <div className="mt-5 space-y-2.5 rounded-xl border border-blue-200 bg-blue-50/60 p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600">Net Cash Returned / Client / Mo:</span>
              <span className="tabular-nums font-bold text-sky-800">
                ₦{netReturnedToClientMonthlyM.toFixed(2)}M
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Your GaaS Fee / Client / Mo:</span>
              <span className="tabular-nums font-bold text-blue-700">
                ₦{feePerClientMonthlyM.toFixed(2)}M
              </span>
            </div>
            <div className="flex justify-between border-t border-blue-200 pt-2.5 text-sm">
              <span className="font-semibold text-slate-900">Your Monthly Revenue:</span>
              <span className="tabular-nums font-bold text-blue-700">
                ₦{totalMonthlyRevenueM.toFixed(1)}M / mo
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="font-semibold text-slate-900">Projected Annual Run Rate:</span>
              <span className="tabular-nums font-bold text-indigo-700">
                ₦{totalAnnualRevenueM.toFixed(1)}M / yr
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
