export type IndustryPackId = 'healthcare_hmo' | 'wholesale_trade' | 'logistics_ports' | 'estates_facilities' | 'credit_mfb';
/** Monetary amounts are strictly integer kobo (₦1.00 = 100 kobo). Never float. */
export type Kobo = number;
export type VarianceCategory = 'EXACT_MATCH' | 'UNJUSTIFIED_TARIFF_CUT' | 'FALSE_MISSING_AUTH' | 'SILENT_OMISSION' | 'UNBILLED_DETENTION_OR_DEPOSIT' | 'VENDOR_OVERBILLING' | 'OVERDUE_CREDIT_ARREARS' | 'THIRD_PARTY_PARTIAL_TRANSFER' | 'SUSPECTED_FAKE_ALERT' | 'CLINICAL_OR_DOC_QUERY' | 'VALID_EXCLUSION_OR_COPAY';
export type CaseStatus = 'OPEN' | 'NEEDS_HITL_REVIEW' | 'APPEAL_READY' | 'APPEAL_SENT' | 'ESCALATED_REGULATOR' | 'RECOVERED' | 'WRITTEN_OFF';
export interface Tenant {
    id: string;
    name: string;
    packId: IndustryPackId;
    city: string;
    recoveryFeeBps: number;
    ongoingFeeBps: number;
    baseMonthlyFeeKobo: Kobo;
    regulatoryRegistrationId?: string;
    ndpaDpaSignedAt: string;
}
export interface Counterparty {
    id: string;
    tenantId: string;
    name: string;
    roleLabel: string;
    email?: string;
    whatsappPhone?: string;
    cutoffDayOfMonth?: number;
    avgPayoutDays: number;
    reliabilityScore: number;
}
export interface RulebookItem {
    id: string;
    tenantId: string;
    counterpartyId?: string;
    code: string;
    label: string;
    agreedPriceKobo: Kobo;
    requiresAuthProof: boolean;
    unit?: string;
    maxAllowedVariancePct?: number;
    metadata?: Record<string, string | number | boolean>;
}
export interface EvidenceArtifact {
    id: string;
    tenantId: string;
    obligationId: string;
    kind: 'PA_CODE' | 'WAYBILL_POD' | 'CONTAINER_EIR_TDO' | 'FUEL_RECEIPT' | 'BANK_ALERT' | 'CLINICAL_NOTE' | 'SIGNED_MANDATE' | 'METER_PHOTO' | 'VENDOR_QUOTE';
    referenceCode?: string;
    capturedAt: string;
    slaDeadlineAt?: string;
    slaBreached?: boolean;
    summary: string;
    channel: 'whatsapp' | 'email' | 'portal' | 'bank_feed';
}
export interface Obligation {
    id: string;
    tenantId: string;
    counterpartyId: string;
    externalRef: string;
    subjectName: string;
    lineDescription: string;
    ruleCode?: string;
    serviceDate: string;
    dueDate: string;
    expectedKobo: Kobo;
    authCode?: string;
    metadata?: Record<string, string | number | boolean>;
}
export interface Settlement {
    id: string;
    tenantId: string;
    counterpartyId?: string;
    externalRef?: string;
    payerName: string;
    narration: string;
    settledDate: string;
    paidKobo: Kobo;
    bankSessionId: string;
    bankVerified: boolean;
    remittanceReason?: string;
}
export interface EntityMatchResult {
    obligationId: string;
    settlementId: string;
    confidence: number;
    needsHumanReview: boolean;
    isThirdPartyPayer: boolean;
    reasons: string[];
}
export interface ReconciliationEntry {
    id: string;
    tenantId: string;
    obligationId: string;
    settlementId?: string;
    counterpartyId: string;
    counterpartyName: string;
    externalRef: string;
    subjectName: string;
    lineDescription: string;
    expectedKobo: Kobo;
    settledKobo: Kobo;
    varianceKobo: Kobo;
    recoverableKobo: Kobo;
    varianceCategory: VarianceCategory;
    matchConfidence: number;
    needsHumanReview: boolean;
    isThirdPartyPayer: boolean;
    matchReasons: string[];
    evidenceIds: string[];
    explanation: string;
    recommendedAction: string;
    status: CaseStatus;
    estimatedCommissionKobo: Kobo;
    approvedBy?: string;
    recoveredKobo: Kobo;
}
export interface CounterpartyLeakageSummary {
    counterpartyId: string;
    counterpartyName: string;
    roleLabel: string;
    obligationCount: number;
    expectedKobo: Kobo;
    settledKobo: Kobo;
    recoverableLeakageKobo: Kobo;
    recoveredKobo: Kobo;
    reliabilityScore: number;
}
export interface AuditSummary {
    tenantId: string;
    tenantName: string;
    packId: IndustryPackId;
    totalObligations: number;
    totalExpectedKobo: Kobo;
    totalSettledKobo: Kobo;
    totalVarianceKobo: Kobo;
    totalRecoverableLeakageKobo: Kobo;
    totalValidWriteOffKobo: Kobo;
    totalRecoveredKobo: Kobo;
    estimatedCommissionKobo: Kobo;
    hitlQueueCount: number;
    leakageRatePct: number;
    byCounterparty: CounterpartyLeakageSummary[];
    entries: ReconciliationEntry[];
}
export interface FakeAlertClaim {
    claimedAmountKobo: Kobo;
    claimedSenderName: string;
    claimedReference: string;
    claimedBank: string;
    claimedAtIso: string;
    channelNote?: string;
}
export interface FakeAlertCheckResult {
    verdict: 'VERIFIED_BANK_CREDIT' | 'SUSPECTED_FAKE_ALERT' | 'PENDING_NIP_SETTLEMENT';
    riskScore: number;
    matchedSettlementId?: string;
    flags: string[];
    recommendedAction: string;
}
export interface GuardrailCheckResult {
    allowed: boolean;
    violations: string[];
    sanitizedMessage?: string;
}
export interface AuditLogEntry {
    id: string;
    tenantId: string;
    actorType: 'agent' | 'human';
    actorName: string;
    action: string;
    entityType: string;
    entityId: string;
    timestamp: string;
    detail: string;
}
export interface PackVarianceContext {
    obligation: Obligation;
    settlement?: Settlement;
    ruleItem?: RulebookItem;
    evidence: EvidenceArtifact[];
    referenceDateIso: string;
    isThirdPartyPayer: boolean;
}
export interface PackVarianceClassification {
    category: VarianceCategory;
    recoverableKobo: Kobo;
    explanation: string;
    recommendedAction: string;
}
export interface IndustryPackDefinition {
    id: IndustryPackId;
    name: string;
    shortName: string;
    subdomain: string;
    tagline: string;
    targetBuyers: string;
    primaryChannels: string[];
    regulatorOrStandard: string;
    defaultRecoveryFeeBps: number;
    slaHours: number;
    accentColor: string;
    counterpartyLabel: string;
    obligationLabel: string;
    evidenceLabel: string;
    classifyVariance: (ctx: PackVarianceContext) => PackVarianceClassification;
    checkOutboundMessage?: (message: string, sendTimeIso: string) => GuardrailCheckResult;
    buildEscalationHeader: (tenant: Tenant, counterparty: Counterparty) => string;
}
//# sourceMappingURL=types.d.ts.map