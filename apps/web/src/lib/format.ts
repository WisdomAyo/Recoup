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
        label: 'Verified',
        badgeClass: 'bg-sky-50 text-sky-700 border-sky-200/80',
      };
    case 'FALSE_MISSING_AUTH':
      return {
        label: 'False Missing PA',
        badgeClass: 'bg-rose-50 text-rose-600 border-rose-200/80',
      };
    case 'SUSPECTED_FAKE_ALERT':
      return {
        label: 'Fake Alert',
        badgeClass: 'bg-red-50 text-red-600 border-red-200/80',
      };
    case 'SILENT_OMISSION':
      return {
        label: 'Omitted',
        badgeClass: 'bg-amber-50 text-amber-700 border-amber-200/80',
      };
    case 'UNJUSTIFIED_TARIFF_CUT':
      return {
        label: 'Tariff Cut',
        badgeClass: 'bg-orange-50 text-orange-700 border-orange-200/80',
      };
    case 'UNBILLED_DETENTION_OR_DEPOSIT':
      return {
        label: 'Trapped Deposit',
        badgeClass: 'bg-sky-50 text-sky-700 border-sky-200/80',
      };
    case 'VENDOR_OVERBILLING':
      return {
        label: 'Vendor Inflated',
        badgeClass: 'bg-violet-50 text-violet-700 border-violet-200/80',
      };
    case 'THIRD_PARTY_PARTIAL_TRANSFER':
      return {
        label: '3rd-Party Part Pay',
        badgeClass: 'bg-cyan-50 text-cyan-700 border-cyan-200/80',
      };
    case 'OVERDUE_CREDIT_ARREARS':
      return {
        label: 'Overdue',
        badgeClass: 'bg-amber-50 text-amber-700 border-amber-200/80',
      };
    case 'CLINICAL_OR_DOC_QUERY':
      return {
        label: 'ICD-10 Query',
        badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
      };
    default:
      return {
        label: 'Exclusion',
        badgeClass: 'bg-slate-100 text-slate-600 border-slate-200/80',
      };
  }
}

export function formatStatusBadge(status: string): { label: string; badgeClass: string } {
  switch (status) {
    case 'RECOVERED':
      return { label: 'Settled', badgeClass: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/80' };
    case 'APPEAL_SENT':
      return { label: 'Appeal Sent', badgeClass: 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/80' };
    case 'APPEAL_READY':
      return { label: 'Ready', badgeClass: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/80' };
    case 'NEEDS_HITL_REVIEW':
      return { label: 'Review', badgeClass: 'bg-rose-50 text-rose-600 ring-1 ring-rose-200/80' };
    case 'WRITTEN_OFF':
      return { label: 'Written Off', badgeClass: 'bg-slate-100 text-slate-500 ring-1 ring-slate-200/80' };
    default:
      return { label: status, badgeClass: 'bg-slate-100 text-slate-600' };
  }
}
