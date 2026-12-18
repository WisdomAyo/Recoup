export function formatNairaFromKobo(kobo: number, compact = false): string {
  const sign = kobo < 0 ? '-' : '';
  const absNaira = Math.abs(kobo) / 100;

  if (compact) {
    if (absNaira >= 1_000_000_000) return `${sign}₦${(absNaira / 1_000_000_000).toFixed(2)}B`;
    if (absNaira >= 1_000_000) return `${sign}₦${(absNaira / 1_000_000).toFixed(2)}M`;
    if (absNaira >= 1_000) return `${sign}₦${(absNaira / 1_000).toFixed(1)}k`;
  }

  return `${sign}₦${absNaira.toLocaleString('en-NG', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export function formatVarianceLabel(category: string): { label: string; badgeClass: string } {
  switch (category) {
    case 'EXACT_MATCH':
      return {
        label: 'Verified Match',
        badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
      };
    case 'FALSE_MISSING_AUTH':
      return {
        label: 'False Missing PA',
        badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
      };
    case 'SUSPECTED_FAKE_ALERT':
      return {
        label: 'Suspected Fake Alert',
        badgeClass: 'bg-red-500/20 text-red-200 border-red-500/40',
      };
    case 'SILENT_OMISSION':
      return {
        label: 'Silent Omission',
        badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
      };
    case 'UNJUSTIFIED_TARIFF_CUT':
      return {
        label: 'Tariff Haircut',
        badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
      };
    case 'UNBILLED_DETENTION_OR_DEPOSIT':
      return {
        label: 'Trapped Deposit / Detention',
        badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
      };
    case 'VENDOR_OVERBILLING':
      return {
        label: 'Vendor Overbilling',
        badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
      };
    case 'THIRD_PARTY_PARTIAL_TRANSFER':
      return {
        label: '3rd-Party Partial Pay',
        badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
      };
    case 'OVERDUE_CREDIT_ARREARS':
      return {
        label: 'Overdue Arrears',
        badgeClass: 'bg-amber-500/15 text-amber-200 border-amber-500/30',
      };
    case 'CLINICAL_OR_DOC_QUERY':
      return {
        label: 'Needs Doctor ICD-10',
        badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
      };
    default:
      return {
        label: 'Valid Exclusion',
        badgeClass: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
      };
  }
}

export function formatStatusBadge(status: string): { label: string; badgeClass: string } {
  switch (status) {
    case 'RECOVERED':
      return { label: 'Settled / Recovered', badgeClass: 'bg-emerald-500/20 text-emerald-300' };
    case 'APPEAL_SENT':
      return { label: 'Appeal Dispatched', badgeClass: 'bg-blue-500/20 text-blue-300' };
    case 'APPEAL_READY':
      return { label: 'Ready to Appeal', badgeClass: 'bg-amber-500/20 text-amber-300' };
    case 'NEEDS_HITL_REVIEW':
      return { label: 'HITL Review Required', badgeClass: 'bg-rose-500/20 text-rose-300' };
    case 'WRITTEN_OFF':
      return { label: 'Valid Write-Off', badgeClass: 'bg-slate-600/30 text-slate-400' };
    default:
      return { label: status, badgeClass: 'bg-slate-600/30 text-slate-300' };
  }
}
