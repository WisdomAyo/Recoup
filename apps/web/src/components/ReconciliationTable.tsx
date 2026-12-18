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
    <section className="overflow-hidden rounded-xl border border-slate-800/80 bg-[#0b1120]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-4 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-white">
            Additive Reconciliation Ledger — {obligationLabel}s
          </h2>
          <p className="text-xs text-slate-400">
            Deterministic integer-kobo arithmetic · Original amounts are never overwritten.
          </p>
        </div>
        <span className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300">
          Auto-Match Threshold: ≥ 88% Confidence
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] text-left text-xs">
          <thead className="border-b border-slate-800/80 bg-slate-900/60 text-[11px] uppercase tracking-wider text-slate-400">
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
          <tbody className="divide-y divide-slate-800/70">
            {entries.map((entry) => {
              const varianceMeta = formatVarianceLabel(entry.varianceCategory);
              const statusMeta = formatStatusBadge(entry.status);
              const isBusy = busyEntryId === entry.id;

              return (
                <tr key={entry.id} className="align-top transition hover:bg-slate-900/40">
                  <td className="px-4 py-3.5">
                    <div className="font-mono text-[11px] font-semibold text-emerald-400">
                      {entry.externalRef}
                    </div>
                    <div className="mt-0.5 font-semibold text-white">{entry.subjectName}</div>
                    <div className="text-[11px] text-slate-400">{entry.counterpartyName}</div>
                    <div className="mt-1 text-[11px] text-slate-500">{entry.lineDescription}</div>
                    {entry.isThirdPartyPayer && (
                      <span className="mt-1.5 inline-block rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-medium text-cyan-300">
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
                      <span className="font-mono text-[10px] text-slate-400">
                        Conf: {Math.round(entry.matchConfidence * 100)}%
                      </span>
                    </div>
                    <p className="mt-1.5 leading-relaxed text-slate-300">{entry.explanation}</p>
                    <p className="mt-1 text-[11px] text-emerald-300/90">
                      Next: {entry.recommendedAction}
                    </p>
                  </td>

                  <td className="tabular-nums px-4 py-3.5 text-right font-medium text-slate-200">
                    {formatNairaFromKobo(entry.expectedKobo)}
                  </td>

                  <td className="tabular-nums px-4 py-3.5 text-right font-medium text-sky-300">
                    {formatNairaFromKobo(entry.settledKobo)}
                  </td>

                  <td className="tabular-nums px-4 py-3.5 text-right">
                    <div
                      className={`font-bold ${
                        entry.recoverableKobo > 0 ? 'text-amber-300' : 'text-slate-500'
                      }`}
                    >
                      {formatNairaFromKobo(entry.recoverableKobo)}
                    </div>
                    {entry.recoveredKobo > 0 && (
                      <div className="mt-0.5 text-[10px] font-semibold text-emerald-400">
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
                      <div className="mt-1 text-[10px] text-slate-500">By {entry.approvedBy}</div>
                    )}
                  </td>

                  <td className="px-4 py-3.5 text-right">
                    <div className="flex flex-col items-end gap-1.5">
                      {entry.status === 'NEEDS_HITL_REVIEW' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onApproveHitl(entry.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-500/20 px-2.5 py-1.5 text-[11px] font-semibold text-rose-200 ring-1 ring-rose-500/40 transition hover:bg-rose-500/30 disabled:opacity-50"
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
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 px-2.5 py-1.5 text-[11px] font-semibold text-amber-200 ring-1 ring-amber-500/40 transition hover:bg-amber-500/30 disabled:opacity-50"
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
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-200 ring-1 ring-emerald-500/40 transition hover:bg-emerald-500/30 disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Confirm Cash Landed
                          </button>
                        )}

                      {entry.status === 'RECOVERED' && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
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
