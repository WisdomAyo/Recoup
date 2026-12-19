import crypto from 'node:crypto';
import {
  buildCounterpartyAppealPacket,
  buildExecutiveLeakageReport,
  computeCommissionKobo,
  formatNaira,
  nairaToKobo,
  parseNairaString,
  runAdditiveReconciliation,
  sumKobo,
  type AuditLogEntry,
  type AuditSummary,
  type CaseStatus,
  type Counterparty,
  type IndustryPackId,
  type Obligation,
  type ReconciliationEntry,
  type Settlement,
  type Tenant,
  type VarianceCategory,
} from '@recoupos/core';
import { defaultPackRegistry } from '@recoupos/packs';
import { ApiError } from '../middleware/error-handler.js';
import { validateUploadedFileMagicBytes } from '../middleware/security.middleware.js';
import { workspaceRepository } from '../repositories/workspace.repository.js';
import { apiCache } from './cache.service.js';
import {
  extractRowsFromPdfOrImage,
  parseSpreadsheetBuffer,
  type DocumentExtractionResult,
  type ParsedAuditRow,
} from './document-parser.service.js';
import { generateExecutiveLeakagePdf } from './pdf-report.service.js';

export interface PackAuditResponse extends AuditSummary {
  pack: ReturnType<typeof defaultPackRegistry.get>;
  tenant: Tenant;
  counterparties: Counterparty[];
  auditLogs: AuditLogEntry[];
}

export interface PortfolioOverview {
  totalExpectedKobo: number;
  totalSettledKobo: number;
  totalRecoverableLeakageKobo: number;
  totalRecoveredKobo: number;
  totalProjectedCommissionKobo: number;
  totalHitlPending: number;
  packs: Array<{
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
  }>;
}

export interface EntriesQueryOptions {
  status?: CaseStatus;
  category?: VarianceCategory;
  counterpartyId?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedEntriesResponse {
  packId: IndustryPackId;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  entries: ReconciliationEntry[];
}

const PACK_CACHE_TTL_MS = 60_000;
const PORTFOLIO_CACHE_TTL_MS = 60_000;

export class AuditService {
  invalidatePackCache(packId: IndustryPackId): void {
    apiCache.invalidateTag(`pack:${packId}`);
    apiCache.invalidateTag('portfolio');
  }

  /**
   * Computes live additive reconciliation for a pack workspace and merges any
   * persisted human approvals, dispatched appeals, or confirmed bank recoveries.
   * Cached in bounded read-through cache and immediately invalidated on writes.
   */
  async getPackAudit(packId: IndustryPackId): Promise<PackAuditResponse> {
    return apiCache.getOrSet(
      `audit:pack:${packId}`,
      async () => {
        const pack = defaultPackRegistry.get(packId);
        const [ws, overrides] = await Promise.all([
          workspaceRepository.getWorkspace(packId),
          workspaceRepository.getCaseOverrides(packId),
        ]);

        const summary = runAdditiveReconciliation({
          tenant: ws.tenant,
          pack,
          counterparties: ws.counterparties,
          ruleItems: ws.ruleItems,
          obligations: ws.obligations,
          settlements: ws.settlements,
          evidence: ws.evidence,
        });

        for (const entry of summary.entries) {
          const override = overrides[entry.id];
          if (override) {
            entry.status = override.status;
            entry.approvedBy = override.approvedBy;
            entry.recoveredKobo = override.recoveredKobo;
            if (override.status === 'APPEAL_READY' || override.status === 'APPEAL_SENT') {
              entry.needsHumanReview = false;
            }
          }
        }

        summary.totalRecoveredKobo = sumKobo(summary.entries.map((e) => e.recoveredKobo));
        summary.hitlQueueCount = summary.entries.filter(
          (e) => e.status === 'NEEDS_HITL_REVIEW',
        ).length;

        const recoveredByCp = new Map<string, number>();
        for (const entry of summary.entries) {
          recoveredByCp.set(
            entry.counterpartyId,
            (recoveredByCp.get(entry.counterpartyId) ?? 0) + entry.recoveredKobo,
          );
        }
        for (const cpSummary of summary.byCounterparty) {
          cpSummary.recoveredKobo = recoveredByCp.get(cpSummary.counterpartyId) ?? 0;
        }

        const auditLogs = await workspaceRepository.listAuditLogs(ws.tenant.id, 25);

        return {
          ...summary,
          pack,
          tenant: ws.tenant,
          counterparties: ws.counterparties,
          auditLogs,
        };
      },
      PACK_CACHE_TTL_MS,
      [`pack:${packId}`, 'portfolio'],
    );
  }

