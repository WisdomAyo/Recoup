import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type {
  AuditLogEntry,
  IndustryPackId,
  Obligation,
  Settlement,
} from '@recoupos/core';
import { NIGERIA_SEED_WORKSPACES, type PackWorkspaceSeed } from '@recoupos/packs';
import { env } from '../config/env.js';
import { hashPasswordSync } from '../utils/crypto.js';
import type {
  AuditLeadRecord,
  AuditLeadStatus,
  CaseOverrideState,
  LeadQueryOptions,
  SessionRecord,
  UserRecord,
  WorkspaceStorage,
} from './storage.types.js';

interface PersistedJsonState {
  workspaces: Record<IndustryPackId, PackWorkspaceSeed>;
  caseOverrides: Record<string, CaseOverrideState>;
  auditLogs: AuditLogEntry[];
  auditLeads: AuditLeadRecord[];
  users: UserRecord[];
  sessions: Record<string, SessionRecord>;
  webhookEventKeys: string[];
}

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function createSeedUsers(): UserRecord[] {
  const now = new Date().toISOString();
  const adminHash = hashPasswordSync('RecoupAdmin2026!');
  const clientHash = hashPasswordSync('ClientPass2026!');
  return [
    {
      id: 'usr_operator_01',
      email: 'admin@recoupos.ng',
      passwordHash: adminHash,
      fullName: 'RecoupOS Lead Operator',
      role: 'OPERATOR',
      isActive: true,
      createdAt: now,
    },
    {
      id: 'usr_client_health_01',
      email: 'cmd@lagosmetro.ng',
      passwordHash: clientHash,
      fullName: 'Dr. Tunde Balogun (CMD)',
      role: 'CLIENT_OWNER',
      packId: 'healthcare_hmo',
      tenantId: NIGERIA_SEED_WORKSPACES.healthcare_hmo.tenant.id,
      isActive: true,
      createdAt: now,
    },
    {
      id: 'usr_client_wholesale_01',
      email: 'md@danladidist.ng',
      passwordHash: clientHash,
      fullName: 'Alhaji Musa Danladi (MD)',
      role: 'CLIENT_OWNER',
      packId: 'wholesale_trade',
      tenantId: NIGERIA_SEED_WORKSPACES.wholesale_trade.tenant.id,
      isActive: true,
      createdAt: now,
    },
  ];
}

/**
 * Atomic, Non-Blocking JSON Fallback Store
 * ----------------------------------------
 * Used only when DATABASE_URL is omitted (e.g., offline dev/unit tests).
 * Serializes disk writes and performs atomic temp-file renames so concurrent
 * requests never block the event loop or corrupt JSON state.
 */
export class JsonFileWorkspaceRepository implements WorkspaceStorage {
  readonly driver = 'json-fallback' as const;
  private state: PersistedJsonState | null = null;
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(private readonly filePath: string = env.dataFile) {}

