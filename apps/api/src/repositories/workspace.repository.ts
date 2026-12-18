import fs from 'node:fs';
import path from 'node:path';
import type {
  AuditLogEntry,
  CaseStatus,
  IndustryPackId,
  Kobo,
  Obligation,
  Settlement,
} from '@recoupos/core';
import { NIGERIA_SEED_WORKSPACES, type PackWorkspaceSeed } from '@recoupos/packs';
import { env } from '../config/env.js';

export interface CaseOverrideState {
  status: CaseStatus;
  approvedBy?: string;
  recoveredKobo: Kobo;
  updatedAt: string;
}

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
  status: 'NEW' | 'AUDIT_IN_PROGRESS' | 'REPORT_SENT';
  createdAt: string;
}

interface PersistedState {
  workspaces: Record<IndustryPackId, PackWorkspaceSeed>;
  caseOverrides: Record<string, CaseOverrideState>; // keyed by `${packId}::${entryId}`
  auditLogs: AuditLogEntry[];
  auditLeads: AuditLeadRecord[];
}

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * WorkspaceRepository
 * -------------------
 * Clean repository abstraction backed by local JSON persistence in development
 * (zero database setup friction), structured to drop directly onto PostgreSQL
 * (`src/db/schema.sql`) in production without changing services or controllers.
 */
export class WorkspaceRepository {
  private state: PersistedState;

  constructor(private readonly filePath: string = env.dataFile) {
    this.state = this.loadOrSeed();
  }

  private loadOrSeed(): PersistedState {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        const parsed = JSON.parse(raw) as PersistedState;
        if (parsed?.workspaces?.healthcare_hmo) {
          if (!Array.isArray(parsed.auditLeads)) {
            parsed.auditLeads = [];
          }
          return parsed;
        }
      }
    } catch (err) {
      console.warn('[WorkspaceRepository] Falling back to fresh seed:', err);
    }

    const seeded: PersistedState = {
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
    };
    this.persist(seeded);
    return seeded;
  }

  private persist(nextState: PersistedState = this.state): void {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(this.filePath, JSON.stringify(nextState, null, 2), 'utf-8');
  }

  getWorkspace(packId: IndustryPackId): PackWorkspaceSeed {
    return this.state.workspaces[packId];
  }

  getCaseOverride(packId: IndustryPackId, entryId: string): CaseOverrideState | undefined {
    return this.state.caseOverrides[`${packId}::${entryId}`];
  }

  setCaseOverride(packId: IndustryPackId, entryId: string, override: CaseOverrideState): void {
    this.state.caseOverrides[`${packId}::${entryId}`] = override;
    this.persist();
  }

  appendObligationsAndSettlements(
    packId: IndustryPackId,
    obligations: readonly Obligation[],
    settlements: readonly Settlement[],
  ): void {
    const ws = this.state.workspaces[packId];
    ws.obligations.push(...obligations);
    ws.settlements.push(...settlements);
    this.persist();
  }

  appendAuditLog(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): AuditLogEntry {
    const fullEntry: AuditLogEntry = {
      ...entry,
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
    };
    this.state.auditLogs.unshift(fullEntry);
    if (this.state.auditLogs.length > 250) {
      this.state.auditLogs = this.state.auditLogs.slice(0, 250);
    }
    this.persist();
    return fullEntry;
  }

  listAuditLogs(tenantId?: string, limit = 30): AuditLogEntry[] {
    const filtered = tenantId
      ? this.state.auditLogs.filter((l) => l.tenantId === tenantId)
      : this.state.auditLogs;
    return filtered.slice(0, limit);
  }

  createAuditLead(
    input: Omit<AuditLeadRecord, 'id' | 'status' | 'createdAt'>,
  ): AuditLeadRecord {
    const lead: AuditLeadRecord = {
      ...input,
      id: `lead_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      status: 'NEW',
      createdAt: new Date().toISOString(),
    };
    this.state.auditLeads.unshift(lead);
    this.persist();
    return lead;
  }

  listAuditLeads(): AuditLeadRecord[] {
    return this.state.auditLeads;
  }

  resetDemoState(): void {
    this.state = {
      workspaces: deepClone(NIGERIA_SEED_WORKSPACES),
      caseOverrides: {},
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
          createdAt: new Date().toISOString(),
        },
      ],
      auditLogs: [
        {
          id: `log_reset_${Date.now()}`,
          tenantId: 'system',
          actorType: 'human',
          actorName: 'Admin',
          action: 'RESET_DEMO_DATA',
          entityType: 'system',
          entityId: 'all',
          timestamp: new Date().toISOString(),
          detail: 'Reset all 5 Nigerian industry workspaces to clean demo state.',
        },
      ],
    };
    this.persist();
  }
}

export const workspaceRepository = new WorkspaceRepository();
