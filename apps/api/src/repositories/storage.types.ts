import type {
  AuditLogEntry,
  CaseStatus,
  IndustryPackId,
  Kobo,
  Obligation,
  Settlement,
} from '@recoupos/core';
import type { PackWorkspaceSeed } from '@recoupos/packs';

export type UserRole = 'OPERATOR' | 'CLIENT_OWNER';

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  role: UserRole;
  packId?: IndustryPackId;
  tenantId?: string;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
}

export interface SafeUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  packId?: IndustryPackId;
  tenantId?: string;
  lastLoginAt?: string;
}

export interface SessionRecord {
  jti: string;
  userId: string;
  expiresAt: string;
  revokedAt?: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

export interface CaseOverrideState {
  status: CaseStatus;
  approvedBy?: string;
  recoveredKobo: Kobo;
  updatedAt: string;
}

export type AuditLeadStatus = 'NEW' | 'AUDIT_IN_PROGRESS' | 'REPORT_SENT';

export interface AuditLeadRecord {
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

export interface LeadQueryOptions {
  status?: AuditLeadStatus;
  packId?: IndustryPackId;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface WorkspaceStorage {
  readonly driver: 'postgresql' | 'json-fallback';
  init(): Promise<void>;
  getWorkspace(packId: IndustryPackId): Promise<PackWorkspaceSeed>;
  getCaseOverrides(packId: IndustryPackId): Promise<Record<string, CaseOverrideState>>;
  setCaseOverride(
    packId: IndustryPackId,
    entryId: string,
    override: CaseOverrideState,
  ): Promise<void>;
  appendObligationsAndSettlements(
    packId: IndustryPackId,
    obligations: readonly Obligation[],
    settlements: readonly Settlement[],
  ): Promise<void>;
  appendAuditLog(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): Promise<AuditLogEntry>;
  listAuditLogs(tenantId?: string, limit?: number): Promise<AuditLogEntry[]>;
  createAuditLead(
    input: Omit<AuditLeadRecord, 'id' | 'status' | 'createdAt' | 'updatedAt'>,
  ): Promise<AuditLeadRecord>;
  listAuditLeads(opts?: LeadQueryOptions): Promise<{ leads: AuditLeadRecord[]; total: number }>;
  updateAuditLeadStatus(
    leadId: string,
    status: AuditLeadStatus,
    notes?: string,
  ): Promise<AuditLeadRecord | null>;
  recordWebhookEvent(
    provider: string,
    eventKey: string,
    signatureValid: boolean,
    payload: unknown,
  ): Promise<{ duplicate: boolean; id: string }>;
  // Auth & session operations
  findUserByEmail(email: string): Promise<UserRecord | null>;
  findUserById(userId: string): Promise<UserRecord | null>;
  createUser(
    input: Omit<UserRecord, 'createdAt' | 'lastLoginAt'>,
  ): Promise<UserRecord>;
  touchUserLastLogin(userId: string): Promise<void>;
  createSession(session: Omit<SessionRecord, 'createdAt'>): Promise<void>;
  findActiveSession(jti: string): Promise<SessionRecord | null>;
  revokeSession(jti: string): Promise<void>;
  revokeAllUserSessions(userId: string): Promise<void>;
  resetDemoState(): Promise<void>;
}

export function toSafeUser(user: UserRecord): SafeUser {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    packId: user.packId,
    tenantId: user.tenantId,
    lastLoginAt: user.lastLoginAt,
  };
}