  async init(): Promise<void> {
    if (this.state) return;
    try {
      const raw = await fs.readFile(this.filePath, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<PersistedJsonState>;
      if (parsed.workspaces?.healthcare_hmo) {
        this.state = {
          workspaces: parsed.workspaces,
          caseOverrides: parsed.caseOverrides ?? {},
          auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
          auditLeads: Array.isArray(parsed.auditLeads) ? parsed.auditLeads : [],
          users:
            Array.isArray(parsed.users) && parsed.users.length > 0
              ? parsed.users
              : createSeedUsers(),
          sessions: parsed.sessions ?? {},
          webhookEventKeys: Array.isArray(parsed.webhookEventKeys)
            ? parsed.webhookEventKeys
            : [],
        };
        await this.persist();
        return;
      }
    } catch {
      // Fall through to clean seed
    }

    this.state = this.buildFreshSeed(createSeedUsers());
    await this.persist();
  }

  private buildFreshSeed(users: UserRecord[]): PersistedJsonState {
    return {
      workspaces: deepClone(NIGERIA_SEED_WORKSPACES),
      caseOverrides: {},
      auditLogs: [
        {
          id: 'log_init_01',
          tenantId: 'ten_health_lagos_01',
          actorType: 'agent',
          actorName: 'RecoupOS Reconciliation Agent',
          action: 'INITIAL_FORENSIC_AUDIT',
          entityType: 'workspace',
          entityId: 'healthcare_hmo',
          timestamp: new Date().toISOString(),
          detail: 'Completed multi-industry initial forensic reconciliation across all 5 Nigerian packs.',
        },
      ],
      auditLeads: [
        {
          id: 'lead_demo_01',
          companyName: 'Reddington Valley Clinic & Diagnostics',
          contactName: 'Dr. Femi Ogunbiyi',
          whatsappPhone: '+2348034419900',
          email: 'cmd@reddingtonvalley.example.ng',
          packId: 'healthcare_hmo',
          city: 'Victoria Island, Lagos',
          estimatedMonthlyVolumeM: 65,
          notes: 'Hygeia & AXA Mansard short-paid last 4 months of surgical claims.',
          status: 'NEW',
          createdAt: new Date(Date.now() - 3600_000 * 4).toISOString(),
        },
      ],
      users,
      sessions: {},
      webhookEventKeys: [],
    };
  }

  private getState(): PersistedJsonState {
    if (!this.state) {
      throw new Error('JsonFileWorkspaceRepository.init() must be called before use.');
    }
    return this.state;
  }

  private persist(): Promise<void> {
    const snapshot = JSON.stringify(this.getState(), null, 2);
    this.writeQueue = this.writeQueue.then(async () => {
      const dir = path.dirname(this.filePath);
      await fs.mkdir(dir, { recursive: true });
      const tmpPath = `${this.filePath}.${process.pid}.${Date.now()}.tmp`;
      await fs.writeFile(tmpPath, snapshot, 'utf-8');
      await fs.rename(tmpPath, this.filePath);
    });
    return this.writeQueue;
  }

  async getWorkspace(packId: IndustryPackId): Promise<PackWorkspaceSeed> {
    return deepClone(this.getState().workspaces[packId]);
  }

  async getCaseOverrides(packId: IndustryPackId): Promise<Record<string, CaseOverrideState>> {
    const prefix = `${packId}::`;
    const result: Record<string, CaseOverrideState> = {};
    for (const [k, v] of Object.entries(this.getState().caseOverrides)) {
      if (k.startsWith(prefix)) {
        result[k.slice(prefix.length)] = { ...v };
      }
    }
    return result;
  }

  async setCaseOverride(
    packId: IndustryPackId,
    entryId: string,
    override: CaseOverrideState,
  ): Promise<void> {
    this.getState().caseOverrides[`${packId}::${entryId}`] = { ...override };
    await this.persist();
  }

  async appendObligationsAndSettlements(
    packId: IndustryPackId,
    obligations: readonly Obligation[],
    settlements: readonly Settlement[],
  ): Promise<void> {
    const ws = this.getState().workspaces[packId];
    ws.obligations.push(...obligations);
    ws.settlements.push(...settlements);
    await this.persist();
  }

  async appendAuditLog(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): Promise<AuditLogEntry> {
    const full: AuditLogEntry = {
      ...entry,
      id: `log_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      timestamp: new Date().toISOString(),
    };
    const logs = this.getState().auditLogs;
    logs.unshift(full);
    if (logs.length > 500) {
      logs.length = 500;
    }
    await this.persist();
    return full;
  }

  async listAuditLogs(tenantId?: string, limit = 30): Promise<AuditLogEntry[]> {
    const logs = this.getState().auditLogs;
    const filtered = tenantId ? logs.filter((l) => l.tenantId === tenantId) : logs;
    return filtered.slice(0, limit);
  }

  async createAuditLead(
    input: Omit<AuditLeadRecord, 'id' | 'status' | 'createdAt' | 'updatedAt'>,
  ): Promise<AuditLeadRecord> {
    const now = new Date().toISOString();
    const lead: AuditLeadRecord = {
      ...input,
      id: `lead_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      status: 'NEW',
      createdAt: now,
      updatedAt: now,
    };
    this.getState().auditLeads.unshift(lead);
    await this.persist();
    return lead;
  }

  async listAuditLeads(
    opts: LeadQueryOptions = {},
  ): Promise<{ leads: AuditLeadRecord[]; total: number }> {
    let rows = [...this.getState().auditLeads];
    if (opts.status) rows = rows.filter((l) => l.status === opts.status);
    if (opts.packId) rows = rows.filter((l) => l.packId === opts.packId);
    if (opts.search?.trim()) {
      const q = opts.search.trim().toLowerCase();
      rows = rows.filter(
        (l) =>
          l.companyName.toLowerCase().includes(q) ||
          l.contactName.toLowerCase().includes(q) ||
          l.city.toLowerCase().includes(q) ||
          l.email.toLowerCase().includes(q),
      );
    }
    const total = rows.length;
    const offset = Math.max(0, opts.offset ?? 0);
    const limit = Math.min(Math.max(1, opts.limit ?? 50), 200);
    return { leads: rows.slice(offset, offset + limit), total };
  }

  async updateAuditLeadStatus(
    leadId: string,
    status: AuditLeadStatus,
    notes?: string,
  ): Promise<AuditLeadRecord | null> {
    const lead = this.getState().auditLeads.find((l) => l.id === leadId);
    if (!lead) return null;
    lead.status = status;
    if (notes !== undefined) lead.notes = notes;
    lead.updatedAt = new Date().toISOString();
    await this.persist();
    return { ...lead };
  }

  async recordWebhookEvent(
    _provider: string,
    eventKey: string,
  ): Promise<{ duplicate: boolean; id: string }> {
    const keys = this.getState().webhookEventKeys;
    if (keys.includes(eventKey)) {
      return { duplicate: true, id: eventKey };
    }
    keys.unshift(eventKey);
    if (keys.length > 1000) keys.length = 1000;
    await this.persist();
    return { duplicate: false, id: `wh_${Date.now()}` };
  }

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const target = email.trim().toLowerCase();
    return this.getState().users.find((u) => u.email.toLowerCase() === target) ?? null;
  }

