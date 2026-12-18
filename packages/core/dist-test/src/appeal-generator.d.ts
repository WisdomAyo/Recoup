import type { AuditSummary, Counterparty, IndustryPackDefinition, ReconciliationEntry, Tenant } from './types.js';
/**
 * Generates the 2-Page Executive Leakage Report handed to a Nigerian MD / CMD / CEO
 * to close the ₦0-upfront outcome-based GaaS mandate on the spot.
 */
export declare function buildExecutiveLeakageReport(tenant: Tenant, pack: IndustryPackDefinition, summary: AuditSummary, generatedAtIso?: string): string;
/**
 * Generates an itemized, evidence-backed Formal Appeal / Demand / Escalation Letter
 * targeted at a specific counterparty (HMO, Shipping Line, Distributor, Resident, Borrower).
 */
export declare function buildCounterpartyAppealPacket(tenant: Tenant, pack: IndustryPackDefinition, counterparty: Counterparty, entries: readonly ReconciliationEntry[], generatedAtIso?: string): {
    subject: string;
    recipientName: string;
    recipientEmail?: string;
    recipientWhatsApp?: string;
    totalDisputedKobo: number;
    body: string;
};
//# sourceMappingURL=appeal-generator.d.ts.map