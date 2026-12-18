import {
  buildCounterpartyAppealPacket,
  buildExecutiveLeakageReport,
  computeCommissionKobo,
  formatNaira,
  nairaToKobo,
  parseNairaString,
  runAdditiveReconciliation,
  sumKobo,
  type AuditSummary,
  type IndustryPackId,
  type Obligation,
  type Settlement,
} from '@recoupos/core';
import { defaultPackRegistry } from '@recoupos/packs';
import { ApiError } from '../middleware/error-handler.js';
import { workspaceRepository } from '../repositories/workspace.repository.js';
import {
  extractRowsFromPdfOrImage,
  parseSpreadsheetBuffer,
  type DocumentExtractionResult,
  type ParsedAuditRow,
} from './document-parser.service.js';
import { generateExecutiveLeakagePdf } from './pdf-report.service.js';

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

export class AuditService {
  /**
   * Computes live additive reconciliation for a pack workspace and merges any
   * persisted human approvals, dispatched appeals, or confirmed bank recoveries.
   */
  getPackAudit(packId: IndustryPackId): AuditSummary & {
    pack: ReturnType<typeof defaultPackRegistry.get>;
    tenant: ReturnType<typeof workspaceRepository.getWorkspace>['tenant'];
    counterparties: ReturnType<typeof workspaceRepository.getWorkspace>['counterparties'];
    auditLogs: ReturnType<typeof workspaceRepository.listAuditLogs>;
  } {
    const pack = defaultPackRegistry.get(packId);
    const ws = workspaceRepository.getWorkspace(packId);

    const summary = runAdditiveReconciliation({
      tenant: ws.tenant,
      pack,
      counterparties: ws.counterparties,
      ruleItems: ws.ruleItems,
      obligations: ws.obligations,
      settlements: ws.settlements,
      evidence: ws.evidence,
    });

    // Apply persisted case transitions (HITL approved, appeal sent, cash recovered)
    for (const entry of summary.entries) {
      const override = workspaceRepository.getCaseOverride(packId, entry.id);
      if (override) {
        entry.status = override.status;
        entry.approvedBy = override.approvedBy;
        entry.recoveredKobo = override.recoveredKobo;
        if (override.status === 'APPEAL_READY' || override.status === 'APPEAL_SENT') {
          entry.needsHumanReview = false;
        }
      }
    }

    // Recompute dynamic recovered & HITL rollups deterministically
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

    return {
      ...summary,
      pack,
      tenant: ws.tenant,
      counterparties: ws.counterparties,
      auditLogs: workspaceRepository.listAuditLogs(ws.tenant.id, 25),
    };
  }

