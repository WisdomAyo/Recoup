export type IndustryPackId =
  | 'healthcare_hmo'
  | 'wholesale_trade'
  | 'logistics_ports'
  | 'estates_facilities'
  | 'credit_mfb';

export type UserRole = 'OPERATOR' | 'CLIENT_OWNER';

export interface AuthUserDto {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  packId?: IndustryPackId;
  tenantId?: string;
  lastLoginAt?: string;
}

export interface AuthResponseDto {
  user: AuthUserDto;
  token: string;
  expiresAt: string;
}

export interface PortfolioPackCard {
  packId: IndustryPackId;
  name: string;
  shortName: string;
  subdomain: string;
  accentColor: string;
  tenantName: string;
  city: string;
  leakageRatePct: number;
  recoverableLeakageKobo: number;
  recoveredKobo: number;
  estimatedCommissionKobo: number;
  hitlQueueCount: number;
}

export interface PortfolioOverview {
  totalExpectedKobo: number;
  totalSettledKobo: number;
  totalRecoverableLeakageKobo: number;
  totalRecoveredKobo: number;
  totalProjectedCommissionKobo: number;
  totalHitlPending: number;
  packs: PortfolioPackCard[];
}

export interface ReconciliationEntryDto {
  id: string;
  obligationId: string;
  counterpartyId: string;
  counterpartyName: string;
  externalRef: string;
  subjectName: string;
  lineDescription: string;
  expectedKobo: number;
  settledKobo: number;
  varianceKobo: number;
  recoverableKobo: number;
  varianceCategory: string;
  matchConfidence: number;
  needsHumanReview: boolean;
  isThirdPartyPayer: boolean;
  matchReasons: string[];
  explanation: string;
  recommendedAction: string;
  status: string;
  estimatedCommissionKobo: number;
  approvedBy?: string;
  recoveredKobo: number;
}

export interface CounterpartySummaryDto {
  counterpartyId: string;
  counterpartyName: string;
  roleLabel: string;
  obligationCount: number;
  expectedKobo: number;
  settledKobo: number;
  recoverableLeakageKobo: number;
  recoveredKobo: number;
  reliabilityScore: number;
}

export interface AuditLogDto {
  id: string;
  actorType: 'agent' | 'human';
  actorName: string;
  action: string;
  entityType: string;
  entityId: string;
  timestamp: string;
  detail: string;
}

export interface PackAuditDto {
  tenantId: string;
  tenantName: string;
  packId: IndustryPackId;
  totalObligations: number;
  totalExpectedKobo: number;
  totalSettledKobo: number;
  totalVarianceKobo: number;
  totalRecoverableLeakageKobo: number;
  totalValidWriteOffKobo: number;
  totalRecoveredKobo: number;
  estimatedCommissionKobo: number;
  hitlQueueCount: number;
  leakageRatePct: number;
  byCounterparty: CounterpartySummaryDto[];
  entries: ReconciliationEntryDto[];
  pack: {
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
  };
  tenant: {
    id: string;
    name: string;
    city: string;
    recoveryFeeBps: number;
    regulatoryRegistrationId?: string;
  };
  auditLogs: AuditLogDto[];
}

export interface WhatsAppSimResult {
  extracted: {
    source: string;
    intent: string;
    referenceCode?: string;
    amountKobo?: number;
    summary: string;
    suggestedReply: string;
    detectedLanguage: string;
  };
  guardrailCheck: {
    allowed: boolean;
    violations: string[];
  };
  slaCountdown?: {
    deadlineIso: string;
    breached: boolean;
    minutesRemaining: number;
    recommendation: string;
  };
  dispatchedReply: string;
  loggedAuditId: string;
}

export interface FakeAlertResult {
  verdict: 'VERIFIED_BANK_CREDIT' | 'SUSPECTED_FAKE_ALERT' | 'PENDING_NIP_SETTLEMENT';
  riskScore: number;
  matchedSettlementId?: string;
  flags: string[];
  recommendedAction: string;
}

export interface SystemStatusDto {
  service: string;
  environment: string;
  port: number;
  uptimeSeconds: number;
  storageDriver: 'postgresql' | 'json-fallback';
  database: {
    driver: 'postgresql' | 'json-fallback';
    connected: boolean;
    latencyMs: number;
    pool?: { total: number; idle: number; waiting: number; max: number };
    error?: string;
  };
  cache: {
    entries: number;
    hits: number;
    misses: number;
    invalidations: number;
    hitRatePct: number;
  };
  memoryMb: {
    rss: number;
    heapUsed: number;
  };
  integrations: {
    geminiZdr: { connected: boolean; model: string; retentionMode: string };
    whatsappCloud: {
      connected: boolean;
      webhookVerifyReady: boolean;
      signatureVerificationActive?: boolean;
    };
    monoBankFeed: { connected: boolean; mode: string };
    paystackDirectDebit: { connected: boolean; mode: string };
  };
  ndpaCompliance: {
    encryptionAtRest: string;
    arithmeticMode: string;
    auditLedgerMode: string;
    fccpcContactWindow: string;
  };
}

export type AuditLeadStatus = 'NEW' | 'AUDIT_IN_PROGRESS' | 'REPORT_SENT';

