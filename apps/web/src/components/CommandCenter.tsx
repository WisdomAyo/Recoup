'use client';

import { useCallback, useEffect, useState } from 'react';
import { FileBarChart2, MapPin, ShieldCheck } from 'lucide-react';
import {
  apiClient,
  type IndustryPackId,
  type PackAuditDto,
  type PortfolioOverview,
} from '@/lib/api-client';
import { CounterpartyPanel } from './CounterpartyPanel';
import { LiveToolsPanel } from './LiveToolsPanel';
import { PackSidebar } from './PackSidebar';
import { ReconciliationTable } from './ReconciliationTable';
import { ReportModal } from './ReportModal';
import { SummaryMetricsGrid } from './SummaryMetricsGrid';

export function CommandCenter() {
  const [activePackId, setActivePackId] = useState<IndustryPackId>('healthcare_hmo');
  const [portfolio, setPortfolio] = useState<PortfolioOverview | null>(null);
  const [audit, setAudit] = useState<PackAuditDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyEntryId, setBusyEntryId] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);
  const [modalDoc, setModalDoc] = useState<{
    title: string;
    subtitle?: string;
    content: string;
  } | null>(null);

  const loadWorkspace = useCallback(async (packId: IndustryPackId) => {
    setError(null);
    try {
      const [portfolioRes, auditRes] = await Promise.all([
        apiClient.getPortfolio(),
        apiClient.getPackAudit(packId),
      ]);
      setPortfolio(portfolioRes);
      setAudit(auditRes);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach RecoupOS API (ensure apps/api is running on port 4010).',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWorkspace(activePackId);
  }, [activePackId, loadWorkspace]);

  async function handleApproveHitl(entryId: string) {
    setBusyEntryId(entryId);
    try {
      const updated = await apiClient.approveHitl(activePackId, entryId);
      setAudit(updated);
      setPortfolio(await apiClient.getPortfolio());
    } finally {
      setBusyEntryId(null);
    }
  }

  async function handleDispatchAppeal(entryId: string) {
    setBusyEntryId(entryId);
    try {
      const updated = await apiClient.dispatchAppeal(activePackId, entryId);
      setAudit(updated);
      setPortfolio(await apiClient.getPortfolio());
    } finally {
      setBusyEntryId(null);
    }
  }

  async function handleMarkRecovered(entryId: string) {
    setBusyEntryId(entryId);
    try {
      const updated = await apiClient.markRecovered(activePackId, entryId);
      setAudit(updated);
      setPortfolio(await apiClient.getPortfolio());
    } finally {
      setBusyEntryId(null);
    }
  }

  async function handleOpenExecutiveReport() {
    const report = await apiClient.getExecutiveReport(activePackId);
    setModalDoc({
      title: '2-Page Executive Revenue Leakage Report',
      subtitle: 'Hand directly to MD / CMD / CEO to close the ₦0-upfront recovery mandate',
      content: report.reportText,
    });
  }

  async function handleGenerateAppealPacket(counterpartyId: string) {
    const packet = await apiClient.getAppealPacket(activePackId, counterpartyId);
    setModalDoc({
      title: packet.subject,
      subtitle: `Recipient: ${packet.recipientName}${packet.recipientEmail ? ` (${packet.recipientEmail})` : ''}`,
      content: packet.body,
    });
  }

  async function handleResetDemo() {
    setResetting(true);
    try {
      await apiClient.resetDemo();
      await loadWorkspace(activePackId);
    } finally {
      setResetting(false);
    }
  }

  if (loading && !audit) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070b14] text-sm text-slate-400">
        Loading RecoupOS Multi-Industry Engine...
      </div>
    );
  }

  if (error || !portfolio || !audit) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#070b14] p-6 text-center">
        <div className="text-base font-semibold text-rose-400">RecoupOS API Unreachable</div>
        <p className="max-w-md text-xs text-slate-400">{error}</p>
        <button
          type="button"
          onClick={() => void loadWorkspace(activePackId)}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <PackSidebar
        portfolio={portfolio}
        activePackId={activePackId}
        onSelectPack={(id) => setActivePackId(id)}
        onResetDemo={handleResetDemo}
        resetting={resetting}
      />

      <main className="flex-1 space-y-5 overflow-y-auto p-5 lg:p-7">
        {/* Top Tenant & Pack Header */}
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: audit.pack.accentColor }}
              />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {audit.pack.name}
              </span>
              <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                {audit.pack.subdomain}
              </span>
            </div>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-white">
              {audit.tenant.name}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-500" />
                {audit.tenant.city}
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                {audit.pack.regulatorOrStandard}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenExecutiveReport}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-emerald-950/50 transition hover:bg-emerald-500"
          >
            <FileBarChart2 className="h-4 w-4" />
            Generate Executive Leakage Report
          </button>
        </header>

        {/* 5 Headline KPI Cards */}
        <SummaryMetricsGrid audit={audit} />

        {/* Counterparty Leakage & Reliability Breakdown */}
        <CounterpartyPanel
          counterpartyLabel={audit.pack.counterpartyLabel}
          items={audit.byCounterparty}
          onGenerateAppealPacket={handleGenerateAppealPacket}
        />

        {/* Core Additive Reconciliation Ledger */}
        <ReconciliationTable
          obligationLabel={audit.pack.obligationLabel}
          entries={audit.entries}
          busyEntryId={busyEntryId}
          onApproveHitl={handleApproveHitl}
          onDispatchAppeal={handleDispatchAppeal}
          onMarkRecovered={handleMarkRecovered}
        />

        {/* Interactive Omnichannel Workbench */}
        <LiveToolsPanel
          key={activePackId}
          packId={activePackId}
          auditLogs={audit.auditLogs}
          onDataMutated={() => loadWorkspace(activePackId)}
        />
      </main>

      {modalDoc && (
        <ReportModal
          title={modalDoc.title}
          subtitle={modalDoc.subtitle}
          content={modalDoc.content}
          onClose={() => setModalDoc(null)}
        />
      )}
    </div>
  );
}
