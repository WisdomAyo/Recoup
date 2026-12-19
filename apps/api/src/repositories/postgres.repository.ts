import crypto from 'node:crypto';
import type { PoolClient } from 'pg';
import type {
  AuditLogEntry,
  Counterparty,
  EvidenceArtifact,
  IndustryPackId,
  Obligation,
  RulebookItem,
  Settlement,
  Tenant,
} from '@recoupos/core';
import { NIGERIA_SEED_WORKSPACES, type PackWorkspaceSeed } from '@recoupos/packs';
import { query, runSchemaMigrations, withTransaction } from '../db/postgres.js';
import { hashPassword } from '../utils/crypto.js';
import type {
  AuditLeadRecord,
  AuditLeadStatus,
  CaseOverrideState,
  LeadQueryOptions,
  SessionRecord,
  UserRecord,
  UserRole,
  WorkspaceStorage,
} from './storage.types.js';

function toInt(value: string | number | null | undefined): number {
  if (typeof value === 'number') return value;
  if (!value) return 0;
  return Number.parseInt(value, 10);
}

function toNum(value: string | number | null | undefined): number {
  if (typeof value === 'number') return value;
  if (!value) return 0;
  return Number(value);
}

async function seedWorkspacesTx(client: PoolClient): Promise<void> {
  const entries = Object.entries(NIGERIA_SEED_WORKSPACES) as Array<
    [IndustryPackId, PackWorkspaceSeed]
  >;

  for (const [packId, ws] of entries) {
    await client.query(
      `INSERT INTO workspaces (pack_id, tenant_id, tenant_json, updated_at)
       VALUES ($1, $2, $3::jsonb, NOW())
       ON CONFLICT (pack_id) DO UPDATE
         SET tenant_id = EXCLUDED.tenant_id,
             tenant_json = EXCLUDED.tenant_json,
             updated_at = NOW()`,
      [packId, ws.tenant.id, JSON.stringify(ws.tenant)],
    );

    for (const cp of ws.counterparties) {
      await client.query(
        `INSERT INTO counterparties
           (pack_id, id, tenant_id, name, role_label, email, whatsapp_phone, cutoff_day_of_month, avg_payout_days, reliability_score)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         ON CONFLICT (pack_id, id) DO NOTHING`,
        [
          packId,
          cp.id,
          cp.tenantId,
          cp.name,
          cp.roleLabel,
          cp.email ?? null,
          cp.whatsappPhone ?? null,
          cp.cutoffDayOfMonth ?? null,
          cp.avgPayoutDays,
          cp.reliabilityScore,
        ],
      );
    }

    for (const rule of ws.ruleItems) {
      await client.query(
        `INSERT INTO rule_items
           (pack_id, id, tenant_id, counterparty_id, code, label, agreed_price_kobo, requires_auth_proof, unit, max_allowed_variance_pct, metadata_json)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb)
         ON CONFLICT (pack_id, id) DO NOTHING`,
        [
          packId,
          rule.id,
          rule.tenantId,
          rule.counterpartyId ?? null,
          rule.code,
          rule.label,
          rule.agreedPriceKobo,
          rule.requiresAuthProof,
          rule.unit ?? null,
          rule.maxAllowedVariancePct ?? null,
          JSON.stringify(rule.metadata ?? {}),
        ],
      );
    }

    for (const ob of ws.obligations) {
      await client.query(
        `INSERT INTO obligations
           (pack_id, id, tenant_id, counterparty_id, external_ref, subject_name, line_description, rule_code, service_date, due_date, expected_kobo, auth_code, metadata_json)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb)
         ON CONFLICT (pack_id, id) DO NOTHING`,
        [
          packId,
          ob.id,
          ob.tenantId,
          ob.counterpartyId,
          ob.externalRef,
          ob.subjectName,
          ob.lineDescription,
          ob.ruleCode ?? null,
          ob.serviceDate,
          ob.dueDate,
          ob.expectedKobo,
          ob.authCode ?? null,
          JSON.stringify(ob.metadata ?? {}),
        ],
      );
    }

    for (const ev of ws.evidence) {
      await client.query(
        `INSERT INTO evidence_artifacts
           (pack_id, id, tenant_id, obligation_id, kind, reference_code, captured_at, sla_deadline_at, sla_breached, summary, channel)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         ON CONFLICT (pack_id, id) DO NOTHING`,
        [
          packId,
          ev.id,
          ev.tenantId,
          ev.obligationId,
          ev.kind,
          ev.referenceCode ?? null,
          ev.capturedAt,
          ev.slaDeadlineAt ?? null,
          Boolean(ev.slaBreached),
          ev.summary,
          ev.channel,
        ],
      );
    }

    for (const st of ws.settlements) {
      await client.query(
        `INSERT INTO settlements
           (pack_id, id, tenant_id, counterparty_id, external_ref, payer_name, narration, settled_date, paid_kobo, bank_session_id, bank_verified, remittance_reason)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
         ON CONFLICT (pack_id, id) DO NOTHING`,
        [
          packId,
          st.id,
          st.tenantId,
          st.counterpartyId ?? null,
          st.externalRef ?? null,
          st.payerName,
          st.narration,
          st.settledDate,
          st.paidKobo,
          st.bankSessionId,
          st.bankVerified,
          st.remittanceReason ?? null,
        ],
      );
    }
  }
}