  /** Cross-industry portfolio rollup across all 5 Nigerian packs. */
  getPortfolioOverview(): PortfolioOverview {
    const packs = defaultPackRegistry.list();
    const summaries = packs.map((pack) => this.getPackAudit(pack.id));

    return {
      totalExpectedKobo: sumKobo(summaries.map((s) => s.totalExpectedKobo)),
      totalSettledKobo: sumKobo(summaries.map((s) => s.totalSettledKobo)),
      totalRecoverableLeakageKobo: sumKobo(summaries.map((s) => s.totalRecoverableLeakageKobo)),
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
  }

  approveHitlEntry(packId: IndustryPackId, entryId: string, reviewerName: string) {
    const audit = this.getPackAudit(packId);
    const entry = audit.entries.find((e) => e.id === entryId);
    if (!entry) throw new ApiError(404, `Reconciliation entry ${entryId} not found`);

    workspaceRepository.setCaseOverride(packId, entryId, {
      status: 'APPEAL_READY',
      approvedBy: reviewerName,
      recoveredKobo: entry.recoveredKobo,
      updatedAt: new Date().toISOString(),
    });

    workspaceRepository.appendAuditLog({
      tenantId: audit.tenant.id,
      actorType: 'human',
      actorName: reviewerName,
      action: 'HITL_APPROVED',
      entityType: 'reconciliation_entry',
      entityId: entryId,
      detail: `Approved forensic match & variance classification (${entry.varianceCategory}) for ${entry.externalRef} (${formatNaira(entry.recoverableKobo)}).`,
    });

    return this.getPackAudit(packId);
  }

  dispatchAppeal(packId: IndustryPackId, entryId: string, actorName: string) {
    const audit = this.getPackAudit(packId);
    const entry = audit.entries.find((e) => e.id === entryId);
    if (!entry) throw new ApiError(404, `Reconciliation entry ${entryId} not found`);

    workspaceRepository.setCaseOverride(packId, entryId, {
      status: 'APPEAL_SENT',
      approvedBy: entry.approvedBy ?? actorName,
      recoveredKobo: entry.recoveredKobo,
      updatedAt: new Date().toISOString(),
    });

    workspaceRepository.appendAuditLog({
      tenantId: audit.tenant.id,
      actorType: 'agent',
      actorName: 'Appeal Dispatcher Agent',
      action: 'APPEAL_DISPATCHED',
      entityType: 'reconciliation_entry',
      entityId: entryId,
      detail: `Dispatched clause-backed appeal for ${entry.externalRef} to ${entry.counterpartyName} claiming ${formatNaira(entry.recoverableKobo)}.`,
    });

    return this.getPackAudit(packId);
  }

  markRecovered(
    packId: IndustryPackId,
    entryId: string,
    recoveredNaira: number | undefined,
    actorName: string,
  ) {
    const audit = this.getPackAudit(packId);
    const entry = audit.entries.find((e) => e.id === entryId);
    if (!entry) throw new ApiError(404, `Reconciliation entry ${entryId} not found`);

    const recoveredKobo =
      typeof recoveredNaira === 'number' && recoveredNaira > 0
        ? Math.round(recoveredNaira * 100)
        : entry.recoverableKobo;

    const commissionKobo = computeCommissionKobo(recoveredKobo, audit.tenant.recoveryFeeBps);

    workspaceRepository.setCaseOverride(packId, entryId, {
      status: 'RECOVERED',
      approvedBy: actorName,
      recoveredKobo,
      updatedAt: new Date().toISOString(),
    });

    workspaceRepository.appendAuditLog({
      tenantId: audit.tenant.id,
      actorType: 'human',
      actorName,
      action: 'RECOVERY_SETTLED',
      entityType: 'reconciliation_entry',
      entityId: entryId,
      detail: `Verified bank credit of ${formatNaira(recoveredKobo)} on ${entry.externalRef}. Auto-invoiced RecoupOS outcome commission: ${formatNaira(commissionKobo)}.`,
    });

    return this.getPackAudit(packId);
  }

  generateExecutiveReport(packId: IndustryPackId): { reportText: string; generatedAt: string } {
    const audit = this.getPackAudit(packId);
    const generatedAt = new Date().toISOString();
    const reportText = buildExecutiveLeakageReport(audit.tenant, audit.pack, audit, generatedAt);
    return { reportText, generatedAt };
  }

  async generateExecutiveReportPdf(
    packId: IndustryPackId,
  ): Promise<{ buffer: Buffer; fileName: string }> {
    const audit = this.getPackAudit(packId);
    const buffer = await generateExecutiveLeakagePdf(audit.tenant, audit.pack, audit);
    const slug = audit.tenant.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 36);
    return {
      buffer,
      fileName: `RecoupOS-Leakage-Report-${slug}.pdf`,
    };
  }

