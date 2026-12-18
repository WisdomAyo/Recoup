'use client';

import { FileText } from 'lucide-react';
import type { CounterpartySummaryDto } from '@/lib/api-client';
import { formatNairaFromKobo } from '@/lib/format';

interface CounterpartyPanelProps {
  counterpartyLabel: string;
  items: CounterpartySummaryDto[];
  onGenerateAppealPacket: (counterpartyId: string) => void;
}

export function CounterpartyPanel({
  counterpartyLabel,
  items,
  onGenerateAppealPacket,
}: CounterpartyPanelProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Leakage Breakdown by {counterpartyLabel}
          </h2>
          <p className="text-xs text-slate-500">
            Cross-industry payment reliability scores power Act 2 instant invoice financing.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {items.map((cp) => {
          const scoreColor =
            cp.reliabilityScore >= 80
              ? 'text-blue-700'
              : cp.reliabilityScore >= 60
                ? 'text-amber-600'
                : 'text-rose-600';

          return (
            <div
              key={cp.counterpartyId}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {cp.counterpartyName}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {cp.roleLabel} · {cp.obligationCount} item(s)
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">Score</div>
                    <div className={`tabular-nums text-sm font-bold ${scoreColor}`}>
                      {cp.reliabilityScore}/100
                    </div>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-200/80 pt-2.5 text-xs">
                  <div>
                    <div className="text-[10px] text-slate-400">Expected</div>
                    <div className="tabular-nums font-semibold text-slate-800">
                      {formatNairaFromKobo(cp.expectedKobo, true)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Paid</div>
                    <div className="tabular-nums font-semibold text-sky-700">
                      {formatNairaFromKobo(cp.settledKobo, true)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Recoverable</div>
                    <div className="tabular-nums font-bold text-amber-700">
                      {formatNairaFromKobo(cp.recoverableLeakageKobo, true)}
                    </div>
                  </div>
                </div>
              </div>

              {cp.recoverableLeakageKobo > 0 && (
                <button
                  type="button"
                  onClick={() => onGenerateAppealPacket(cp.counterpartyId)}
                  className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Generate Appeal / Demand Packet
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
