import { resolveEntityMatches } from './entity-resolver.js';
import { computeCommissionKobo, computeVarianceKobo, sumKobo } from './kobo.js';
import type {
  AuditSummary,
  CaseStatus,
  Counterparty,
  CounterpartyLeakageSummary,
  EvidenceArtifact,
  IndustryPackDefinition,
  Obligation,
  ReconciliationEntry,
  RulebookItem,
  Settlement,
  Tenant,
} from './types.js';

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
export function runAdditiveReconciliation(input: ReconcileInput): AuditSummary {
  const {
    tenant,
    pack,
    counterparties,
    ruleItems,
    obligations,
    settlements,
    evidence,
    referenceDateIso = new Date().toISOString(),
  } = input;

  const counterpartyMap = new Map(counterparties.map((c) => [c.id, c]));
  const settlementMap = new Map(settlements.map((s) => [s.id, s]));

  const ruleMap = new Map<string, RulebookItem>();
  for (const item of ruleItems) {
    const scopedKey = `${item.counterpartyId ?? '*'}::${item.code.toUpperCase()}`;
    ruleMap.set(scopedKey, item);
  }

  const evidenceByObligation = new Map<string, EvidenceArtifact[]>();
  for (const artifact of evidence) {
    const list = evidenceByObligation.get(artifact.obligationId) ?? [];
    list.push(artifact);
    evidenceByObligation.set(artifact.obligationId, list);
  }

  const matchMap = resolveEntityMatches(obligations, settlements);
  const entries: ReconciliationEntry[] = [];

  for (const obligation of obligations) {
    const counterparty = counterpartyMap.get(obligation.counterpartyId);
    const match = matchMap.get(obligation.id);
    const settlement = match ? settlementMap.get(match.settlementId) : undefined;
    const settledKobo = settlement && settlement.bankVerified ? settlement.paidKobo : 0;
    const varianceKobo = computeVarianceKobo(obligation.expectedKobo, settledKobo);

    const ruleItem = obligation.ruleCode
      ? (ruleMap.get(`${obligation.counterpartyId}::${obligation.ruleCode.toUpperCase()}`) ??
        ruleMap.get(`*::${obligation.ruleCode.toUpperCase()}`))
      : undefined;

    const obEvidence = evidenceByObligation.get(obligation.id) ?? [];

    const classification = pack.classifyVariance({
      obligation,
      settlement,
      ruleItem,
      evidence: obEvidence,
      referenceDateIso,
      isThirdPartyPayer: match?.isThirdPartyPayer ?? false,
    });

    const matchConfidence = match ? match.confidence : settlement ? 0.5 : 1.0;
    const needsHumanReview =
      (match ? match.needsHumanReview : false) ||
      classification.category === 'CLINICAL_OR_DOC_QUERY' ||
      classification.category === 'SUSPECTED_FAKE_ALERT';

    let status: CaseStatus = 'OPEN';
    if (classification.category === 'EXACT_MATCH') {
      status = 'RECOVERED';
    } else if (classification.category === 'VALID_EXCLUSION_OR_COPAY') {
      status = 'WRITTEN_OFF';
    } else if (needsHumanReview) {
      status = 'NEEDS_HITL_REVIEW';
    } else if (classification.recoverableKobo > 0) {
      status = 'APPEAL_READY';
    }

    const estimatedCommissionKobo = computeCommissionKobo(
      classification.recoverableKobo,
      tenant.recoveryFeeBps,
    );

    entries.push({
      id: `rec_${obligation.id}`,
      tenantId: tenant.id,
      obligationId: obligation.id,
      settlementId: settlement?.id,
      counterpartyId: obligation.counterpartyId,
      counterpartyName: counterparty?.name ?? 'Unknown Counterparty',
      externalRef: obligation.externalRef,
      subjectName: obligation.subjectName,
      lineDescription: obligation.lineDescription,
      expectedKobo: obligation.expectedKobo,
      settledKobo,
      varianceKobo,
      recoverableKobo: classification.recoverableKobo,
      varianceCategory: classification.category,
      matchConfidence,
      needsHumanReview,
      isThirdPartyPayer: match?.isThirdPartyPayer ?? false,
      matchReasons: match?.reasons ?? ['No matching verified bank settlement received'],
      evidenceIds: obEvidence.map((e) => e.id),
      explanation: classification.explanation,
      recommendedAction: classification.recommendedAction,
      status,
      estimatedCommissionKobo,
      recoveredKobo: 0,
    });
  }

  // Build deterministic rollup summaries
  const totalExpectedKobo = sumKobo(entries.map((e) => e.expectedKobo));
  const totalSettledKobo = sumKobo(entries.map((e) => e.settledKobo));
  const totalVarianceKobo = computeVarianceKobo(totalExpectedKobo, totalSettledKobo);
  const totalRecoverableLeakageKobo = sumKobo(entries.map((e) => e.recoverableKobo));
  const totalValidWriteOffKobo = sumKobo(
    entries
      .filter((e) => e.varianceCategory === 'VALID_EXCLUSION_OR_COPAY')
      .map((e) => Math.max(0, e.varianceKobo)),
  );
  const totalRecoveredKobo = sumKobo(entries.map((e) => e.recoveredKobo));
  const estimatedCommissionKobo = computeCommissionKobo(
    totalRecoverableLeakageKobo,
    tenant.recoveryFeeBps,
  );
  const hitlQueueCount = entries.filter((e) => e.status === 'NEEDS_HITL_REVIEW').length;
  const leakageRatePct =
    totalExpectedKobo > 0
      ? Number(((totalRecoverableLeakageKobo / totalExpectedKobo) * 100).toFixed(1))
      : 0;

  // Group by Counterparty
  const byCounterpartyMap = new Map<string, CounterpartyLeakageSummary>();
  for (const entry of entries) {
    const cp = counterpartyMap.get(entry.counterpartyId);
    const existing = byCounterpartyMap.get(entry.counterpartyId);
    if (!existing) {
      byCounterpartyMap.set(entry.counterpartyId, {
        counterpartyId: entry.counterpartyId,
        counterpartyName: entry.counterpartyName,
        roleLabel: cp?.roleLabel ?? pack.counterpartyLabel,
        obligationCount: 1,
        expectedKobo: entry.expectedKobo,
        settledKobo: entry.settledKobo,
        recoverableLeakageKobo: entry.recoverableKobo,
        recoveredKobo: entry.recoveredKobo,
        reliabilityScore: cp?.reliabilityScore ?? 70,
      });
    } else {
      existing.obligationCount += 1;
      existing.expectedKobo = sumKobo([existing.expectedKobo, entry.expectedKobo]);
      existing.settledKobo = sumKobo([existing.settledKobo, entry.settledKobo]);
      existing.recoverableLeakageKobo = sumKobo([
        existing.recoverableLeakageKobo,
        entry.recoverableKobo,
      ]);
      existing.recoveredKobo = sumKobo([existing.recoveredKobo, entry.recoveredKobo]);
    }
  }

  const byCounterparty = Array.from(byCounterpartyMap.values()).sort(
    (a, b) => b.recoverableLeakageKobo - a.recoverableLeakageKobo,
  );

  return {
    tenantId: tenant.id,
    tenantName: tenant.name,
    packId: pack.id,
    totalObligations: entries.length,
    totalExpectedKobo,
    totalSettledKobo,
    totalVarianceKobo,
    totalRecoverableLeakageKobo,
    totalValidWriteOffKobo,
    totalRecoveredKobo,
    estimatedCommissionKobo,
    hitlQueueCount,
    leakageRatePct,
    byCounterparty,
    entries,
  };
}