  /**
   * Commits normalized rows from Excel, CSV, or Gemini PDF extraction into the additive ledger.
   */
  ingestParsedRows(
    packId: IndustryPackId,
    rows: readonly ParsedAuditRow[],
    meta: { sourceLabel: string; extractor: string; counterpartyId?: string },
  ) {
    const ws = workspaceRepository.getWorkspace(packId);
    const targetCp =
      ws.counterparties.find((c) => c.id === meta.counterpartyId) ?? ws.counterparties[0];
    if (!targetCp) throw new ApiError(400, 'No counterparty configured for pack');

    const newObligations: Obligation[] = [];
    const newSettlements: Settlement[] = [];
    const today = new Date().toISOString().slice(0, 10);

    rows.forEach((row, index) => {
      const expectedKobo = nairaToKobo(row.expectedNaira);
      const paidKobo = nairaToKobo(row.paidNaira);
      const obId = `ob_imp_${Date.now()}_${index}`;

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
          id: `st_imp_${Date.now()}_${index}`,
          tenantId: ws.tenant.id,
          counterpartyId: targetCp.id,
          externalRef: row.ref || `ROW-${index + 1}`,
          payerName: row.subject || targetCp.name,
          narration: row.reason || `Imported settlement for ${row.ref}`,
          settledDate: today,
          paidKobo,
          bankSessionId: `IMP-${Date.now()}-${index}`,
          bankVerified: row.bankVerified,
          remittanceReason: row.reason || undefined,
        });
      }
    });

    if (newObligations.length === 0) {
      throw new ApiError(400, 'No valid rows extracted to reconcile.');
    }

    workspaceRepository.appendObligationsAndSettlements(packId, newObligations, newSettlements);
    workspaceRepository.appendAuditLog({
      tenantId: ws.tenant.id,
      actorType: meta.extractor.includes('gemini') ? 'agent' : 'human',
      actorName: meta.extractor.includes('gemini')
        ? 'Gemini 4 Document Extractor'
        : 'Spreadsheet Audit Upload',
      action: 'DOCUMENT_BATCH_AUDITED',
      entityType: 'batch',
      entityId: packId,
      detail: `Parsed "${meta.sourceLabel}" via ${meta.extractor} -> audited ${newObligations.length} row(s) against ${targetCp.name}.`,
    });

    return {
      importedCount: newObligations.length,
      audit: this.getPackAudit(packId),
    };
  }

  /**
   * Handles real multipart uploads (.xlsx, .xls, .csv, .pdf, .png, .jpg, .webp).
   */
  async ingestUploadedFile(
    packId: IndustryPackId,
    file: { originalname: string; mimetype: string; buffer: Buffer },
    counterpartyId?: string,
  ): Promise<{
    extraction: DocumentExtractionResult;
    importedCount: number;
    audit: ReturnType<AuditService['getPackAudit']>;
  }> {
    const name = file.originalname || 'upload';
    const mime = (file.mimetype || '').toLowerCase();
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
        400,
        `Unsupported file type "${name}". Please upload .xlsx, .xls, .csv, .pdf, .png, or .jpg.`,
      );
    }

    const ingested = this.ingestParsedRows(packId, extraction.rows, {
      sourceLabel: name,
      extractor: extraction.extractor,
      counterpartyId,
    });

    return {
      extraction,
      ...ingested,
    };
  }

  generateAppealPacket(packId: IndustryPackId, counterpartyId: string) {
    const audit = this.getPackAudit(packId);
    const counterparty = audit.counterparties.find((c) => c.id === counterpartyId);
    if (!counterparty) {
      throw new ApiError(404, `Counterparty ${counterpartyId} not found in pack ${packId}`);
    }
    return buildCounterpartyAppealPacket(audit.tenant, audit.pack, counterparty, audit.entries);
  }

  /**
   * Ingests raw CSV lines pasted or uploaded by a Nigerian business owner
   * Columns: ref,subject,description,expected_naira,paid_naira,reason,bank_verified
   */
  ingestCsvBatch(packId: IndustryPackId, csvText: string, counterpartyId?: string) {
    const ws = workspaceRepository.getWorkspace(packId);
    const targetCp =
      ws.counterparties.find((c) => c.id === counterpartyId) ?? ws.counterparties[0];
    if (!targetCp) throw new ApiError(400, 'No counterparty configured for pack');

    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length === 0) {
      throw new ApiError(400, 'CSV input is empty');
    }

    const dataLines = /^ref\s*,/i.test(lines[0]) ? lines.slice(1) : lines;
    const newObligations: Obligation[] = [];
    const newSettlements: Settlement[] = [];
    const today = new Date().toISOString().slice(0, 10);

    dataLines.forEach((line, index) => {
      const cols = line.split(',').map((c) => c.trim());
      if (cols.length < 4) return;

      const [ref, subject, description, expectedRaw, paidRaw = '0', reason = '', verifiedRaw = 'true'] = cols;
      const expectedKobo = parseNairaString(expectedRaw) ?? 0;
      const paidKobo = parseNairaString(paidRaw) ?? 0;
      const bankVerified = verifiedRaw.toLowerCase() !== 'false';

      const obId = `ob_csv_${Date.now()}_${index}`;
      newObligations.push({
        id: obId,
        tenantId: ws.tenant.id,
        counterpartyId: targetCp.id,
        externalRef: ref || `CSV-${index + 1}`,
        subjectName: subject || 'Imported Record',
        lineDescription: description || 'Imported Line Item',
        serviceDate: today,
        dueDate: today,
        expectedKobo,
      });

      if (paidKobo > 0 || reason.length > 0 || !bankVerified) {
        newSettlements.push({
          id: `st_csv_${Date.now()}_${index}`,
          tenantId: ws.tenant.id,
          counterpartyId: targetCp.id,
          externalRef: ref || `CSV-${index + 1}`,
          payerName: subject || targetCp.name,
          narration: reason || `Imported settlement for ${ref}`,
          settledDate: today,
          paidKobo,
          bankSessionId: `CSV-IMP-${Date.now()}-${index}`,
          bankVerified,
          remittanceReason: reason || undefined,
        });
      }
    });

    if (newObligations.length === 0) {
      throw new ApiError(
        400,
        'No valid CSV rows parsed. Format: ref,subject,description,expected_naira,paid_naira,reason,bank_verified',
      );
    }

    workspaceRepository.appendObligationsAndSettlements(packId, newObligations, newSettlements);
    workspaceRepository.appendAuditLog({
      tenantId: ws.tenant.id,
      actorType: 'human',
      actorName: 'Operations Upload',
      action: 'CSV_BATCH_AUDITED',
      entityType: 'batch',
      entityId: packId,
      detail: `Imported and forensically audited ${newObligations.length} new line item(s) against ${targetCp.name}.`,
    });

    return {
      importedCount: newObligations.length,
      audit: this.getPackAudit(packId),
    };
  }
}

export const auditService = new AuditService();