  /**
   * High-speed paginated & filterable query over reconciliation entries for
   * workspaces scaling to thousands of obligations.
   */
  async queryPackEntries(
    packId: IndustryPackId,
    opts: EntriesQueryOptions = {},
  ): Promise<PaginatedEntriesResponse> {
    const audit = await this.getPackAudit(packId);
    let filtered = audit.entries;

    if (opts.status) {
      filtered = filtered.filter((e) => e.status === opts.status);
    }
    if (opts.category) {
      filtered = filtered.filter((e) => e.varianceCategory === opts.category);
    }
    if (opts.counterpartyId) {
      filtered = filtered.filter((e) => e.counterpartyId === opts.counterpartyId);
    }
    if (opts.search?.trim()) {
      const q = opts.search.trim().toLowerCase();
      filtered = filtered.filter(
        (e) =>
          e.externalRef.toLowerCase().includes(q) ||
          e.subjectName.toLowerCase().includes(q) ||
          e.counterpartyName.toLowerCase().includes(q) ||
          e.lineDescription.toLowerCase().includes(q),
      );
    }

    const limit = Math.min(Math.max(1, opts.limit ?? 25), 100);
    const page = Math.max(1, opts.page ?? 1);
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const offset = (page - 1) * limit;

    return {
      packId,
      total,
      page,
      limit,
      totalPages,
      entries: filtered.slice(offset, offset + limit),
    };
  }

  /** Cross-industry portfolio rollup across all 5 Nigerian packs (parallelized + cached). */
  async getPortfolioOverview(): Promise<PortfolioOverview> {
    return apiCache.getOrSet(
      'audit:portfolio',
      async () => {
        const packs = defaultPackRegistry.list();
        const summaries = await Promise.all(packs.map((pack) => this.getPackAudit(pack.id)));

        return {
          totalExpectedKobo: sumKobo(summaries.map((s) => s.totalExpectedKobo)),
          totalSettledKobo: sumKobo(summaries.map((s) => s.totalSettledKobo)),
          totalRecoverableLeakageKobo: sumKobo(
            summaries.map((s) => s.totalRecoverableLeakageKobo),
          ),
          totalRecoveredKobo: sumKobo(summaries.map((s) => s.totalRecoveredKobo)),
          totalProjectedCommissionKobo: sumKobo(summaries.map((s) => s.estimatedCommissionKobo)),
          totalHitlPending: summaries.reduce((acc, s) => acc + s.hitlQueueCount, 0),
          packs: summaries.map((s) => ({
            packId: s.packId,
            name: s.pack.name,
            shortName: s.pack.shortName,
            subdomain: s.pack.subdomain,
            accentColor: s.pack.accentColor,
            tenantName: s.tenant.name,
            city: s.tenant.city,
            leakageRatePct: s.leakageRatePct,
            recoverableLeakageKobo: s.totalRecoverableLeakageKobo,
            recoveredKobo: s.totalRecoveredKobo,
            estimatedCommissionKobo: s.estimatedCommissionKobo,
            hitlQueueCount: s.hitlQueueCount,
          })),
        };
      },
      PORTFOLIO_CACHE_TTL_MS,
      ['portfolio'],
    );
  }

