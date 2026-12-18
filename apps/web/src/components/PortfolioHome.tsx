'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Bot,
  CheckCircle2,
  Coins,
  FileBarChart2,
  Presentation,
  ShieldCheck,
  UploadCloud,
} from 'lucide-react';
import { apiClient, type PortfolioOverview } from '@/lib/api-client';
import { formatNairaFromKobo } from '@/lib/format';

export function PortfolioHome() {
  const [portfolio, setPortfolio] = useState<PortfolioOverview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient
      .getPortfolio()
      .then(setPortfolio)
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Unable to reach RecoupOS API on port 4010.'),
      );
  }, []);

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  if (!portfolio) {
    return <div className="text-sm text-slate-500">Loading 5-industry portfolio telemetry...</div>;
  }

  const maxLeak = Math.max(1, ...portfolio.packs.map((p) => p.recoverableLeakageKobo));

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold text-blue-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            80% Shared Horizontal Core · 5 Pluggable Nigerian Packs
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 lg:text-3xl">
            Multi-Industry Revenue Recovery Overview
          </h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
            Real-time deterministic integer-kobo audit across Healthcare HMOs, Wholesale Trade,
            Apapa/Tin Can Logistics, Lekki/Abuja Estates, and FCCPC-regulated MFBs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/audit-upload"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
          >
            <UploadCloud className="h-4 w-4" />
            Run New Client Audit
          </Link>
          <Link
            href="/pitch"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700"
          >
            <Presentation className="h-4 w-4" />
            Vertical Pitch & ROI
          </Link>
        </div>
      </header>

      {/* Portfolio KPI Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[
          {
            label: '5-Pack Total Billed',
            value: formatNairaFromKobo(portfolio.totalExpectedKobo),
            sub: 'Across all active Nigerian workspaces',
            icon: <Banknote className="h-4 w-4 text-slate-500" />,
            cls: 'border-slate-200 bg-white',
            valCls: 'text-slate-900',
          },
          {
            label: 'Verified Bank Credits',
            value: formatNairaFromKobo(portfolio.totalSettledKobo),
            sub: 'Bank-confirmed (fake screenshots excluded)',
            icon: <ShieldCheck className="h-4 w-4 text-sky-600" />,
            cls: 'border-slate-200 bg-white',
            valCls: 'text-sky-700',
          },
          {
            label: 'Total Trapped Leakage',
            value: formatNairaFromKobo(portfolio.totalRecoverableLeakageKobo),
            sub: `${portfolio.totalHitlPending} item(s) waiting HITL sign-off`,
            icon: <AlertTriangle className="h-4 w-4 text-amber-600" />,
            cls: 'border-amber-200 bg-amber-50/50',
            valCls: 'text-amber-700',
          },
          {
            label: 'Cash Recovered',
            value: formatNairaFromKobo(portfolio.totalRecoveredKobo),
            sub: 'Verified credits landed back in client banks',
            icon: <CheckCircle2 className="h-4 w-4 text-blue-600" />,
            cls: 'border-blue-200 bg-blue-50/50',
            valCls: 'text-blue-700',
          },
          {
            label: 'Projected GaaS Revenue',
            value: formatNairaFromKobo(portfolio.totalProjectedCommissionKobo),
            sub: 'Outcome-based commission across 5 packs',
            icon: <Coins className="h-4 w-4 text-indigo-600" />,
            cls: 'border-indigo-200 bg-indigo-50/50',
            valCls: 'text-indigo-700',
          },
        ].map((kpi) => (
          <div key={kpi.label} className={`rounded-xl border p-4 shadow-sm ${kpi.cls}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">{kpi.label}</span>
              {kpi.icon}
            </div>
            <div className={`tabular-nums mt-2 text-2xl font-bold ${kpi.valCls}`}>{kpi.value}</div>
            <div className="mt-1 text-[11px] text-slate-500">{kpi.sub}</div>
          </div>
        ))}
      </section>

      {/* 5 Pluggable Industry Pack Cards */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Active Nigerian Industry Pack Workspaces
            </h2>
            <p className="text-xs text-slate-500">
              Select any vertical pack to inspect its forensic ledger, approve HITL matches, and
              dispatch appeals.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {portfolio.packs.map((pack) => {
            const barPct = Math.max(8, Math.round((pack.recoverableLeakageKobo / maxLeak) * 100));
            return (
              <Link
                key={pack.packId}
                href={`/packs/${pack.packId}`}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-400 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: pack.accentColor }}
                        />
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          {pack.shortName}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-base font-bold text-slate-900 group-hover:text-blue-700">
                        {pack.tenantName}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {pack.city} ·{' '}
                        <span className="font-mono text-slate-400">{pack.subdomain}</span>
                      </p>
                    </div>

                    {pack.hitlQueueCount > 0 && (
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                        {pack.hitlQueueCount} HITL
                      </span>
                    )}
                  </div>

                  {/* Leakage Bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        Recoverable Leakage ({pack.leakageRatePct}%)
                      </span>
                      <span className="tabular-nums font-bold text-slate-900">
                        {formatNairaFromKobo(pack.recoverableLeakageKobo)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${barPct}%`, backgroundColor: '#2563eb' }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <div>
                    <span className="text-slate-500">Projected Fee: </span>
                    <span className="tabular-nums font-bold text-blue-700">
                      {formatNairaFromKobo(pack.estimatedCommissionKobo)}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-semibold text-blue-600 transition group-hover:translate-x-0.5">
                    Open Workspace <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Quick Module Launchers */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          href="/agents"
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-300 hover:shadow-sm"
        >
          <Bot className="h-5 w-5 text-blue-600" />
          <h3 className="mt-2.5 text-sm font-semibold text-slate-900">Autonomous Agents Lab</h3>
          <p className="mt-1 text-xs text-slate-500">
            Test live Gemini 4 Hydrogen WhatsApp Pidgin extraction, Fake-Alert Bank Verification,
            and FCCPC 08:00–20:00 WAT guardrails.
          </p>
        </Link>

        <Link
          href="/audit-upload"
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-300 hover:shadow-sm"
        >
          <UploadCloud className="h-5 w-5 text-sky-600" />
          <h3 className="mt-2.5 text-sm font-semibold text-slate-900">
            Forensic Batch Upload Studio
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Drop any hospital, distributor, estate, or fleet CSV file to run a ₦0-upfront forensic
            leakage audit in seconds.
          </p>
        </Link>

        <Link
          href="/reports"
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-300 hover:shadow-sm"
        >
          <FileBarChart2 className="h-5 w-5 text-indigo-600" />
          <h3 className="mt-2.5 text-sm font-semibold text-slate-900">
            Reports & NDPA Audit Trail
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Export printable 2-page Executive Leakage Reports, formal Appeal Letters, and review
            immutable NDPA 2023 logs.
          </p>
        </Link>
      </section>
    </div>
  );
}
