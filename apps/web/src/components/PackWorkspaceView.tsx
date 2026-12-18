'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Bot, CheckCircle2, Download, FileBarChart2, MapPin, UploadCloud } from 'lucide-react';
import { apiClient, type IndustryPackId, type PackAuditDto } from '@/lib/api-client';
import { CounterpartyPanel } from './CounterpartyPanel';
import { PageFade } from './MotionPrimitives';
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
  const [toast, setToast] = useState<string | null>(null);
  const [modalDoc, setModalDoc] = useState<{
    title: string;
    subtitle?: string;
    content: string;
  } | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  }

  const loadAudit = useCallback(async () => {
    setError(null);
    try {
      setAudit(await apiClient.getPackAudit(packId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load workspace.');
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
      showToast('HITL match approved — ready to dispatch appeal');
    } finally {
      setBusyEntryId(null);
    }
  }

  async function handleDispatchAppeal(entryId: string) {
    setBusyEntryId(entryId);
    try {
      setAudit(await apiClient.dispatchAppeal(packId, entryId));
      showToast('Clause-backed appeal dispatched');
    } finally {
      setBusyEntryId(null);
    }
  }

  async function handleMarkRecovered(entryId: string) {
    setBusyEntryId(entryId);
    try {
      setAudit(await apiClient.markRecovered(packId, entryId));
      showToast('Cash recovery confirmed & GaaS commission logged');
    } finally {
      setBusyEntryId(null);
    }
  }

  async function handleOpenExecutiveReport() {
    const report = await apiClient.getExecutiveReport(packId);
    setModalDoc({
      title: 'Executive Leakage Report',
      subtitle: audit?.tenant.name,
      content: report.reportText,
    });
  }

  async function handleGenerateAppealPacket(counterpartyId: string) {
    const packet = await apiClient.getAppealPacket(packId, counterpartyId);
    setModalDoc({
      title: packet.subject,
      subtitle: packet.recipientName,
      content: packet.body,
    });
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-4">
        <div className="h-14 w-1/2 animate-pulse rounded-2xl bg-white/80" />
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-white/80" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !audit) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-6 text-sm text-rose-600">
        {error ?? 'Pack not found'}
      </div>
    );
  }

  return (
    <PageFade className="mx-auto max-w-6xl space-y-7">
      {/* Floating Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            className="fixed right-6 top-5 z-50 inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-white/95 px-4 py-2.5 text-xs font-semibold text-slate-800 shadow-lg shadow-sky-100 backdrop-blur-md"
          >
            <CheckCircle2 className="h-4 w-4 text-sky-500" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clean Minimal Header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 transition hover:text-sky-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Overview
          </Link>

          <div className="mt-2 flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {audit.tenant.name}
            </h1>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {audit.tenant.city}
            </span>
            <span className="rounded-full bg-sky-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-sky-600">
              {audit.pack.subdomain}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href={`/admin/audit-upload?pack=${packId}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-sky-300 hover:text-sky-600"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            Upload CSV
          </Link>
          <Link
            href={`/admin/agents?pack=${packId}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-sky-300 hover:text-sky-600"
          >
            <Bot className="h-3.5 w-3.5" />
            Agents
          </Link>
          <button
            type="button"
            onClick={handleOpenExecutiveReport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-sky-300 hover:text-sky-600"
          >
            <FileBarChart2 className="h-3.5 w-3.5" />
            Preview
          </button>
          <a
            href={apiClient.getExecutivePdfUrl(packId)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-400 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500"
          >
            <Download className="h-3.5 w-3.5" />
            Export PDF
          </a>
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

      <AnimatePresence>
        {modalDoc && (
          <ReportModal
            title={modalDoc.title}
            subtitle={modalDoc.subtitle}
            content={modalDoc.content}
            onClose={() => setModalDoc(null)}
          />
        )}
      </AnimatePresence>
    </PageFade>
  );
}