  async approveHitlEntry(
    packId: IndustryPackId,
    entryId: string,
    reviewerName: string,
  ): Promise<PackAuditResponse> {
    const audit = await this.getPackAudit(packId);
    const entry = audit.entries.find((e) => e.id === entryId);
    if (!entry) throw new ApiError(404, `Reconciliation entry ${entryId} not found`);

    await workspaceRepository.setCaseOverride(packId, entryId, {
      status: 'APPEAL_READY',
      approvedBy: reviewerName,
      recoveredKobo: entry.recoveredKobo,
      updatedAt: new Date().toISOString(),
    });

    await workspaceRepository.appendAuditLog({
      tenantId: audit.tenant.id,
      actorType: 'human',
      actorName: reviewerName,
      action: 'HITL_APPROVED',
      entityType: 'reconciliation_entry',
      entityId: entryId,
      detail: `Approved forensic match & variance classification (${entry.varianceCategory}) for ${entry.externalRef} (${formatNaira(entry.recoverableKobo)}).`,
    });

    this.invalidatePackCache(packId);
    return this.getPackAudit(packId);
  }

  async dispatchAppeal(
    packId: IndustryPackId,
    entryId: string,
    actorName: string,
  ): Promise<PackAuditResponse> {
    const audit = await this.getPackAudit(packId);
    const entry = audit.entries.find((e) => e.id === entryId);
    if (!entry) throw new ApiError(404, `Reconciliation entry ${entryId} not found`);

    await workspaceRepository.setCaseOverride(packId, entryId, {
      status: 'APPEAL_SENT',
      approvedBy: entry.approvedBy ?? actorName,
      recoveredKobo: entry.recoveredKobo,
      updatedAt: new Date().toISOString(),
    });

    await workspaceRepository.appendAuditLog({
      tenantId: audit.tenant.id,
      actorType: 'agent',
      actorName: 'Appeal Dispatcher Agent',
      action: 'APPEAL_DISPATCHED',
      entityType: 'reconciliation_entry',
      entityId: entryId,
      detail: `Dispatched clause-backed appeal for ${entry.externalRef} to ${entry.counterpartyName} claiming ${formatNaira(entry.recoverableKobo)}.`,
    });

    this.invalidatePackCache(packId);
    return this.getPackAudit(packId);
  }

  async markRecovered(
    packId: IndustryPackId,
    entryId: string,
    recoveredNaira: number | undefined,
    actorName: string,
  ): Promise<PackAuditResponse> {
    const audit = await this.getPackAudit(packId);
    const entry = audit.entries.find((e) => e.id === entryId);
    if (!entry) throw new ApiError(404, `Reconciliation entry ${entryId} not found`);

    const recoveredKobo =
      typeof recoveredNaira === 'number' && recoveredNaira > 0
        ? Math.round(recoveredNaira * 100)
        : entry.recoverableKobo;

    const commissionKobo = computeCommissionKobo(recoveredKobo, audit.tenant.recoveryFeeBps);

    await workspaceRepository.setCaseOverride(packId, entryId, {
      status: 'RECOVERED',
      approvedBy: actorName,
      recoveredKobo,
      updatedAt: new Date().toISOString(),
    });

    await workspaceRepository.appendAuditLog({
      tenantId: audit.tenant.id,
      actorType: 'human',
      actorName,
      action: 'RECOVERY_SETTLED',
      entityType: 'reconciliation_entry',
      entityId: entryId,
      detail: `Verified bank credit of ${formatNaira(recoveredKobo)} on ${entry.externalRef}. Auto-invoiced RecoupOS outcome commission: ${formatNaira(commissionKobo)}.`,
    });

    this.invalidatePackCache(packId);
    return this.getPackAudit(packId);
  }

  async generateExecutiveReport(
    packId: IndustryPackId,
  ): Promise<{ reportText: string; generatedAt: string }> {
    const audit = await this.getPackAudit(packId);
    const generatedAt = new Date().toISOString();
    const reportText = buildExecutiveLeakageReport(audit.tenant, audit.pack, audit, generatedAt);
    return { reportText, generatedAt };
  }

