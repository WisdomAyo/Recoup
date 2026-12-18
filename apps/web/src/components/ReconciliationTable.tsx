'use client';

import { Check, CheckCircle2, Send, ShieldAlert } from 'lucide-react';
import type { ReconciliationEntryDto } from '@/lib/api-client';
import { formatNairaFromKobo, formatStatusBadge, formatVarianceLabel } from '@/lib/format';

interface ReconciliationTableProps {
  obligationLabel: string;
  entries: ReconciliationEntryDto[];
  busyEntryId: string | null;
  onApproveHitl: (entryId: string) => void;
  onDispatchAppeal: (entryId: string) => void;
  onMarkRecovered: (entryId: string) => void;
}

export function ReconciliationTable({
  obligationLabel,
  entries,
  busyEntryId,
  onApproveHitl,
  onDispatchAppeal,
  onMarkRecovered,
}: ReconciliationTableProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Additive Reconciliation Ledger — {obligationLabel}s
          </h2>
          <p className="text-xs text-slate-500">
            Deterministic integer-kobo arithmetic · Original amounts are never overwritten.
          </p>
        </div>
        <span className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
          Auto-Match Threshold: ≥ 88% Confidence
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Ref & Subject</th>
              <th className="px-4 py-3">Forensic Classification & Finding</th>
              <th className="px-4 py-3 text-right">Expected</th>
              <th className="px-4 py-3 text-right">Verified Paid</th>
              <th className="px-4 py-3 text-right">Recoverable</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Autonomous Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {entries.map((entry) => {
              const varianceMeta = formatVarianceLabel(entry.varianceCategory);
              const statusMeta = formatStatusBadge(entry.status);
              const isBusy = busyEntryId === entry.id;

              return (
                <tr key={entry.id} className="align-top transition hover:bg-blue-50/30">
                  <td className="px-4 py-3.5">
                    <div className="font-mono text-[11px] font-bold text-blue-700">
                      {entry.externalRef}
                    </div>
                    <div className="mt-0.5 font-semibold text-slate-900">{entry.subjectName}</div>
                    <div className="text-[11px] text-slate-500">{entry.counterpartyName}</div>
                    <div className="mt-1 text-[11px] text-slate-400">{entry.lineDescription}</div>
                    {entry.isThirdPartyPayer && (
                      <span className="mt-1.5 inline-block rounded bg-cyan-50 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-800 ring-1 ring-cyan-200">
                        3rd-Party Bank Payer Linked
                      </span>
                    )}
                  </td>

                  <td className="max-w-md px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold ${varianceMeta.badgeClass}`}
                      >
                        {varianceMeta.label}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">
                        Conf: {Math.round(entry.matchConfidence * 100)}%
                      </span>
                    </div>
                    <p className="mt-1.5 leading-relaxed text-slate-700">{entry.explanation}</p>
                    <p className="mt-1 text-[11px] font-medium text-blue-700">
                      Next: {entry.recommendedAction}
                    </p>
                  </td>

                  <td className="tabular-nums px-4 py-3.5 text-right font-semibold text-slate-800">
                    {formatNairaFromKobo(entry.expectedKobo)}
                  </td>

                  <td className="tabular-nums px-4 py-3.5 text-right font-semibold text-sky-700">
                    {formatNairaFromKobo(entry.settledKobo)}
                  </td>

                  <td className="tabular-nums px-4 py-3.5 text-right">
                    <div
                      className={`font-bold ${
                        entry.recoverableKobo > 0 ? 'text-amber-700' : 'text-slate-400'
                      }`}
                    >
                      {formatNairaFromKobo(entry.recoverableKobo)}
                    </div>
                    {entry.recoveredKobo > 0 && (
                      <div className="mt-0.5 text-[10px] font-bold text-blue-700">
                        +{formatNairaFromKobo(entry.recoveredKobo)} banked
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.label}
                    </span>
                    {entry.approvedBy && (
                      <div className="mt-1 text-[10px] text-slate-400">By {entry.approvedBy}</div>
                    )}
                  </td>

                  <td className="px-4 py-3.5 text-right">
                    <div className="flex flex-col items-end gap-1.5">
                      {entry.status === 'NEEDS_HITL_REVIEW' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onApproveHitl(entry.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200 transition hover:bg-rose-100 disabled:opacity-50"
                        >
                          <ShieldAlert className="h-3.5 w-3.5" />
                          Approve HITL Match
                        </button>
                      )}

                      {entry.status === 'APPEAL_READY' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onDispatchAppeal(entry.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 text-[11px] font-semibold text-blue-700 ring-1 ring-blue-200 transition hover:bg-blue-100 disabled:opacity-50"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Dispatch Appeal
                        </button>
                      )}

                      {(entry.status === 'APPEAL_SENT' || entry.status === 'APPEAL_READY') &&
                        entry.recoverableKobo > 0 && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onMarkRecovered(entry.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Confirm Cash Landed
                          </button>
                        )}

                      {entry.status === 'RECOVERED' && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700">
                          <Check className="h-3.5 w-3.5" />
                          Complete
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