async function seedDefaultUsers(client: PoolClient): Promise<void> {
  const { rows } = await client.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM users');
  if (toInt(rows[0]?.count) > 0) return;

  const [adminHash, clientHash] = await Promise.all([
    hashPassword('RecoupAdmin2026!'),
    hashPassword('ClientPass2026!'),
  ]);

  const seedUsers: Array<{
    id: string;
    email: string;
    passwordHash: string;
    fullName: string;
    role: UserRole;
    packId: IndustryPackId | null;
    tenantId: string | null;
  }> = [
    {
      id: 'usr_operator_01',
      email: 'admin@recoupos.ng',
      passwordHash: adminHash,
      fullName: 'RecoupOS Lead Operator',
      role: 'OPERATOR',
      packId: null,
      tenantId: null,
    },
    {
      id: 'usr_client_health_01',
      email: 'cmd@lagosmetro.ng',
      passwordHash: clientHash,
      fullName: 'Dr. Tunde Balogun (CMD)',
      role: 'CLIENT_OWNER',
      packId: 'healthcare_hmo',
      tenantId: NIGERIA_SEED_WORKSPACES.healthcare_hmo.tenant.id,
    },
    {
      id: 'usr_client_wholesale_01',
      email: 'md@danladidist.ng',
      passwordHash: clientHash,
      fullName: 'Alhaji Musa Danladi (MD)',
      role: 'CLIENT_OWNER',
      packId: 'wholesale_trade',
      tenantId: NIGERIA_SEED_WORKSPACES.wholesale_trade.tenant.id,
    },
    {
      id: 'usr_client_logistics_01',
      email: 'ops@apapalink.ng',
      passwordHash: clientHash,
      fullName: 'Chinedu Okafor (Fleet Director)',
      role: 'CLIENT_OWNER',
      packId: 'logistics_ports',
      tenantId: NIGERIA_SEED_WORKSPACES.logistics_ports.tenant.id,
    },
    {
      id: 'usr_client_estates_01',
      email: 'fm@lekkiroyale.ng',
      passwordHash: clientHash,
      fullName: 'Funke Adeyemi (Facility Manager)',
      role: 'CLIENT_OWNER',
      packId: 'estates_facilities',
      tenantId: NIGERIA_SEED_WORKSPACES.estates_facilities.tenant.id,
    },
    {
      id: 'usr_client_credit_01',
      email: 'risk@kudifirstmfb.ng',
      passwordHash: clientHash,
      fullName: 'Ibrahim Bello (Head of Credit)',
      role: 'CLIENT_OWNER',
      packId: 'credit_mfb',
      tenantId: NIGERIA_SEED_WORKSPACES.credit_mfb.tenant.id,
    },
  ];

  for (const u of seedUsers) {
    await client.query(
      `INSERT INTO users (id, email, password_hash, full_name, role, pack_id, tenant_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (email) DO NOTHING`,
      [u.id, u.email, u.passwordHash, u.fullName, u.role, u.packId, u.tenantId],
    );
  }
}