  async generateExecutiveReportPdf(
    packId: IndustryPackId,
  ): Promise<{ buffer: Buffer; fileName: string }> {
    const audit = await this.getPackAudit(packId);
    const buffer = await generateExecutiveLeakagePdf(audit.tenant, audit.pack, audit);
    const slug = audit.tenant.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 36);
    return {
      buffer,
      fileName: `RecoupOS-Leakage-Report-${slug}.pdf`,
    };
  }

  async generateAppealPacket(packId: IndustryPackId, counterpartyId: string) {
    const audit = await this.getPackAudit(packId);
    const counterparty = audit.counterparties.find((c) => c.id === counterpartyId);
    if (!counterparty) {
      throw new ApiError(404, `Counterparty ${counterpartyId} not found in pack ${packId}`);
    }
    return buildCounterpartyAppealPacket(audit.tenant, audit.pack, counterparty, audit.entries);
  }

  /**
   * Commits normalized rows from Excel, CSV, or Gemini PDF extraction atomically
   * into the additive PostgreSQL ledger.
   */
  async ingestParsedRows(
    packId: IndustryPackId,
    rows: readonly ParsedAuditRow[],
    meta: { sourceLabel: string; extractor: string; counterpartyId?: string; actorName?: string },
  ): Promise<{ importedCount: number; audit: PackAuditResponse }> {
    const ws = await workspaceRepository.getWorkspace(packId);
    const targetCp =
      ws.counterparties.find((c) => c.id === meta.counterpartyId) ?? ws.counterparties[0];
    if (!targetCp) throw new ApiError(400, 'No counterparty configured for pack');

    const newObligations: Obligation[] = [];
    const newSettlements: Settlement[] = [];
    const today = new Date().toISOString().slice(0, 10);
    const batchNonce = crypto.randomBytes(3).toString('hex');
    const ts = Date.now();

    rows.forEach((row, index) => {
      const expectedKobo = nairaToKobo(row.expectedNaira);
      const paidKobo = nairaToKobo(row.paidNaira);
      const obId = `ob_imp_${ts}_${batchNonce}_${index}`;

      newObligations.push({
        id: obId,
        tenantId: ws.tenant.id,
        counterpartyId: targetCp.id,
        externalRef: row.ref || `ROW-${index + 1}`,
        subjectName: row.subject || 'Imported Record',
        lineDescription: row.description || 'Imported Line Item',
        serviceDate: today,
        dueDate: today,
        expectedKobo,
        authCode: row.authCode,
      });

      if (paidKobo > 0 || row.reason.length > 0 || !row.bankVerified) {
        newSettlements.push({
          id: `st_imp_${ts}_${batchNonce}_${index}`,
          tenantId: ws.tenant.id,
          counterpartyId: targetCp.id,
          externalRef: row.ref || `ROW-${index + 1}`,
          payerName: row.subject || targetCp.name,
          narration: row.reason || `Imported settlement for ${row.ref}`,
          settledDate: today,
          paidKobo,
          bankSessionId: `IMP-${ts}-${batchNonce}-${index}`,
          bankVerified: row.bankVerified,
          remittanceReason: row.reason || undefined,
        });
      }
    });

    if (newObligations.length === 0) {
      throw new ApiError(400, 'No valid rows extracted to reconcile.');
    }

    await workspaceRepository.appendObligationsAndSettlements(
      packId,
      newObligations,
      newSettlements,
    );
    await workspaceRepository.appendAuditLog({
      tenantId: ws.tenant.id,
      actorType: meta.extractor.includes('gemini') ? 'agent' : 'human',
      actorName:
        meta.actorName ??
        (meta.extractor.includes('gemini')
          ? 'Gemini 4 Document Extractor'
          : 'Spreadsheet Audit Upload'),
      action: 'DOCUMENT_BATCH_AUDITED',
      entityType: 'batch',
      entityId: packId,
      detail: `Parsed "${meta.sourceLabel}" via ${meta.extractor} -> audited ${newObligations.length} row(s) against ${targetCp.name}.`,
    });

    this.invalidatePackCache(packId);
    return {
      importedCount: newObligations.length,
      audit: await this.getPackAudit(packId),
    };
  }

