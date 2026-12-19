'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Bot, Inbox, Sparkles, UploadCloud } from 'lucide-react';
import {
  apiClient,
  type AuditLeadDto,
  type AuditLeadStatus,
  type PortfolioOverview,
} from '@/lib/api-client';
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
  const [leads, setLeads] = useState<AuditLeadDto[]>([]);
  const [updatingLeadId, setUpdatingLeadId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortKey>('leakage');

  async function handleAdvanceLeadStatus(lead: AuditLeadDto) {
    const nextStatus: AuditLeadStatus =
      lead.status === 'NEW'
        ? 'AUDIT_IN_PROGRESS'
        : lead.status === 'AUDIT_IN_PROGRESS'
          ? 'REPORT_SENT'
          : 'NEW';
    setUpdatingLeadId(lead.id);
    try {
      const { lead: updated } = await apiClient.updateAuditLeadStatus(lead.id, nextStatus);
      setLeads((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
    } finally {
      setUpdatingLeadId(null);
    }
  }

  useEffect(() => {
    Promise.all([apiClient.getPortfolio(), apiClient.listAuditLeads()])
      .then(([p, l]) => {
        setPortfolio(p);
        setLeads(l.leads);
      })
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
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-medium text-sky-600 ring-1 ring-sky-200/70">
            <Sparkles className="h-3 w-3" />
            Operator Back-Office
          </span>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900">
            Portfolio Overview
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/agents"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white/90 px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-sky-300 hover:text-sky-600"
          >
            <Bot className="h-3.5 w-3.5 text-sky-500" />
            Agents Lab
          </Link>
          <Link
            href="/admin/audit-upload"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-blue-400 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            Run Client Audit
          </Link>
        </div>
      </header>

      {/* 4-Metric KPI Strip */}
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
            label: 'Your GaaS Revenue',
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

      {/* Incoming Audit Leads from Public Website */}
      {leads.length > 0 && (
        <section className="rounded-2xl border border-sky-200/70 bg-white/90 p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Inbox className="h-4 w-4 text-sky-500" />
              <h2 className="text-sm font-semibold text-slate-900">
                Incoming Free-Audit Leads ({leads.length})
              </h2>
            </div>
            <Link href="/free-audit" className="text-[11px] font-semibold text-sky-600">
              View Public Form →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {leads.slice(0, 6).map((lead) => {
              const statusStyle =
                lead.status === 'REPORT_SENT'
                  ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                  : lead.status === 'AUDIT_IN_PROGRESS'
                    ? 'bg-amber-50 text-amber-700 ring-amber-200'
                    : 'bg-sky-100/80 text-sky-700 ring-sky-200';
              return (
                <div
                  key={lead.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-sky-50/40 px-4 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-semibold text-slate-900">
                        {lead.companyName}
                      </span>
                      <button
                        type="button"
                        disabled={updatingLeadId === lead.id}
                        onClick={() => void handleAdvanceLeadStatus(lead)}
                        title="Click to advance lead status"
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold ring-1 transition hover:opacity-80 disabled:opacity-50 ${statusStyle}`}
                      >
                        {lead.status.replace(/_/g, ' ')}
                      </button>
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      {lead.contactName} · {lead.city} · ₦{lead.estimatedMonthlyVolumeM}M/mo
                    </div>
                  </div>
                  <Link
                    href={`/admin/audit-upload?pack=${lead.packId}`}
                    className="shrink-0 rounded-lg bg-white px-3 py-1.5 text-[11px] font-semibold text-sky-600 ring-1 ring-sky-200 hover:bg-sky-50"
                  >
                    Start Audit
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Client Workspaces Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-800">Active Client Workspaces</h2>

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
                  href={`/admin/packs/${pack.packId}`}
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
    </PageFade>
  );
}
