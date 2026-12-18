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
    <section className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-white">
            Leakage Breakdown by {counterpartyLabel}
          </h2>
          <p className="text-xs text-slate-400">
            Cross-industry payment reliability scores power Act 2 instant invoice financing.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {items.map((cp) => {
          const scoreColor =
            cp.reliabilityScore >= 80
              ? 'text-emerald-400'
              : cp.reliabilityScore >= 60
                ? 'text-amber-300'
                : 'text-rose-400';

          return (
            <div
              key={cp.counterpartyId}
              className="flex flex-col justify-between rounded-lg border border-slate-800 bg-slate-900/50 p-3.5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-white">{cp.counterpartyName}</div>
                    <div className="text-[11px] text-slate-400">
                      {cp.roleLabel} · {cp.obligationCount} item(s)
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase tracking-wider text-slate-500">
                      Score
                    </div>
                    <div className={`tabular-nums text-sm font-bold ${scoreColor}`}>
                      {cp.reliabilityScore}/100
                    </div>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-2.5 text-xs">
                  <div>
                    <div className="text-[10px] text-slate-500">Expected</div>
                    <div className="tabular-nums font-medium text-slate-200">
                      {formatNairaFromKobo(cp.expectedKobo, true)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500">Paid</div>
                    <div className="tabular-nums font-medium text-sky-300">
                      {formatNairaFromKobo(cp.settledKobo, true)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500">Recoverable</div>
                    <div className="tabular-nums font-semibold text-amber-300">
                      {formatNairaFromKobo(cp.recoverableLeakageKobo, true)}
                    </div>
                  </div>
                </div>
              </div>

              {cp.recoverableLeakageKobo > 0 && (
                <button
                  type="button"
                  onClick={() => onGenerateAppealPacket(cp.counterpartyId)}
                  className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20"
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