  /**
   * Handles real multipart uploads (.xlsx, .xls, .csv, .pdf, .png, .jpg, .webp)
   * with strict magic-byte signature validation before parsing.
   */
  async ingestUploadedFile(
    packId: IndustryPackId,
    file: { originalname: string; mimetype: string; buffer: Buffer },
    counterpartyId?: string,
    actorName?: string,
  ): Promise<{
    extraction: DocumentExtractionResult;
    importedCount: number;
    audit: PackAuditResponse;
  }> {
    const name = file.originalname || 'upload';
    const mime = (file.mimetype || '').toLowerCase();

    // Security: verify real binary header matches file extension & block executables
    validateUploadedFileMagicBytes(file.buffer, name);

    const isSpreadsheet =
      /\.(xlsx|xls|csv)$/i.test(name) ||
      mime.includes('spreadsheet') ||
      mime.includes('excel') ||
      mime.includes('csv');
    const isPdfOrImage =
      /\.(pdf|png|jpe?g|webp)$/i.test(name) ||
      mime === 'application/pdf' ||
      mime.startsWith('image/');

    let extraction: DocumentExtractionResult;
    if (isSpreadsheet) {
      extraction = parseSpreadsheetBuffer(file.buffer, name);
    } else if (isPdfOrImage) {
      extraction = await extractRowsFromPdfOrImage(file.buffer, name, mime, packId);
    } else {
      throw new ApiError(
        415,
        `Unsupported file type "${name}". Please upload .xlsx, .xls, .csv, .pdf, .png, or .jpg.`,
      );
    }

    const ingested = await this.ingestParsedRows(packId, extraction.rows, {
      sourceLabel: name,
      extractor: extraction.extractor,
      counterpartyId,
      actorName,
    });

    return {
      extraction,
      ...ingested,
    };
  }

  /**
   * Ingests raw CSV lines pasted by an operator.
   * Format: ref,subject,description,expected_naira,paid_naira,reason,bank_verified
   */
  async ingestCsvBatch(
    packId: IndustryPackId,
    csvText: string,
    counterpartyId?: string,
    actorName?: string,
  ): Promise<{ importedCount: number; audit: PackAuditResponse }> {
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length === 0) {
      throw new ApiError(400, 'CSV input is empty');
    }

    const dataLines = /^ref\s*,/i.test(lines[0]) ? lines.slice(1) : lines;
    const rows: ParsedAuditRow[] = [];

    dataLines.forEach((line, index) => {
      const cols = line.split(',').map((c) => c.trim());
      if (cols.length < 4) return;
      const [
        ref,
        subject,
        description,
        expectedRaw,
        paidRaw = '0',
        reason = '',
        verifiedRaw = 'true',
      ] = cols;
      const expectedKobo = parseNairaString(expectedRaw) ?? 0;
      const paidKobo = parseNairaString(paidRaw) ?? 0;
      rows.push({
        ref: ref || `CSV-${index + 1}`,
        subject: subject || 'Imported Record',
        description: description || 'Imported Line Item',
        expectedNaira: expectedKobo / 100,
        paidNaira: paidKobo / 100,
        reason,
        bankVerified: verifiedRaw.toLowerCase() !== 'false',
      });
    });

    if (rows.length === 0) {
      throw new ApiError(
        400,
        'No valid CSV rows parsed. Format: ref,subject,description,expected_naira,paid_naira,reason,bank_verified',
      );
    }

    return this.ingestParsedRows(packId, rows, {
      sourceLabel: 'CSV Batch Paste',
      extractor: 'csv-deterministic',
      counterpartyId,
      actorName: actorName ?? 'Operations CSV Upload',
    });
  }
}

export const auditService = new AuditService();
