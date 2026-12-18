import Link from 'next/link';
import { ArrowUpRight, Layers, Mail, MapPin, ShieldCheck } from 'lucide-react';

export function MarketingFooter() {
  return (
    <footer className="border-t border-slate-200/80 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto max-w-6xl px-5 py-14 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Col 1: Brand & Live Status */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-400 text-white shadow-sm shadow-sky-200">
                <Layers className="h-4 w-4" />
              </div>
              <span className="text-base font-bold tracking-tight text-slate-900">RecoupOS</span>
            </Link>

            <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-500">
              Autonomous revenue-recovery & leakage-control AI built for high-volume Nigerian
              businesses. Pay ₦0 upfront.
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-sky-200/70 bg-sky-50/70 px-3 py-1 text-[11px] font-semibold text-sky-700">
              <span className="h-2 w-2 animate-pulse rounded-full bg-sky-400" />
              All 5 Industry Packs Operational · WAT
            </div>

            <div className="mt-4 space-y-1.5 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-sky-400" />
                Lagos · Abuja · Port Harcourt, Nigeria
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-sky-400" />
                recoveries@recoupos.ng
              </div>
            </div>
          </div>

          {/* Col 2: Product */}
          <div className="lg:col-span-2">
            <h4 className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              Product
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-600">
              <li>
                <Link href="/how-it-works" className="transition hover:text-sky-600">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/industries" className="transition hover:text-sky-600">
                  5 Industries
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="transition hover:text-sky-600">
                  Outcome Pricing
                </Link>
              </li>
              <li>
                <Link href="/free-audit" className="font-semibold text-sky-600 hover:text-sky-700">
                  Free 90-Day Audit
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Industries */}
          <div className="lg:col-span-3">
            <h4 className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              Nigerian Packs
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-600">
              <li>
                <Link
                  href="/industries?focus=healthcare_hmo"
                  className="transition hover:text-sky-600"
                >
                  Healthcare & HMO Claims
                </Link>
              </li>
              <li>
                <Link
                  href="/industries?focus=wholesale_trade"
                  className="transition hover:text-sky-600"
                >
                  Wholesale & Fake-Alert Shield
                </Link>
              </li>
              <li>
                <Link
                  href="/industries?focus=logistics_ports"
                  className="transition hover:text-sky-600"
                >
                  Logistics, Ports & Container Deposits
                </Link>
              </li>
              <li>
                <Link
                  href="/industries?focus=estates_facilities"
                  className="transition hover:text-sky-600"
                >
                  Estates, Plazas & Vendor Audits
                </Link>
              </li>
              <li>
                <Link
                  href="/industries?focus=credit_mfb"
                  className="transition hover:text-sky-600"
                >
                  MFBs, Asset-Finance & Schools
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Live Workspaces */}
          <div className="lg:col-span-3">
            <h4 className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              Live Access
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-600">
              <li>
                <Link
                  href="/client"
                  className="inline-flex items-center gap-1 transition hover:text-sky-600"
                >
                  Client Portal <ArrowUpRight className="h-3 w-3 opacity-60" />
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1 transition hover:text-sky-600"
                >
                  Operator Console <ArrowUpRight className="h-3 w-3 opacity-60" />
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/agents"
                  className="inline-flex items-center gap-1 transition hover:text-sky-600"
                >
                  WhatsApp & Fake-Alert Lab <ArrowUpRight className="h-3 w-3 opacity-60" />
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/audit-upload"
                  className="inline-flex items-center gap-1 transition hover:text-sky-600"
                >
                  Forensic CSV Studio <ArrowUpRight className="h-3 w-3 opacity-60" />
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Compliance Strip */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6 text-[11px] text-slate-400">
          <div>© {new Date().getFullYear()} RecoupOS Technologies Ltd. All rights reserved.</div>
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1 text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-sky-400" />
              NDPA 2023 Compliant
            </span>
            <span>FCCPC Ethical Guardrails</span>
            <span>NHIA 1-Hour SLA Ready</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