  async findUserById(userId: string): Promise<UserRecord | null> {
    return this.getState().users.find((u) => u.id === userId) ?? null;
  }

  async createUser(input: Omit<UserRecord, 'createdAt' | 'lastLoginAt'>): Promise<UserRecord> {
    const record: UserRecord = {
      ...input,
      email: input.email.trim().toLowerCase(),
      fullName: input.fullName.trim(),
      createdAt: new Date().toISOString(),
    };
    this.getState().users.push(record);
    await this.persist();
    return record;
  }

  async touchUserLastLogin(userId: string): Promise<void> {
    const u = this.getState().users.find((x) => x.id === userId);
    if (u) {
      u.lastLoginAt = new Date().toISOString();
      await this.persist();
    }
  }

  async createSession(session: Omit<SessionRecord, 'createdAt'>): Promise<void> {
    this.getState().sessions[session.jti] = {
      ...session,
      createdAt: new Date().toISOString(),
    };
    await this.persist();
  }

  async findActiveSession(jti: string): Promise<SessionRecord | null> {
    const s = this.getState().sessions[jti];
    if (!s || s.revokedAt) return null;
    if (new Date(s.expiresAt).getTime() <= Date.now()) return null;
    return s;
  }

  async revokeSession(jti: string): Promise<void> {
    const s = this.getState().sessions[jti];
    if (s) {
      s.revokedAt = new Date().toISOString();
      await this.persist();
    }
  }

  async revokeAllUserSessions(userId: string): Promise<void> {
    const now = new Date().toISOString();
    for (const s of Object.values(this.getState().sessions)) {
      if (s.userId === userId && !s.revokedAt) {
        s.revokedAt = now;
      }
    }
    await this.persist();
  }

  async resetDemoState(): Promise<void> {
    const existingUsers = this.getState().users;
    const existingSessions = this.getState().sessions;
    this.state = this.buildFreshSeed(existingUsers);
    this.state.sessions = existingSessions;
    await this.persist();
  }
}
