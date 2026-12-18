'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Bot, FileBarChart2, MapPin, ShieldCheck, UploadCloud } from 'lucide-react';
import { apiClient, type IndustryPackId, type PackAuditDto } from '@/lib/api-client';
import { CounterpartyPanel } from './CounterpartyPanel';
import { ReconciliationTable } from './ReconciliationTable';
import { ReportModal } from './ReportModal';
import { SummaryMetricsGrid } from './SummaryMetricsGrid';

interface PackWorkspaceViewProps {
  packId: IndustryPackId;
}

export function PackWorkspaceView({ packId }: PackWorkspaceViewProps) {
  const [audit, setAudit] = useState<PackAuditDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyEntryId, setBusyEntryId] = useState<string | null>(null);
  const [modalDoc, setModalDoc] = useState<{
    title: string;
    subtitle?: string;
    content: string;
  } | null>(null);

  const loadAudit = useCallback(async () => {
    setError(null);
    try {
      const data = await apiClient.getPackAudit(packId);
      setAudit(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load pack workspace.');
    } finally {
      setLoading(false);
    }
  }, [packId]);

  useEffect(() => {
    setLoading(true);
    void loadAudit();
  }, [loadAudit]);

  async function handleApproveHitl(entryId: string) {
    setBusyEntryId(entryId);
    try {
      setAudit(await apiClient.approveHitl(packId, entryId));
    } finally {
      setBusyEntryId(null);
    }
  }

  async function handleDispatchAppeal(entryId: string) {
    setBusyEntryId(entryId);
    try {
      setAudit(await apiClient.dispatchAppeal(packId, entryId));
    } finally {
      setBusyEntryId(null);
    }
  }

  async function handleMarkRecovered(entryId: string) {
    setBusyEntryId(entryId);
    try {
      setAudit(await apiClient.markRecovered(packId, entryId));
    } finally {
      setBusyEntryId(null);
    }
  }

  async function handleOpenExecutiveReport() {
    const report = await apiClient.getExecutiveReport(packId);
    setModalDoc({
      title: '2-Page Executive Revenue Leakage Report',
      subtitle: 'Hand directly to MD / CMD / CEO to close the ₦0-upfront recovery mandate',
      content: report.reportText,
    });
  }

  async function handleGenerateAppealPacket(counterpartyId: string) {
    const packet = await apiClient.getAppealPacket(packId, counterpartyId);
    setModalDoc({
      title: packet.subject,
      subtitle: `Recipient: ${packet.recipientName}${packet.recipientEmail ? ` (${packet.recipientEmail})` : ''}`,
      content: packet.body,
    });
  }

  if (loading) {
    return <div className="text-sm text-slate-500">Loading pack workspace...</div>;
  }

  if (error || !audit) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error ?? 'Pack not found'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-blue-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to 5-Industry Portfolio
          </Link>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: audit.pack.accentColor }}
            />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {audit.pack.name}
            </span>
            <span className="rounded border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-700">
              {audit.pack.subdomain}
            </span>
          </div>

          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
            {audit.tenant.name}
          </h1>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              {audit.tenant.city}
            </span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
              {audit.pack.regulatorOrStandard}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href={`/audit-upload?pack=${packId}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700"
          >
            <UploadCloud className="h-4 w-4" />
            Upload Batch
          </Link>
          <Link
            href={`/agents?pack=${packId}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700"
          >
            <Bot className="h-4 w-4" />
            Test Agents
          </Link>
          <button
            type="button"
            onClick={handleOpenExecutiveReport}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
          >
            <FileBarChart2 className="h-4 w-4" />
            Executive Leakage Report
          </button>
        </div>
      </header>

      <SummaryMetricsGrid audit={audit} />

      <CounterpartyPanel
        counterpartyLabel={audit.pack.counterpartyLabel}
        items={audit.byCounterparty}
        onGenerateAppealPacket={handleGenerateAppealPacket}
      />

      <ReconciliationTable
        obligationLabel={audit.pack.obligationLabel}
        entries={audit.entries}
        busyEntryId={busyEntryId}
        onApproveHitl={handleApproveHitl}
        onDispatchAppeal={handleDispatchAppeal}
        onMarkRecovered={handleMarkRecovered}
      />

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
