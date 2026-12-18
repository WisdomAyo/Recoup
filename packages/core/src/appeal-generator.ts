import { formatNaira, sumKobo } from './kobo.js';
import type {
  AuditSummary,
  Counterparty,
  IndustryPackDefinition,
  ReconciliationEntry,
  Tenant,
} from './types.js';

/**
 * Generates the 2-Page Executive Leakage Report handed to a Nigerian MD / CMD / CEO
 * to close the ₦0-upfront outcome-based GaaS mandate on the spot.
 */
export function buildExecutiveLeakageReport(
  tenant: Tenant,
  pack: IndustryPackDefinition,
  summary: AuditSummary,
  generatedAtIso: string = new Date().toISOString(),
): string {
  const feePct = (tenant.recoveryFeeBps / 100).toFixed(1);
  const topLeaks = summary.entries
    .filter((e) => e.recoverableKobo > 0)
    .sort((a, b) => b.recoverableKobo - a.recoverableKobo)
    .slice(0, 8);

  const lines: string[] = [
    `====================================================================`,
    `RECOUPOS — EXECUTIVE REVENUE LEAKAGE & RECOVERY AUDIT`,
    `====================================================================`,
    `Client Organization : ${tenant.name} (${tenant.city})`,
    `Industry Pack       : ${pack.name}`,
    `Regulatory Standard : ${pack.regulatorOrStandard}`,
    `Audit Date          : ${generatedAtIso.slice(0, 10)}`,
    `--------------------------------------------------------------------`,
    `1. HEADLINE FINANCIAL FINDINGS`,
    `--------------------------------------------------------------------`,
    `Total Audited Obligations    : ${summary.totalObligations} line items`,
    `Total Expected / Billed      : ${formatNaira(summary.totalExpectedKobo)}`,
    `Verified Bank Settlements    : ${formatNaira(summary.totalSettledKobo)}`,
    `Confirmed Recoverable Leak   : ${formatNaira(summary.totalRecoverableLeakageKobo)} (${summary.leakageRatePct}% leakage)`,
    `Valid Write-Offs / Co-Pays   : ${formatNaira(summary.totalValidWriteOffKobo)}`,
    `Items Needing Quick Sign-Off : ${summary.hitlQueueCount}`,
    ``,
    `Outcome-Based Fee (${feePct}% only on verified cash landed in bank):`,
    `  -> Upfront Cost to ${tenant.name}: ₦0`,
    `  -> Projected Net Cash Returned to Client: ${formatNaira(summary.totalRecoverableLeakageKobo - summary.estimatedCommissionKobo)}`,
    `  -> Projected RecoupOS Outcome Fee:        ${formatNaira(summary.estimatedCommissionKobo)}`,
    ``,
    `--------------------------------------------------------------------`,
    `2. LEAKAGE BY ${pack.counterpartyLabel.toUpperCase()}`,
    `--------------------------------------------------------------------`,
  ];

  for (const cp of summary.byCounterparty) {
    lines.push(
      `- ${cp.counterpartyName} | Billed: ${formatNaira(cp.expectedKobo)} | Paid: ${formatNaira(cp.settledKobo)} | Recoverable: ${formatNaira(cp.recoverableLeakageKobo)} (Reliability: ${cp.reliabilityScore}/100)`,
    );
  }

  lines.push(
    ``,
    `--------------------------------------------------------------------`,
    `3. ITEMIZED HIGH-PRIORITY RECOVERY TARGETS`,
    `--------------------------------------------------------------------`,
  );

  for (const item of topLeaks) {
    lines.push(
      `[${item.externalRef}] ${item.subjectName} — ${item.lineDescription}`,
      `   Category    : ${item.varianceCategory}`,
      `   Recoverable : ${formatNaira(item.recoverableKobo)} (Expected ${formatNaira(item.expectedKobo)}, Verified Paid ${formatNaira(item.settledKobo)})`,
      `   Finding     : ${item.explanation}`,
      `   Action      : ${item.recommendedAction}`,
      ``,
    );
  }

  lines.push(
    `====================================================================`,
    `Prepared autonomously by RecoupOS (${pack.subdomain}) under NDPA 2023`,
    `====================================================================`,
  );

  return lines.join('\n');
}

/**
 * Generates an itemized, evidence-backed Formal Appeal / Demand / Escalation Letter
 * targeted at a specific counterparty (HMO, Shipping Line, Distributor, Resident, Borrower).
 */
export function buildCounterpartyAppealPacket(
  tenant: Tenant,
  pack: IndustryPackDefinition,
  counterparty: Counterparty,
  entries: readonly ReconciliationEntry[],
  generatedAtIso: string = new Date().toISOString(),
): {
  subject: string;
  recipientName: string;
  recipientEmail?: string;
  recipientWhatsApp?: string;
  totalDisputedKobo: number;
  body: string;
} {
  const disputed = entries.filter(
    (e) => e.counterpartyId === counterparty.id && e.recoverableKobo > 0,
  );
  const totalDisputedKobo = sumKobo(disputed.map((e) => e.recoverableKobo));
  const header = pack.buildEscalationHeader(tenant, counterparty);

  const lines: string[] = [
    header,
    `Date: ${generatedAtIso.slice(0, 10)}`,
    `To: ${counterparty.name} (${counterparty.roleLabel})`,
    `From: ${tenant.name} (via RecoupOS Authorized Recovery Desk)`,
    `Total Verified Shortfall / Balance Due: ${formatNaira(totalDisputedKobo)}`,
    ``,
    `Dear ${counterparty.name} Accounts & Settlement Team,`,
    ``,
    `Following our automated line-by-line reconciliation against agreed terms and verified bank credit records, we hereby submit formal notice and supporting documentation for ${disputed.length} outstanding item(s) totaling ${formatNaira(totalDisputedKobo)}:`,
    ``,
  ];

  disputed.forEach((item, idx) => {
    lines.push(
      `${idx + 1}. Ref: ${item.externalRef} | Subject: ${item.subjectName}`,
      `   Item        : ${item.lineDescription}`,
      `   Expected    : ${formatNaira(item.expectedKobo)} | Verified Paid: ${formatNaira(item.settledKobo)} | Balance Due: ${formatNaira(item.recoverableKobo)}`,
      `   Basis       : ${item.explanation}`,
      `   Requested   : ${item.recommendedAction}`,
      ``,
    );
  });

  lines.push(
    `Please remit the reconciled balance of ${formatNaira(totalDisputedKobo)} or provide itemized contractual justification within ${Math.max(3, Math.round(pack.slaHours / 24) || 7)} business days to avoid formal escalation under ${pack.regulatorOrStandard}.`,
    ``,
    `Signed,`,
    `Authorized Revenue Recovery Desk — ${tenant.name}`,
    `Powered by RecoupOS (${pack.subdomain})`,
  );

  return {
    subject: `Formal Reconciliation & Recovery Notice — ${tenant.name} vs ${counterparty.name} (${formatNaira(totalDisputedKobo)})`,
    recipientName: counterparty.name,
    recipientEmail: counterparty.email,
    recipientWhatsApp: counterparty.whatsappPhone,
    totalDisputedKobo,
    body: lines.join('\n'),
  };
}
