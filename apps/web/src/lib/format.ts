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
        badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
      };
    case 'FALSE_MISSING_AUTH':
      return {
        label: 'False Missing PA',
        badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
      };
    case 'SUSPECTED_FAKE_ALERT':
      return {
        label: 'Suspected Fake Alert',
        badgeClass: 'bg-red-50 text-red-700 border-red-300',
      };
    case 'SILENT_OMISSION':
      return {
        label: 'Silent Omission',
        badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
      };
    case 'UNJUSTIFIED_TARIFF_CUT':
      return {
        label: 'Tariff Haircut',
        badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
      };
    case 'UNBILLED_DETENTION_OR_DEPOSIT':
      return {
        label: 'Trapped Deposit / Detention',
        badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
      };
    case 'VENDOR_OVERBILLING':
      return {
        label: 'Vendor Overbilling',
        badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
      };
    case 'THIRD_PARTY_PARTIAL_TRANSFER':
      return {
        label: '3rd-Party Partial Pay',
        badgeClass: 'bg-cyan-50 text-cyan-800 border-cyan-200',
      };
    case 'OVERDUE_CREDIT_ARREARS':
      return {
        label: 'Overdue Arrears',
        badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
      };
    case 'CLINICAL_OR_DOC_QUERY':
      return {
        label: 'Needs Doctor ICD-10',
        badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      };
    default:
      return {
        label: 'Valid Exclusion',
        badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
      };
  }
}

export function formatStatusBadge(status: string): { label: string; badgeClass: string } {
  switch (status) {
    case 'RECOVERED':
      return { label: 'Settled / Recovered', badgeClass: 'bg-blue-100 text-blue-800' };
    case 'APPEAL_SENT':
      return { label: 'Appeal Dispatched', badgeClass: 'bg-indigo-100 text-indigo-800' };
    case 'APPEAL_READY':
      return { label: 'Ready to Appeal', badgeClass: 'bg-amber-100 text-amber-800' };
    case 'NEEDS_HITL_REVIEW':
      return { label: 'HITL Review Required', badgeClass: 'bg-rose-100 text-rose-800' };
    case 'WRITTEN_OFF':
      return { label: 'Valid Write-Off', badgeClass: 'bg-slate-100 text-slate-600' };
    default:
      return { label: status, badgeClass: 'bg-slate-100 text-slate-700' };
  }
}
