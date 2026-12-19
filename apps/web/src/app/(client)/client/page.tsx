'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Download, FileBarChart2, Lock, MessageSquare, ShieldCheck, ThumbsUp } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import {
  AnimatedNaira,
  PageFade,
  StaggerCard,
  StaggerGrid,
} from '@/components/MotionPrimitives';
import { PackSelect } from '@/components/PackSelect';
import { ReportModal } from '@/components/ReportModal';
import { apiClient, type IndustryPackId, type PackAuditDto } from '@/lib/api-client';
import { formatNairaFromKobo } from '@/lib/format';

function ClientPortalInner() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const isTenantLocked = user?.role === 'CLIENT_OWNER' && Boolean(user.packId);
  const initialPack: IndustryPackId =
    (isTenantLocked ? user?.packId : (searchParams.get('pack') as IndustryPackId)) ||
    'healthcare_hmo';

  const [packId, setPackId] = useState<IndustryPackId>(initialPack);
  const [audit, setAudit] = useState<PackAuditDto | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [reportDoc, setReportDoc] = useState<{ title: string; content: string } | null>(null);

  useEffect(() => {
    if (isTenantLocked && user?.packId && packId !== user.packId) {
      setPackId(user.packId);
    }
  }, [isTenantLocked, user?.packId, packId]);

  const load = useCallback(async (id: IndustryPackId) => {
    setAudit(await apiClient.getPackAudit(id));
  }, []);

  useEffect(() => {
    void load(packId);
  }, [packId, load]);

  async function handleClientApprove(entryId: string) {
    setBusyId(entryId);
    try {
      await apiClient.approveHitl(packId, entryId, 'Business Owner (Client Portal)');
      const updated = await apiClient.dispatchAppeal(
        packId,
        entryId,
        'Business Owner (Client Portal)',
      );
      setAudit(updated);
      setToast('Approved! RecoupOS agents are chasing this balance for you now.');
      setTimeout(() => setToast(null), 3000);
    } finally {
      setBusyId(null);
    }
  }

  async function openMyReport() {
    const res = await apiClient.getExecutiveReport(packId);
    setReportDoc({
      title: `My Leakage Report — ${audit?.tenant.name ?? ''}`,
      content: res.reportText,
    });
  }

  if (!audit) {
    return <div className="text-sm text-slate-400">Loading your client portal...</div>;
  }

  const actionable = audit.entries.filter((e) => e.recoverableKobo > 0);
  const needsApproval = actionable.filter(
    (e) => e.status === 'NEEDS_HITL_REVIEW' || e.status === 'APPEAL_READY',
  );
  const feePct = (audit.tenant.recoveryFeeBps / 100).toFixed(0);

  return (
    <PageFade className="space-y-7">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed right-6 top-16 z-50 inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 shadow-lg"
          >
            <CheckCircle2 className="h-4 w-4 text-sky-500" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Welcome + Persona Switcher */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-medium text-slate-400">Welcome back,</span>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900">
            {audit.tenant.name}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isTenantLocked ? (
            <span className="inline-flex items-center gap-1.5 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-3.5 py-2.5 text-xs font-semibold text-sky-700">
              <Lock className="h-3.5 w-3.5" />
              {audit.pack.shortName} · Isolated Vault
            </span>
          ) : (
            <PackSelect value={packId} onChange={setPackId} />
          )}
          <button
            type="button"
            onClick={openMyReport}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:border-sky-300 hover:text-sky-600"
          >
            <FileBarChart2 className="h-3.5 w-3.5" />
            Preview
          </button>
          <a
            href={apiClient.getExecutivePdfUrl(packId)}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-sky-400 to-blue-400 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-sky-200 hover:from-sky-500 hover:to-blue-500"
          >
            <Download className="h-3.5 w-3.5" />
            PDF Report
          </a>
        </div>
      </header>

      {/* 3 Simple Numbers Clients Actually Care About */}
      <StaggerGrid className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StaggerCard className="rounded-3xl border border-sky-200/80 bg-gradient-to-br from-sky-50/80 to-white p-6 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Missing Cash Found For You</div>
          <div className="mt-2 text-3xl font-bold tracking-tight text-sky-600">
            <AnimatedNaira kobo={audit.totalRecoverableLeakageKobo} />
          </div>
          <div className="mt-1.5 text-[11px] text-slate-400">
            Across {actionable.length} unpaid or short-paid items
          </div>
        </StaggerCard>

        <StaggerCard className="rounded-3xl border border-slate-200/70 bg-white/95 p-6 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Cash Landed In Your Bank</div>
          <div className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            <AnimatedNaira kobo={audit.totalRecoveredKobo} />
          </div>
          <div className="mt-1.5 text-[11px] text-slate-400">Verified bank credits received</div>
        </StaggerCard>

        <StaggerCard className="rounded-3xl border border-slate-200/70 bg-white/95 p-6 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Your Upfront Cost</div>
          <div className="mt-2 text-3xl font-bold tracking-tight text-slate-900">₦0</div>
          <div className="mt-1.5 text-[11px] text-slate-400">
            Only {feePct}% success fee after cash lands
          </div>
        </StaggerCard>
      </StaggerGrid>

      {/* 1-Click Client Approvals */}
      <section className="rounded-3xl border border-slate-200/70 bg-white/95 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Waiting for Your 1-Click Approval ({needsApproval.length})
            </h2>
            <p className="text-xs text-slate-400">
              Tap Approve and our AI team automatically sends the proof and chases payment.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-[11px] font-semibold text-sky-600">
            <MessageSquare className="h-3.5 w-3.5" />
            WhatsApp Desk Connected
          </span>
        </div>

        <div className="mt-4 space-y-2.5">
          {needsApproval.length === 0 ? (
            <div className="rounded-2xl bg-sky-50/50 p-5 text-center text-xs font-medium text-sky-700">
              All recoveries approved — RecoupOS is actively chasing your balances.
            </div>
          ) : (
            needsApproval.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-sky-200 hover:bg-sky-50/30"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">{item.counterpartyName}</span>
                    <span className="font-mono text-[11px] text-sky-600">{item.externalRef}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{item.explanation}</p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="tabular-nums text-base font-bold text-slate-900">
                    {formatNairaFromKobo(item.recoverableKobo)}
                  </span>
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => handleClientApprove(item.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-400 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500 disabled:opacity-50"
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    {busyId === item.id ? 'Sending...' : 'Approve & Chase'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Simple Recovery Tracker */}
      <section className="rounded-3xl border border-slate-200/70 bg-white/95 p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Live Recovery Progress</h2>
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-sky-500" />
            NDPA Protected
          </span>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {actionable.map((item) => {
            const stepLabel =
              item.status === 'RECOVERED'
                ? 'Cash Landed in Bank'
                : item.status === 'APPEAL_SENT'
                  ? 'AI Chasing Payment'
                  : 'Found — Awaiting Approval';
            const stepCls =
              item.status === 'RECOVERED'
                ? 'bg-sky-100 text-sky-700'
                : item.status === 'APPEAL_SENT'
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'bg-amber-50 text-amber-700';

            return (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <div className="font-semibold text-slate-800">
                    {item.subjectName} · <span className="text-slate-400">{item.counterpartyName}</span>
                  </div>
                  <div className="text-[11px] text-slate-400">{item.lineDescription}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${stepCls}`}>
                    {stepLabel}
                  </span>
                  <span className="tabular-nums font-bold text-slate-900">
                    {formatNairaFromKobo(item.recoverableKobo)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <AnimatePresence>
        {reportDoc && (
          <ReportModal
            title={reportDoc.title}
            content={reportDoc.content}
            onClose={() => setReportDoc(null)}
          />
        )}
      </AnimatePresence>
    </PageFade>
  );
}

export default function ClientPortalPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-400">Loading Client Portal...</div>}>
      <ClientPortalInner />
    </Suspense>
  );
}
