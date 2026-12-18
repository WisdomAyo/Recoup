'use client';

import { FileText } from 'lucide-react';
import type { CounterpartySummaryDto } from '@/lib/api-client';
import { formatNairaFromKobo } from '@/lib/format';
import { AnimatedProgressBar, StaggerCard, StaggerGrid } from './MotionPrimitives';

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
    <section className="space-y-3">
      <h2 className="text-sm font-semibold text-slate-800">By {counterpartyLabel}</h2>

      <StaggerGrid className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
        {items.map((cp) => (
          <StaggerCard
            key={cp.counterpartyId}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/70 bg-white/90 p-4 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.05)]"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-slate-900">{cp.counterpartyName}</div>
                  <div className="text-[11px] text-slate-400">
                    {cp.obligationCount} items · Score {cp.reliabilityScore}/100
                  </div>
                </div>
                <span className="tabular-nums text-sm font-bold text-sky-600">
                  {formatNairaFromKobo(cp.recoverableLeakageKobo, true)}
                </span>
              </div>

              <div className="mt-3">
                <AnimatedProgressBar
                  pct={cp.reliabilityScore}
                  className={
                    cp.reliabilityScore >= 80
                      ? 'bg-gradient-to-r from-sky-300 to-sky-500'
                      : cp.reliabilityScore >= 60
                        ? 'bg-gradient-to-r from-amber-300 to-amber-400'
                        : 'bg-gradient-to-r from-rose-300 to-rose-400'
                  }
                />
              </div>
            </div>

            {cp.recoverableLeakageKobo > 0 && (
              <button
                type="button"
                onClick={() => onGenerateAppealPacket(cp.counterpartyId)}
                className="mt-3.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-sky-50 px-3 py-2 text-[11px] font-semibold text-sky-700 transition hover:bg-sky-100"
              >
                <FileText className="h-3.5 w-3.5" />
                Draft Appeal Packet
              </button>
            )}
          </StaggerCard>
        ))}
      </StaggerGrid>
    </section>
  );
}
