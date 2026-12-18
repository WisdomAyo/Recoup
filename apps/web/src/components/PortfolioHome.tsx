'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Bot,
  FileBarChart2,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { apiClient, type PortfolioOverview } from '@/lib/api-client';
import { formatNairaFromKobo } from '@/lib/format';
import {
  AnimatedNaira,
  AnimatedProgressBar,
  PageFade,
  StaggerCard,
  StaggerGrid,
} from './MotionPrimitives';

type SortKey = 'leakage' | 'rate' | 'fee';

export function PortfolioHome() {
  const [portfolio, setPortfolio] = useState<PortfolioOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortKey>('leakage');

  useEffect(() => {
    apiClient
      .getPortfolio()
      .then(setPortfolio)
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Unable to reach RecoupOS API.'),
      );
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-6 text-sm text-rose-600">
        {error}
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-white/70" />
        ))}
      </div>
    );
  }

  const maxLeak = Math.max(1, ...portfolio.packs.map((p) => p.recoverableLeakageKobo));
  const sortedPacks = [...portfolio.packs].sort((a, b) => {
    if (sortBy === 'rate') return b.leakageRatePct - a.leakageRatePct;
    if (sortBy === 'fee') return b.estimatedCommissionKobo - a.estimatedCommissionKobo;
    return b.recoverableLeakageKobo - a.recoverableLeakageKobo;
  });

  return (
    <PageFade className="mx-auto max-w-6xl space-y-8">
      {/* Minimal Header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-medium text-sky-600 ring-1 ring-sky-200/70">
            <Sparkles className="h-3 w-3" />
            5 Active Nigerian Verticals
          </span>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900">
            Revenue Recovery
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/agents"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white/90 px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-sky-300 hover:text-sky-600"
          >
            <Bot className="h-3.5 w-3.5 text-sky-500" />
            Agents Lab
          </Link>
          <Link
            href="/audit-upload"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-blue-400 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            New Audit
          </Link>
        </div>
      </header>

      {/* Sleek 4-Metric KPI Strip */}
      <StaggerGrid className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Audited Volume',
            kobo: portfolio.totalExpectedKobo,
            pill: 'Verified Ledger',
            accent: 'text-slate-900',
            pillCls: 'bg-slate-100 text-slate-500',
          },
          {
            label: 'Trapped Leakage',
            kobo: portfolio.totalRecoverableLeakageKobo,
            pill: `${portfolio.totalHitlPending} Need Review`,
            accent: 'text-sky-600',
            pillCls: 'bg-sky-50 text-sky-600',
          },
          {
            label: 'Recovered Cash',
            kobo: portfolio.totalRecoveredKobo,
            pill: 'Bank Confirmed',
            accent: 'text-slate-900',
            pillCls: 'bg-sky-50 text-sky-600',
          },
          {
            label: 'Projected GaaS Fee',
            kobo: portfolio.totalProjectedCommissionKobo,
            pill: '₦0 Upfront',
            accent: 'text-blue-500',
            pillCls: 'bg-blue-50 text-blue-600',
          },
        ].map((kpi) => (
          <StaggerCard
            key={kpi.label}
            className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 shadow-[0_2px_14px_-4px_rgba(15,23,42,0.05)] backdrop-blur-md"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">{kpi.label}</span>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${kpi.pillCls}`}>
                {kpi.pill}
              </span>
            </div>
            <div className={`mt-3 text-2xl font-bold tracking-tight ${kpi.accent}`}>
              <AnimatedNaira kobo={kpi.kobo} />
            </div>
          </StaggerCard>
        ))}
      </StaggerGrid>

      {/* Industry Workspaces Section with Interactive Sort Pills */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-800">Industry Workspaces</h2>

          <div className="inline-flex rounded-xl border border-slate-200/80 bg-white/80 p-1">
            {(
              [
                { id: 'leakage', label: 'Highest Leakage' },
                { id: 'rate', label: 'Leakage %' },
                { id: 'fee', label: 'GaaS Fee' },
              ] as const
            ).map((opt) => {
              const active = sortBy === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortBy(opt.id)}
                  className={`relative rounded-lg px-3 py-1 text-[11px] font-medium transition ${
                    active ? 'text-sky-700' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="portfolio-sort-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-sky-50 ring-1 ring-sky-200/80"
                    />
                  )}
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <StaggerGrid className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sortedPacks.map((pack) => {
            const barPct = Math.round((pack.recoverableLeakageKobo / maxLeak) * 100);
            return (
              <StaggerCard key={pack.packId}>
                <Link
                  href={`/packs/${pack.packId}`}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200/70 bg-white/90 p-5 shadow-[0_2px_14px_-4px_rgba(15,23,42,0.05)] transition hover:border-sky-300/90 hover:shadow-[0_12px_28px_-10px_rgba(56,189,248,0.22)]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: pack.accentColor }}
                        />
                        {pack.shortName}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-sky-500" />
                    </div>

                    <h3 className="mt-2.5 text-[15px] font-semibold text-slate-900 group-hover:text-sky-700">
                      {pack.tenantName}
                    </h3>
                    <div className="mt-0.5 text-[11px] text-slate-400">{pack.city}</div>

                    <div className="mt-5 space-y-2">
                      <div className="flex items-baseline justify-between">
                        <span className="tabular-nums text-xl font-bold text-slate-900">
                          {formatNairaFromKobo(pack.recoverableLeakageKobo)}
                        </span>
                        <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-600">
                          {pack.leakageRatePct}% leak
                        </span>
                      </div>
                      <AnimatedProgressBar pct={barPct} />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                    <span>
                      Fee:{' '}
                      <strong className="tabular-nums text-slate-700">
                        {formatNairaFromKobo(pack.estimatedCommissionKobo, true)}
                      </strong>
                    </span>
                    {pack.hitlQueueCount > 0 ? (
                      <span className="font-semibold text-rose-500">
                        {pack.hitlQueueCount} review
                      </span>
                    ) : (
                      <span className="text-sky-500">All clear</span>
                    )}
                  </div>
                </Link>
              </StaggerCard>
            );
          })}
        </StaggerGrid>
      </section>

      {/* Compact Quick Action Strip */}
      <StaggerGrid className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          {
            href: '/agents',
            title: 'WhatsApp & Fake-Alert Lab',
            sub: 'Gemini 4 ZDR + FCCPC guardrails',
            icon: Bot,
          },
          {
            href: '/reports',
            title: 'Executive Leakage Reports',
            sub: 'Download appeal packets & logs',
            icon: FileBarChart2,
          },
          {
            href: '/pitch',
            title: '₦0-Upfront ROI Calculator',
            sub: 'Model ARR across 5 verticals',
            icon: Sparkles,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <StaggerCard key={item.href}>
              <Link
                href={item.href}
                className="group flex items-center justify-between rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3.5 transition hover:border-sky-300 hover:bg-white"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-500 transition group-hover:bg-sky-100">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-800">{item.title}</div>
                    <div className="text-[11px] text-slate-400">{item.sub}</div>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-300 transition group-hover:text-sky-500" />
              </Link>
            </StaggerCard>
          );
        })}
      </StaggerGrid>
    </PageFade>
  );
}
