'use client';

import { AlertTriangle, Banknote, CheckCircle2, Coins, ShieldCheck } from 'lucide-react';
import type { PackAuditDto } from '@/lib/api-client';
import { formatNairaFromKobo } from '@/lib/format';

interface SummaryMetricsGridProps {
  audit: PackAuditDto;
}

export function SummaryMetricsGrid({ audit }: SummaryMetricsGridProps) {
  const feePct = (audit.tenant.recoveryFeeBps / 100).toFixed(1);

  const cards = [
    {
      label: 'Total Expected / Billed',
      value: formatNairaFromKobo(audit.totalExpectedKobo),
      sub: `${audit.totalObligations} audited obligations`,
      icon: <Banknote className="h-4 w-4 text-slate-500" />,
      accent: 'border-slate-200 bg-white',
      valueClass: 'text-slate-900',
    },
    {
      label: 'Verified Bank Credits',
      value: formatNairaFromKobo(audit.totalSettledKobo),
      sub: 'Confirmed on bank feed (excl. fake alerts)',
      icon: <ShieldCheck className="h-4 w-4 text-sky-600" />,
      accent: 'border-slate-200 bg-white',
      valueClass: 'text-sky-700',
    },
    {
      label: 'Recoverable Cash Leakage',
      value: formatNairaFromKobo(audit.totalRecoverableLeakageKobo),
      sub: `${audit.leakageRatePct}% trapped / short-paid leakage`,
      icon: <AlertTriangle className="h-4 w-4 text-amber-600" />,
      accent: 'border-amber-200 bg-amber-50/50',
      valueClass: 'text-amber-700',
    },
    {
      label: 'Cash Recovered via RecoupOS',
      value: formatNairaFromKobo(audit.totalRecoveredKobo),
      sub: `${audit.hitlQueueCount} item(s) awaiting HITL sign-off`,
      icon: <CheckCircle2 className="h-4 w-4 text-blue-600" />,
      accent: 'border-blue-200 bg-blue-50/50',
      valueClass: 'text-blue-700',
    },
    {
      label: `Projected GaaS Fee (${feePct}%)`,
      value: formatNairaFromKobo(audit.estimatedCommissionKobo),
      sub: '₦0 upfront · Paid only on verified recovery',
      icon: <Coins className="h-4 w-4 text-indigo-600" />,
      accent: 'border-indigo-200 bg-indigo-50/50',
      valueClass: 'text-indigo-700',
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map((card) => (
        <div key={card.label} className={`rounded-xl border p-4 shadow-sm ${card.accent}`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">{card.label}</span>
            {card.icon}
          </div>
          <div className={`tabular-nums mt-2 text-2xl font-bold tracking-tight ${card.valueClass}`}>
            {card.value}
          </div>
          <div className="mt-1.5 text-[11px] text-slate-500">{card.sub}</div>
        </div>
      ))}
    </section>
  );
}
