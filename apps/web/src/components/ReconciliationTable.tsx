'use client';

import { Fragment, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Search,
  Send,
  ShieldAlert,
} from 'lucide-react';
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

type FilterKey = 'all' | 'actionable' | 'hitl' | 'settled';

export function ReconciliationTable({
  obligationLabel,
  entries,
  busyEntryId,
  onApproveHitl,
  onDispatchAppeal,
  onMarkRecovered,
}: ReconciliationTableProps) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = entries.filter((entry) => {
    if (filter === 'actionable' && entry.recoverableKobo <= 0) return false;
    if (filter === 'hitl' && entry.status !== 'NEEDS_HITL_REVIEW') return false;
    if (filter === 'settled' && entry.status !== 'RECOVERED') return false;

    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        entry.externalRef.toLowerCase().includes(q) ||
        entry.subjectName.toLowerCase().includes(q) ||
        entry.counterpartyName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 shadow-[0_2px_14px_-4px_rgba(15,23,42,0.05)] backdrop-blur-md">
      {/* Compact Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold text-slate-900">{obligationLabel}s</h2>
          <div className="inline-flex rounded-xl border border-slate-200/70 bg-slate-50/70 p-0.5">
            {(
              [
                { id: 'all', label: `All (${entries.length})` },
                { id: 'actionable', label: 'Leaking' },
                { id: 'hitl', label: 'Review' },
                { id: 'settled', label: 'Settled' },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`relative rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                    active ? 'text-sky-700' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="ledger-filter-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-white shadow-sm ring-1 ring-sky-200/70"
                    />
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative w-full sm:w-56">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ref or name..."
            className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-sky-300 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Sleek Table — Click any row to expand full forensic proof */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead className="border-b border-slate-100 bg-slate-50/60 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            <tr>
              <th className="w-8 px-3 py-3" />
              <th className="px-3 py-3">Reference</th>
              <th className="px-3 py-3">Issue</th>
              <th className="px-3 py-3 text-right">Expected</th>
              <th className="px-3 py-3 text-right">Paid</th>
              <th className="px-3 py-3 text-right">Recoverable</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((entry) => {
              const varianceMeta = formatVarianceLabel(entry.varianceCategory);
              const statusMeta = formatStatusBadge(entry.status);
              const isBusy = busyEntryId === entry.id;
              const isExpanded = expandedId === entry.id;

              return (
                <Fragment key={entry.id}>
                  <tr
                    onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                    className={`cursor-pointer transition ${
                      isExpanded ? 'bg-sky-50/40' : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <td className="px-3 py-3.5 text-slate-400">
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180 text-sky-500' : ''
                        }`}
                      />
                    </td>

                    <td className="px-3 py-3.5">
                      <div className="font-semibold text-slate-900">{entry.subjectName}</div>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400">
                        <span className="font-mono text-sky-600">{entry.externalRef}</span>
                        <span>·</span>
                        <span>{entry.counterpartyName}</span>
                      </div>
                    </td>

                    <td className="px-3 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${varianceMeta.badgeClass}`}
                      >
                        {varianceMeta.label}
                      </span>
                    </td>

                    <td className="tabular-nums px-3 py-3.5 text-right font-medium text-slate-600">
                      {formatNairaFromKobo(entry.expectedKobo)}
                    </td>

                    <td className="tabular-nums px-3 py-3.5 text-right font-medium text-slate-500">
                      {formatNairaFromKobo(entry.settledKobo)}
                    </td>

                    <td className="tabular-nums px-3 py-3.5 text-right">
                      <span
                        className={`font-bold ${
                          entry.recoverableKobo > 0 ? 'text-sky-600' : 'text-slate-300'
                        }`}
                      >
                        {formatNairaFromKobo(entry.recoverableKobo)}
                      </span>
                    </td>

                    <td className="px-3 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                    </td>

                    <td
                      className="px-5 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        {entry.status === 'NEEDS_HITL_REVIEW' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onApproveHitl(entry.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-600 ring-1 ring-rose-200/80 transition hover:bg-rose-100 disabled:opacity-50"
                          >
                            <ShieldAlert className="h-3 w-3" />
                            Approve
                          </button>
                        )}

                        {entry.status === 'APPEAL_READY' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onDispatchAppeal(entry.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1.5 text-[11px] font-semibold text-sky-700 ring-1 ring-sky-200/80 transition hover:bg-sky-100 disabled:opacity-50"
                          >
                            <Send className="h-3 w-3" />
                            Appeal
                          </button>
                        )}

                        {(entry.status === 'APPEAL_SENT' || entry.status === 'APPEAL_READY') &&
                          entry.recoverableKobo > 0 && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => onMarkRecovered(entry.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-sky-400 to-blue-400 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500 disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              Mark Paid
                            </button>
                          )}

                        {entry.status === 'RECOVERED' && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-600">
                            <Check className="h-3.5 w-3.5" />
                            Done
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>

                  {/* Smooth Expandable Forensic Detail Drawer */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <tr>
                        <td colSpan={8} className="bg-sky-50/25 p-0">
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="grid grid-cols-1 gap-4 border-t border-sky-100 px-10 py-4 md:grid-cols-3">
                              <div>
                                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                  Item & Confidence
                                </div>
                                <div className="mt-1 font-medium text-slate-800">
                                  {entry.lineDescription}
                                </div>
                                <div className="mt-1.5 flex flex-wrap gap-1.5">
                                  <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[10px] text-slate-600 ring-1 ring-slate-200">
                                    Match {Math.round(entry.matchConfidence * 100)}%
                                  </span>
                                  {entry.isThirdPartyPayer && (
                                    <span className="rounded-md bg-cyan-50 px-2 py-0.5 text-[10px] font-medium text-cyan-700">
                                      3rd-Party Bank Payer
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div>
                                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                  Forensic Finding
                                </div>
                                <p className="mt-1 leading-relaxed text-slate-600">
                                  {entry.explanation}
                                </p>
                              </div>

                              <div>
                                <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-500">
                                  Autonomous Next Step
                                </div>
                                <p className="mt-1 leading-relaxed font-medium text-slate-800">
                                  {entry.recommendedAction}
                                </p>
                              </div>
                            </div>
                          </motion.div>
                        </td>
                      </tr>
                    )}
                  </AnimatePresence>
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