export class PostgresWorkspaceRepository implements WorkspaceStorage {
  readonly driver = 'postgresql' as const;
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized) return;
    await runSchemaMigrations();

    await withTransaction(async (client) => {
      const { rows } = await client.query<{ count: string }>(
        'SELECT COUNT(*)::text AS count FROM workspaces',
      );
      if (toInt(rows[0]?.count) === 0) {
        await seedWorkspacesTx(client);

        await client.query(
          `INSERT INTO audit_logs (id, tenant_id, actor_type, actor_name, action, entity_type, entity_id, detail)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
           ON CONFLICT (id) DO NOTHING`,
          [
            'log_init_01',
            'ten_health_lagos_01',
            'agent',
            'RecoupOS Reconciliation Agent',
            'INITIAL_FORENSIC_AUDIT',
            'workspace',
            'healthcare_hmo',
            'Initialized ACID PostgreSQL ledger and completed forensic audit across all 5 Nigerian packs.',
          ],
        );

        await client.query(
          `INSERT INTO audit_leads
             (id, company_name, contact_name, whatsapp_phone, email, pack_id, city, estimated_monthly_volume_m, notes, status)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
           ON CONFLICT (id) DO NOTHING`,
          [
            'lead_demo_01',
            'Reddington Valley Clinic & Diagnostics',
            'Dr. Femi Ogunbiyi',
            '+2348034419900',
            'cmd@reddingtonvalley.example.ng',
            'healthcare_hmo',
            'Victoria Island, Lagos',
            65,
            'Hygeia & AXA Mansard short-paid last 4 months of surgical claims.',
            'NEW',
          ],
        );
      }

      await seedDefaultUsers(client);
    });

    this.initialized = true;
  }

  async getWorkspace(packId: IndustryPackId): Promise<PackWorkspaceSeed> {
    const [wsRes, cpRes, ruleRes, obRes, evRes, stRes] = await Promise.all([
      query<{ tenant_json: Tenant }>('SELECT tenant_json FROM workspaces WHERE pack_id = $1', [
        packId,
      ]),
      query<{
        id: string;
        tenant_id: string;
        name: string;
        role_label: string;
        email: string | null;
        whatsapp_phone: string | null;
        cutoff_day_of_month: number | null;
        avg_payout_days: number;
        reliability_score: number;
      }>('SELECT * FROM counterparties WHERE pack_id = $1 ORDER BY id ASC', [packId]),
      query<{
        id: string;
        tenant_id: string;
        counterparty_id: string | null;
        code: string;
        label: string;
        agreed_price_kobo: string;
        requires_auth_proof: boolean;
        unit: string | null;
        max_allowed_variance_pct: string | null;
        metadata_json: Record<string, string | number | boolean> | null;
      }>('SELECT * FROM rule_items WHERE pack_id = $1 ORDER BY id ASC', [packId]),
      query<{
        id: string;
        tenant_id: string;
        counterparty_id: string;
        external_ref: string;
        subject_name: string;
        line_description: string;
        rule_code: string | null;
        service_date: string;
        due_date: string;
        expected_kobo: string;
        auth_code: string | null;
        metadata_json: Record<string, string | number | boolean> | null;
      }>('SELECT * FROM obligations WHERE pack_id = $1 ORDER BY created_at ASC, id ASC', [packId]),
      query<{
        id: string;
        tenant_id: string;
        obligation_id: string;
        kind: EvidenceArtifact['kind'];
        reference_code: string | null;
        captured_at: string;
        sla_deadline_at: string | null;
        sla_breached: boolean;
        summary: string;
        channel: EvidenceArtifact['channel'];
      }>('SELECT * FROM evidence_artifacts WHERE pack_id = $1 ORDER BY id ASC', [packId]),
      query<{
        id: string;
        tenant_id: string;
        counterparty_id: string | null;
        external_ref: string | null;
        payer_name: string;
        narration: string;
        settled_date: string;
        paid_kobo: string;
        bank_session_id: string;
        bank_verified: boolean;
        remittance_reason: string | null;
      }>('SELECT * FROM settlements WHERE pack_id = $1 ORDER BY created_at ASC, id ASC', [packId]),
    ]);

    const tenant = wsRes.rows[0]?.tenant_json;
    if (!tenant) {
      throw new Error(`Workspace not found for packId "${packId}"`);
    }

    const counterparties: Counterparty[] = cpRes.rows.map((r) => ({
      id: r.id,
      tenantId: r.tenant_id,
      name: r.name,
      roleLabel: r.role_label,
      email: r.email ?? undefined,
      whatsappPhone: r.whatsapp_phone ?? undefined,
      cutoffDayOfMonth: r.cutoff_day_of_month ?? undefined,
      avgPayoutDays: r.avg_payout_days,
      reliabilityScore: r.reliability_score,
    }));

    const ruleItems: RulebookItem[] = ruleRes.rows.map((r) => ({
      id: r.id,
      tenantId: r.tenant_id,
      counterpartyId: r.counterparty_id ?? undefined,
      code: r.code,
      label: r.label,
      agreedPriceKobo: toInt(r.agreed_price_kobo),
      requiresAuthProof: r.requires_auth_proof,
      unit: r.unit ?? undefined,
      maxAllowedVariancePct:
        r.max_allowed_variance_pct != null ? toNum(r.max_allowed_variance_pct) : undefined,
      metadata: r.metadata_json ?? undefined,
    }));

    const obligations: Obligation[] = obRes.rows.map((r) => ({
      id: r.id,
      tenantId: r.tenant_id,
      counterpartyId: r.counterparty_id,
      externalRef: r.external_ref,
      subjectName: r.subject_name,
      lineDescription: r.line_description,
      ruleCode: r.rule_code ?? undefined,
      serviceDate: r.service_date,
      dueDate: r.due_date,
      expectedKobo: toInt(r.expected_kobo),
      authCode: r.auth_code ?? undefined,
      metadata: r.metadata_json ?? undefined,
    }));

    const evidence: EvidenceArtifact[] = evRes.rows.map((r) => ({
      id: r.id,
      tenantId: r.tenant_id,
      obligationId: r.obligation_id,
      kind: r.kind,
      referenceCode: r.reference_code ?? undefined,
      capturedAt: r.captured_at,
      slaDeadlineAt: r.sla_deadline_at ?? undefined,
      slaBreached: r.sla_breached,
      summary: r.summary,
      channel: r.channel,
    }));

    const settlements: Settlement[] = stRes.rows.map((r) => ({
      id: r.id,
      tenantId: r.tenant_id,
      counterpartyId: r.counterparty_id ?? undefined,
      externalRef: r.external_ref ?? undefined,
      payerName: r.payer_name,
      narration: r.narration,
      settledDate: r.settled_date,
      paidKobo: toInt(r.paid_kobo),
      bankSessionId: r.bank_session_id,
      bankVerified: r.bank_verified,
      remittanceReason: r.remittance_reason ?? undefined,
    }));

    return {
      tenant,
      counterparties,
      ruleItems,
      obligations,
      evidence,
      settlements,
    };
  }

  async getCaseOverrides(packId: IndustryPackId): Promise<Record<string, CaseOverrideState>> {
    const { rows } = await query<{
      entry_id: string;
      status: CaseOverrideState['status'];
      approved_by: string | null;
      recovered_kobo: string;
      updated_at: Date | string;
    }>('SELECT entry_id, status, approved_by, recovered_kobo, updated_at FROM case_overrides WHERE pack_id = $1', [
      packId,
    ]);

    const map: Record<string, CaseOverrideState> = {};
    for (const r of rows) {
      map[r.entry_id] = {
        status: r.status,
        approvedBy: r.approved_by ?? undefined,
        recoveredKobo: toInt(r.recovered_kobo),
        updatedAt: new Date(r.updated_at).toISOString(),
      };
    }
    return map;
  }

  async setCaseOverride(
    packId: IndustryPackId,
    entryId: string,
    override: CaseOverrideState,
  ): Promise<void> {
    await query(
      `INSERT INTO case_overrides (pack_id, entry_id, status, approved_by, recovered_kobo, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (pack_id, entry_id) DO UPDATE
         SET status = EXCLUDED.status,
             approved_by = EXCLUDED.approved_by,
             recovered_kobo = EXCLUDED.recovered_kobo,
             updated_at = EXCLUDED.updated_at`,
      [
        packId,
        entryId,
        override.status,
        override.approvedBy ?? null,
        override.recoveredKobo,
        override.updatedAt,
      ],
    );
  }

  async appendObligationsAndSettlements(
    packId: IndustryPackId,
    obligations: readonly Obligation[],
    settlements: readonly Settlement[],
  ): Promise<void> {
    await withTransaction(async (client) => {
      for (const ob of obligations) {
        await client.query(
          `INSERT INTO obligations
             (pack_id, id, tenant_id, counterparty_id, external_ref, subject_name, line_description, rule_code, service_date, due_date, expected_kobo, auth_code, metadata_json)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb)`,
          [
            packId,
            ob.id,
            ob.tenantId,
            ob.counterpartyId,
            ob.externalRef,
            ob.subjectName,
            ob.lineDescription,
            ob.ruleCode ?? null,
            ob.serviceDate,
            ob.dueDate,
            ob.expectedKobo,
            ob.authCode ?? null,
            JSON.stringify(ob.metadata ?? {}),
          ],
        );
      }

      for (const st of settlements) {
        await client.query(
          `INSERT INTO settlements
             (pack_id, id, tenant_id, counterparty_id, external_ref, payer_name, narration, settled_date, paid_kobo, bank_session_id, bank_verified, remittance_reason)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
          [
            packId,
            st.id,
            st.tenantId,
            st.counterpartyId ?? null,
            st.externalRef ?? null,
            st.payerName,
            st.narration,
            st.settledDate,
            st.paidKobo,
            st.bankSessionId,
            st.bankVerified,
            st.remittanceReason ?? null,
          ],
        );
      }
    });
  }

  async appendAuditLog(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): Promise<AuditLogEntry> {
    const id = `log_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const timestamp = new Date().toISOString();
    await query(
      `INSERT INTO audit_logs (id, tenant_id, actor_type, actor_name, action, entity_type, entity_id, detail, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        id,
        entry.tenantId,
        entry.actorType,
        entry.actorName,
        entry.action,
        entry.entityType,
        entry.entityId,
        entry.detail,
        timestamp,
      ],
    );
    return { ...entry, id, timestamp };
  }

  async listAuditLogs(tenantId?: string, limit = 30): Promise<AuditLogEntry[]> {
    const safeLimit = Math.min(Math.max(1, limit), 200);
    const res = tenantId
      ? await query<{
          id: string;
          tenant_id: string;
          actor_type: 'agent' | 'human';
          actor_name: string;
          action: string;
          entity_type: string;
          entity_id: string;
          detail: string;
          created_at: Date | string;
        }>(
          'SELECT * FROM audit_logs WHERE tenant_id = $1 ORDER BY created_at DESC LIMIT $2',
          [tenantId, safeLimit],
        )
      : await query<{
          id: string;
          tenant_id: string;
          actor_type: 'agent' | 'human';
          actor_name: string;
          action: string;
          entity_type: string;
          entity_id: string;
          detail: string;
          created_at: Date | string;
        }>('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT $1', [safeLimit]);

    return res.rows.map((r) => ({
      id: r.id,
      tenantId: r.tenant_id,
      actorType: r.actor_type,
      actorName: r.actor_name,
      action: r.action,
      entityType: r.entity_type,
      entityId: r.entity_id,
      detail: r.detail,
      timestamp: new Date(r.created_at).toISOString(),
    }));
  }

  async createAuditLead(
    input: Omit<AuditLeadRecord, 'id' | 'status' | 'createdAt' | 'updatedAt'>,
  ): Promise<AuditLeadRecord> {
    const id = `lead_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const now = new Date().toISOString();
    await query(
      `INSERT INTO audit_leads
         (id, company_name, contact_name, whatsapp_phone, email, pack_id, city, estimated_monthly_volume_m, notes, status, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'NEW',$10,$10)`,
      [
        id,
        input.companyName,
        input.contactName,
        input.whatsappPhone,
        input.email,
        input.packId,
        input.city,
        input.estimatedMonthlyVolumeM,
        input.notes ?? null,
        now,
      ],
    );
    return {
      ...input,
      id,
      status: 'NEW',
      createdAt: now,
      updatedAt: now,
    };
  }

  async listAuditLeads(
    opts: LeadQueryOptions = {},
  ): Promise<{ leads: AuditLeadRecord[]; total: number }> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (opts.status) {
      params.push(opts.status);
      conditions.push(`status = $${params.length}`);
    }
    if (opts.packId) {
      params.push(opts.packId);
      conditions.push(`pack_id = $${params.length}`);
    }
    if (opts.search && opts.search.trim().length > 0) {
      params.push(`%${opts.search.trim().toLowerCase()}%`);
      conditions.push(
        `(LOWER(company_name) LIKE $${params.length} OR LOWER(contact_name) LIKE $${params.length} OR LOWER(city) LIKE $${params.length} OR LOWER(email) LIKE $${params.length})`,
      );
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const limit = Math.min(Math.max(1, opts.limit ?? 50), 200);
    const offset = Math.max(0, opts.offset ?? 0);

    const countRes = await query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM audit_leads ${whereClause}`,
      params,
    );

    const dataParams = [...params, limit, offset];
    const res = await query<{
      id: string;
      company_name: string;
      contact_name: string;
      whatsapp_phone: string;
      email: string;
      pack_id: IndustryPackId;
      city: string;
      estimated_monthly_volume_m: string;
      notes: string | null;
      status: AuditLeadStatus;
      created_at: Date | string;
      updated_at: Date | string;
    }>(
      `SELECT * FROM audit_leads ${whereClause} ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      dataParams,
    );

    return {
      total: toInt(countRes.rows[0]?.count),
      leads: res.rows.map((r) => ({
        id: r.id,
        companyName: r.company_name,
        contactName: r.contact_name,
        whatsappPhone: r.whatsapp_phone,
        email: r.email,
        packId: r.pack_id,
        city: r.city,
        estimatedMonthlyVolumeM: toNum(r.estimated_monthly_volume_m),
        notes: r.notes ?? undefined,
        status: r.status,
        createdAt: new Date(r.created_at).toISOString(),
        updatedAt: new Date(r.updated_at).toISOString(),
      })),
    };
  }

  async updateAuditLeadStatus(
    leadId: string,
    status: AuditLeadStatus,
    notes?: string,
  ): Promise<AuditLeadRecord | null> {
    const res = await query<{
      id: string;
      company_name: string;
      contact_name: string;
      whatsapp_phone: string;
      email: string;
      pack_id: IndustryPackId;
      city: string;
      estimated_monthly_volume_m: string;
      notes: string | null;
      status: AuditLeadStatus;
      created_at: Date | string;
      updated_at: Date | string;
    }>(
      `UPDATE audit_leads
          SET status = $2,
              notes = COALESCE($3, notes),
              updated_at = NOW()
        WHERE id = $1
        RETURNING *`,
      [leadId, status, notes ?? null],
    );

    const r = res.rows[0];
    if (!r) return null;
    return {
      id: r.id,
      companyName: r.company_name,
      contactName: r.contact_name,
      whatsappPhone: r.whatsapp_phone,
      email: r.email,
      packId: r.pack_id,
      city: r.city,
      estimatedMonthlyVolumeM: toNum(r.estimated_monthly_volume_m),
      notes: r.notes ?? undefined,
      status: r.status,
      createdAt: new Date(r.created_at).toISOString(),
      updatedAt: new Date(r.updated_at).toISOString(),
    };
  }

  async recordWebhookEvent(
    provider: string,
    eventKey: string,
    signatureValid: boolean,
    payload: unknown,
  ): Promise<{ duplicate: boolean; id: string }> {
    const id = `wh_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const res = await query<{ id: string }>(
      `INSERT INTO webhook_events (id, provider, event_key, signature_valid, payload_json)
       VALUES ($1,$2,$3,$4,$5::jsonb)
       ON CONFLICT (event_key) DO NOTHING
       RETURNING id`,
      [id, provider, eventKey, signatureValid, JSON.stringify(payload ?? {})],
    );
    if (res.rows.length === 0) {
      return { duplicate: true, id: eventKey };
    }
    return { duplicate: false, id: res.rows[0].id };
  }

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const res = await query<{
      id: string;
      email: string;
      password_hash: string;
      full_name: string;
      role: UserRole;
      pack_id: IndustryPackId | null;
      tenant_id: string | null;
      is_active: boolean;
      last_login_at: Date | string | null;
      created_at: Date | string;
    }>('SELECT * FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1', [email.trim()]);

    const r = res.rows[0];
    if (!r) return null;
    return {
      id: r.id,
      email: r.email,
      passwordHash: r.password_hash,
      fullName: r.full_name,
      role: r.role,
      packId: r.pack_id ?? undefined,
      tenantId: r.tenant_id ?? undefined,
      isActive: r.is_active,
      lastLoginAt: r.last_login_at ? new Date(r.last_login_at).toISOString() : undefined,
      createdAt: new Date(r.created_at).toISOString(),
    };
  }

  async findUserById(userId: string): Promise<UserRecord | null> {
    const res = await query<{
      id: string;
      email: string;
      password_hash: string;
      full_name: string;
      role: UserRole;
      pack_id: IndustryPackId | null;
      tenant_id: string | null;
      is_active: boolean;
      last_login_at: Date | string | null;
      created_at: Date | string;
    }>('SELECT * FROM users WHERE id = $1 LIMIT 1', [userId]);

    const r = res.rows[0];
    if (!r) return null;
    return {
      id: r.id,
      email: r.email,
      passwordHash: r.password_hash,
      fullName: r.full_name,
      role: r.role,
      packId: r.pack_id ?? undefined,
      tenantId: r.tenant_id ?? undefined,
      isActive: r.is_active,
      lastLoginAt: r.last_login_at ? new Date(r.last_login_at).toISOString() : undefined,
      createdAt: new Date(r.created_at).toISOString(),
    };
  }

  async createUser(input: Omit<UserRecord, 'createdAt' | 'lastLoginAt'>): Promise<UserRecord> {
    const now = new Date().toISOString();
    await query(
      `INSERT INTO users (id, email, password_hash, full_name, role, pack_id, tenant_id, is_active, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        input.id,
        input.email.trim().toLowerCase(),
        input.passwordHash,
        input.fullName.trim(),
        input.role,
        input.packId ?? null,
        input.tenantId ?? null,
        input.isActive,
        now,
      ],
    );
    return {
      ...input,
      email: input.email.trim().toLowerCase(),
      fullName: input.fullName.trim(),
      createdAt: now,
    };
  }

  async touchUserLastLogin(userId: string): Promise<void> {
    await query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [userId]);
  }

  async createSession(session: Omit<SessionRecord, 'createdAt'>): Promise<void> {
    await query(
      `INSERT INTO user_sessions (jti, user_id, expires_at, ip_address, user_agent)
       VALUES ($1,$2,$3,$4,$5)`,
      [
        session.jti,
        session.userId,
        session.expiresAt,
        session.ipAddress ?? null,
        session.userAgent ?? null,
      ],
    );
  }

  async findActiveSession(jti: string): Promise<SessionRecord | null> {
    const res = await query<{
      jti: string;
      user_id: string;
      expires_at: Date | string;
      revoked_at: Date | string | null;
      ip_address: string | null;
      user_agent: string | null;
      created_at: Date | string;
    }>(
      `SELECT * FROM user_sessions
        WHERE jti = $1
          AND revoked_at IS NULL
          AND expires_at > NOW()
        LIMIT 1`,
      [jti],
    );

    const r = res.rows[0];
    if (!r) return null;
    return {
      jti: r.jti,
      userId: r.user_id,
      expiresAt: new Date(r.expires_at).toISOString(),
      revokedAt: r.revoked_at ? new Date(r.revoked_at).toISOString() : undefined,
      ipAddress: r.ip_address ?? undefined,
      userAgent: r.user_agent ?? undefined,
      createdAt: new Date(r.created_at).toISOString(),
    };
  }

  async revokeSession(jti: string): Promise<void> {
    await query('UPDATE user_sessions SET revoked_at = NOW() WHERE jti = $1', [jti]);
  }

  async revokeAllUserSessions(userId: string): Promise<void> {
    await query(
      'UPDATE user_sessions SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL',
      [userId],
    );
  }

  async resetDemoState(): Promise<void> {
    await withTransaction(async (client) => {
      await client.query(
        'TRUNCATE TABLE case_overrides, settlements, evidence_artifacts, obligations, rule_items, counterparties, workspaces RESTART IDENTITY CASCADE',
      );
      await client.query('DELETE FROM audit_logs');
      await client.query('DELETE FROM audit_leads');
      await seedWorkspacesTx(client);

      await client.query(
        `INSERT INTO audit_leads
           (id, company_name, contact_name, whatsapp_phone, email, pack_id, city, estimated_monthly_volume_m, notes, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [
          'lead_demo_01',
          'Reddington Valley Clinic & Diagnostics',
          'Dr. Femi Ogunbiyi',
          '+2348034419900',
          'cmd@reddingtonvalley.example.ng',
          'healthcare_hmo',
          'Victoria Island, Lagos',
          65,
          'Hygeia & AXA Mansard short-paid last 4 months of surgical claims.',
          'NEW',
        ],
      );

      await client.query(
        `INSERT INTO audit_logs (id, tenant_id, actor_type, actor_name, action, entity_type, entity_id, detail)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [
          `log_reset_${Date.now()}`,
          'system',
          'human',
          'Operator',
          'RESET_DEMO_DATA',
          'system',
          'all',
          'Reset all 5 Nigerian industry workspaces in PostgreSQL to clean baseline.',
        ],
      );
    });
  }
}
