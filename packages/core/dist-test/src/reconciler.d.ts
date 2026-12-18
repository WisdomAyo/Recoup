import type { AuditSummary, Counterparty, EvidenceArtifact, IndustryPackDefinition, Obligation, RulebookItem, Settlement, Tenant } from './types.js';
export interface ReconcileInput {
    tenant: Tenant;
    pack: IndustryPackDefinition;
    counterparties: readonly Counterparty[];
    ruleItems: readonly RulebookItem[];
    obligations: readonly Obligation[];
    settlements: readonly Settlement[];
    evidence: readonly EvidenceArtifact[];
    referenceDateIso?: string;
}
/**
 * Universal Additive Reconciliation Engine (80% Shared Core)
 * ----------------------------------------------------------
 * - Matches messy settlements / bank credits to obligations via multi-signal resolution.
 * - Delegates vertical nuance to the active IndustryPack's deterministic rules.
 * - Calculates all variances & GaaS commission strictly in integer kobo.
 * - Never overwrites original obligation expected amounts.
 */
export declare function runAdditiveReconciliation(input: ReconcileInput): AuditSummary;
//# sourceMappingURL=reconciler.d.ts.map