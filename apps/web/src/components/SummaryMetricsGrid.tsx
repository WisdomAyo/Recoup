'use client';

import type { PackAuditDto } from '@/lib/api-client';
import { AnimatedNaira, StaggerCard, StaggerGrid } from './MotionPrimitives';

interface SummaryMetricsGridProps {
  audit: PackAuditDto;
}

export function SummaryMetricsGrid({ audit }: SummaryMetricsGridProps) {
  const feePct = (audit.tenant.recoveryFeeBps / 100).toFixed(0);

  const cards = [
    {
      label: 'Expected',
      kobo: audit.totalExpectedKobo,
      tag: `${audit.totalObligations} items`,
      valCls: 'text-slate-900',
    },
    {
      label: 'Bank Verified',
      kobo: audit.totalSettledKobo,
      tag: 'Confirmed',
      valCls: 'text-slate-700',
    },
    {
      label: 'Trapped Leakage',
      kobo: audit.totalRecoverableLeakageKobo,
      tag: `${audit.leakageRatePct}%`,
      valCls: 'text-sky-600',
    },
    {
      label: 'Recovered',
      kobo: audit.totalRecoveredKobo,
      tag: audit.hitlQueueCount > 0 ? `${audit.hitlQueueCount} review` : 'Clear',
      valCls: 'text-slate-900',
    },
    {
      label: `GaaS Fee (${feePct}%)`,
      kobo: audit.estimatedCommissionKobo,
      tag: '₦0 upfront',
      valCls: 'text-blue-500',
    },
  ];

  return (
    <StaggerGrid className="grid grid-cols-2 gap-3.5 xl:grid-cols-5">
      {cards.map((card) => (
        <StaggerCard
          key={card.label}
          className="rounded-2xl border border-slate-200/70 bg-white/90 p-4 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.05)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-400">{card.label}</span>
            <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-600">
              {card.tag}
            </span>
          </div>
          <div className={`mt-2.5 text-xl font-bold tracking-tight ${card.valCls}`}>
            <AnimatedNaira kobo={card.kobo} />
          </div>
        </StaggerCard>
      ))}
    </StaggerGrid>
  );
}
