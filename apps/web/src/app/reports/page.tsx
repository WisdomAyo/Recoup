'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, Download, FileText, History } from 'lucide-react';
import { apiClient, type IndustryPackId, type PackAuditDto } from '@/lib/api-client';
import { formatNairaFromKobo } from '@/lib/format';

export default function ReportsPage() {
  const [packId, setPackId] = useState<IndustryPackId>('healthcare_hmo');
  const [audit, setAudit] = useState<PackAuditDto | null>(null);
  const [docTitle, setDocTitle] = useState('2-Page Executive Revenue Leakage Report');
  const [docContent, setDocContent] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([apiClient.getPackAudit(packId), apiClient.getExecutiveReport(packId)]).then(
      ([auditRes, reportRes]) => {
        if (!active) return;
        setAudit(auditRes);
        setDocTitle(`Executive Leakage Report — ${auditRes.tenant.name}`);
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
    setDocTitle(`Executive Leakage Report — ${audit?.tenant.name ?? packId}`);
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
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
            Evidence-Backed Legal & Executive Outputs
          </span>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Executive Reports, Appeal Letters & NDPA Audit Log
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Generate print-ready leakage reports to close new clients, download counterparty appeal
            packets, and inspect immutable NDPA 2023 audit events.
          </p>
        </div>

        <select
          value={packId}
          onChange={(e) => setPackId(e.target.value as IndustryPackId)}
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 shadow-sm"
        >
          <option value="healthcare_hmo">Healthcare (HMO)</option>
          <option value="wholesale_trade">Wholesale & FMCG</option>
          <option value="logistics_ports">Logistics & Ports</option>
          <option value="estates_facilities">Estates & Plazas</option>
          <option value="credit_mfb">MFBs & Credit</option>
        </select>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Left: Document Picker */}
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Available Documents
          </div>

          <button
            type="button"
            onClick={loadExecutiveReport}
            className="flex w-full items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-left text-xs font-semibold text-blue-700 hover:bg-blue-100"
          >
            <FileText className="h-4 w-4 shrink-0" />
            2-Page Executive Leakage Report
          </button>

          <div className="pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Counterparty Appeal / Demand Packets
          </div>
          {audit?.byCounterparty
            .filter((cp) => cp.recoverableLeakageKobo > 0)
            .map((cp) => (
              <button
                key={cp.counterpartyId}
                type="button"
                onClick={() => void loadAppealPacket(cp.counterpartyId)}
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3 text-left text-xs transition hover:border-blue-300 hover:bg-blue-50/40"
              >
                <div>
                  <div className="font-semibold text-slate-900">{cp.counterpartyName}</div>
                  <div className="text-[11px] text-slate-500">{cp.roleLabel}</div>
                </div>
                <span className="tabular-nums font-bold text-amber-700">
                  {formatNairaFromKobo(cp.recoverableLeakageKobo, true)}
                </span>
              </button>
            ))}
        </div>

        {/* Right: Document Viewer */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
            <div className="text-sm font-semibold text-slate-900">{docTitle}</div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-blue-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Download className="h-3.5 w-3.5" />
                Download .txt
              </button>
            </div>
          </div>

          <pre className="max-h-[460px] flex-1 overflow-auto whitespace-pre-wrap bg-slate-50 p-5 font-mono text-xs leading-relaxed text-slate-800">
            {docContent || 'Loading report...'}
          </pre>
        </div>
      </div>

      {/* NDPA 2023 Immutable Audit Trail */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <History className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            Immutable NDPA 2023 Audit Trail ({audit?.auditLogs.length ?? 0} Events)
          </h2>
        </div>

        <div className="space-y-2 text-xs">
          {audit?.auditLogs.map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5"
            >
              <div>
                <span
                  className={`mr-2 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                    log.actorType === 'agent'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-indigo-100 text-indigo-800'
                  }`}
                >
                  {log.action}
                </span>
                <span className="font-semibold text-slate-900">{log.actorName}</span>
                <p className="mt-1 text-slate-600">{log.detail}</p>
              </div>
              <span className="font-mono text-[10px] text-slate-400">
                {new Date(log.timestamp).toLocaleString('en-NG')}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