export interface AuditLeadDto {
  id: string;
  companyName: string;
  contactName: string;
  whatsappPhone: string;
  email: string;
  packId: IndustryPackId;
  city: string;
  estimatedMonthlyVolumeM: number;
  notes?: string;
  status: AuditLeadStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface UploadedAuditFileResult {
  extraction: {
    fileName: string;
    fileType: 'xlsx' | 'csv' | 'pdf' | 'image';
    extractor: 'sheetjs-deterministic' | 'gemini-4-hydrogen-multimodal';
    detectedColumns?: string[];
    rows: Array<{
      ref: string;
      subject: string;
      description: string;
      expectedNaira: number;
      paidNaira: number;
      reason: string;
      bankVerified: boolean;
      authCode?: string;
    }>;
  };
  importedCount: number;
  audit: PackAuditDto;
}

export interface FccpcCheckResult {
  allowed: boolean;
  violations: string[];
  sanitizedMessage?: string;
}

export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4010';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}/api/v1${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new ApiClientError(res.status, body.error || `API request failed (${res.status})`);
  }

  return res.json() as Promise<T>;
}

export const apiClient = {
  // Authentication & Sessions
  me: () => request<{ authenticated: boolean; user: AuthUserDto | null }>('/auth/me'),
  login: (email: string, password: string) =>
    request<AuthResponseDto>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (payload: {
    email: string;
    password: string;
    fullName: string;
    packId: IndustryPackId;
  }) =>
    request<AuthResponseDto>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  logout: () => request<{ ok: boolean }>('/auth/logout', { method: 'POST' }),
  logoutAll: () => request<{ ok: boolean }>('/auth/logout-all', { method: 'POST' }),

  // Portfolio & Pack Audits
  getPortfolio: () => request<PortfolioOverview>('/portfolio'),
  getPackAudit: (packId: IndustryPackId) => request<PackAuditDto>(`/packs/${packId}/audit`),
  ingestCsv: (packId: IndustryPackId, csvText: string, counterpartyId?: string) =>
    request<{ importedCount: number; audit: PackAuditDto }>(`/packs/${packId}/audit/csv`, {
      method: 'POST',
      body: JSON.stringify({ csvText, counterpartyId }),
    }),
  uploadAuditFile: async (
    packId: IndustryPackId,
    file: File,
    counterpartyId?: string,
  ): Promise<UploadedAuditFileResult> => {
    const form = new FormData();
    form.append('file', file);
    if (counterpartyId) form.append('counterpartyId', counterpartyId);

    const res = await fetch(`${API_BASE}/api/v1/packs/${packId}/audit/file`, {
      method: 'POST',
      credentials: 'include',
      body: form,
    });

    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      throw new ApiClientError(res.status, body.error || `File upload failed (${res.status})`);
    }

    return res.json() as Promise<UploadedAuditFileResult>;
  },
  getSampleXlsxUrl: (packId: IndustryPackId) =>
    `${API_BASE}/api/v1/packs/${packId}/audit/sample-xlsx`,
  getExecutivePdfUrl: (packId: IndustryPackId) =>
    `${API_BASE}/api/v1/packs/${packId}/reports/executive.pdf`,
  approveHitl: (packId: IndustryPackId, entryId: string, reviewerName = 'MD / Ops Lead') =>
    request<PackAuditDto>(`/packs/${packId}/cases/${entryId}/approve`, {
      method: 'POST',
      body: JSON.stringify({ reviewerName }),
    }),
  dispatchAppeal: (packId: IndustryPackId, entryId: string, reviewerName = 'Recovery Desk') =>
    request<PackAuditDto>(`/packs/${packId}/cases/${entryId}/appeal`, {
      method: 'POST',
      body: JSON.stringify({ reviewerName }),
    }),
  markRecovered: (packId: IndustryPackId, entryId: string, actorName = 'Accounts Desk') =>
    request<PackAuditDto>(`/packs/${packId}/cases/${entryId}/recover`, {
      method: 'POST',
      body: JSON.stringify({ actorName }),
    }),
  getExecutiveReport: (packId: IndustryPackId) =>
    request<{ reportText: string; generatedAt: string }>(`/packs/${packId}/reports/executive`),
  getAppealPacket: (packId: IndustryPackId, counterpartyId: string) =>
    request<{
      subject: string;
      recipientName: string;
      recipientEmail?: string;
      totalDisputedKobo: number;
      body: string;
    }>(`/packs/${packId}/counterparties/${counterpartyId}/appeal-packet`),

  // Agent Simulators
  simulateWhatsApp: (payload: {
    packId: IndustryPackId;
    senderName: string;
    fromPhone: string;
    messageText: string;
    sendTimeIso?: string;
  }) =>
    request<WhatsAppSimResult>('/agents/whatsapp/simulate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  checkFakeAlert: (payload: {
    packId: IndustryPackId;
    claimedAmountNaira: number;
    claimedSenderName: string;
    claimedReference: string;
    claimedBank: string;
    minutesAgo: number;
    channelNote?: string;
  }) =>
    request<FakeAlertResult>('/agents/fake-alert/check', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getSystemStatus: () => request<SystemStatusDto>('/system/status'),
  checkFccpcGuardrail: (message: string, sendTimeIso?: string) =>
    request<FccpcCheckResult>('/agents/fccpc/check', {
      method: 'POST',
      body: JSON.stringify({ message, sendTimeIso }),
    }),

  // Leads CRM Pipeline
  listAuditLeads: () => request<{ leads: AuditLeadDto[]; total: number }>('/leads'),
  submitAuditLead: (payload: {
    companyName: string;
    contactName: string;
    whatsappPhone: string;
    email: string;
    packId: IndustryPackId;
    city: string;
    estimatedMonthlyVolumeM: number;
    notes?: string;
  }) =>
    request<{ lead: AuditLeadDto }>('/leads/audit-request', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateAuditLeadStatus: (leadId: string, status: AuditLeadStatus, notes?: string) =>
    request<{ lead: AuditLeadDto }>(`/leads/${leadId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, notes }),
    }),

  resetDemo: () =>
    request<{ ok: boolean; portfolio: PortfolioOverview }>('/demo/reset', {
      method: 'POST',
    }),
};
