'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, Download, FileText, History } from 'lucide-react';
import { PageFade } from '@/components/MotionPrimitives';
import { apiClient, type IndustryPackId, type PackAuditDto } from '@/lib/api-client';
import { formatNairaFromKobo } from '@/lib/format';

export default function ReportsPage() {
  const [packId, setPackId] = useState<IndustryPackId>('healthcare_hmo');
  const [audit, setAudit] = useState<PackAuditDto | null>(null);
  const [docTitle, setDocTitle] = useState('Executive Leakage Report');
  const [docContent, setDocContent] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([apiClient.getPackAudit(packId), apiClient.getExecutiveReport(packId)]).then(
      ([auditRes, reportRes]) => {
        if (!active) return;
        setAudit(auditRes);
        setDocTitle(`Leakage Report — ${auditRes.tenant.name}`);
        setDocContent(reportRes.reportText);
      },
    );
    return () => {
      active = false;
    };
  }, [packId]);

  async function loadAppealPacket(counterpartyId: string) {
    const packet = await apiClient.getAppealPacket(packId, counterpartyId);
    setDocTitle(packet.subject);
    setDocContent(packet.body);
  }

  async function loadExecutiveReport() {
    const report = await apiClient.getExecutiveReport(packId);
    setDocTitle(`Leakage Report — ${audit?.tenant.name ?? packId}`);
    setDocContent(report.reportText);
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(docContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleDownload() {
    const blob = new Blob([docContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${packId}-recoupos-report.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <PageFade className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-500">
            Evidence & NDPA Logs
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Reports</h1>
        </div>

        <select
          value={packId}
          onChange={(e) => setPackId(e.target.value as IndustryPackId)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-sm"
        >
          <option value="healthcare_hmo">Healthcare (HMO)</option>
          <option value="wholesale_trade">Wholesale & FMCG</option>
          <option value="logistics_ports">Logistics & Ports</option>
          <option value="estates_facilities">Estates & Plazas</option>
          <option value="credit_mfb">MFBs & Credit</option>
        </select>
      </header>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="space-y-2.5 rounded-2xl border border-slate-200/70 bg-white/90 p-4 shadow-[0_2px_14px_-4px_rgba(15,23,42,0.05)]">
          <button
            type="button"
            onClick={loadExecutiveReport}
            className="flex w-full items-center gap-2 rounded-xl bg-sky-50 p-3 text-left text-xs font-semibold text-sky-700 ring-1 ring-sky-200/70 transition hover:bg-sky-100"
          >
            <FileText className="h-4 w-4 shrink-0" />
            Executive Leakage Report
          </button>

          <div className="pt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Appeal Packets
          </div>
          {audit?.byCounterparty
            .filter((cp) => cp.recoverableLeakageKobo > 0)
            .map((cp) => (
              <button
                key={cp.counterpartyId}
                type="button"
                onClick={() => void loadAppealPacket(cp.counterpartyId)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-left text-xs transition hover:border-sky-200 hover:bg-sky-50/40"
              >
                <span className="font-semibold text-slate-800">{cp.counterpartyName}</span>
                <span className="tabular-nums font-bold text-sky-600">
                  {formatNairaFromKobo(cp.recoverableLeakageKobo, true)}
                </span>
              </button>
            ))}
        </div>

        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 shadow-[0_2px_14px_-4px_rgba(15,23,42,0.05)] xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div className="truncate text-xs font-semibold text-slate-800">{docTitle}</div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-600 hover:border-sky-300 hover:text-sky-600"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-sky-500" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-sky-400 to-blue-400 px-3 py-1.5 text-[11px] font-semibold text-white hover:from-sky-500 hover:to-blue-500"
              >
                <Download className="h-3.5 w-3.5" />
                Export
              </button>
            </div>
          </div>

          <pre className="max-h-[420px] flex-1 overflow-auto whitespace-pre-wrap bg-slate-50/60 p-5 font-mono text-xs leading-relaxed text-slate-700">
            {docContent || 'Loading...'}
          </pre>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 shadow-[0_2px_14px_-4px_rgba(15,23,42,0.05)]">
        <div className="mb-3 flex items-center gap-2">
          <History className="h-4 w-4 text-sky-500" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            NDPA Audit Trail ({audit?.auditLogs.length ?? 0})
          </h2>
        </div>

        <div className="space-y-2 text-xs">
          {audit?.auditLogs.map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-sky-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-700">
                  {log.action}
                </span>
                <span className="font-medium text-slate-800">{log.detail}</span>
              </div>
              <span className="font-mono text-[10px] text-slate-400">
                {new Date(log.timestamp).toLocaleTimeString('en-NG')}
              </span>
            </div>
          ))}
        </div>
      </section>
    </PageFade>
  );
}
