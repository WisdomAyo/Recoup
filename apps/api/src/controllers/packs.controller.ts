import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import type { IndustryPackId } from '@recoupos/core';
import { defaultPackRegistry } from '@recoupos/packs';
import { auditService } from '../services/audit.service.js';
import { buildSampleWorkbookBuffer } from '../services/document-parser.service.js';
import { ApiError } from '../middleware/error-handler.js';
import { workspaceRepository } from '../repositories/workspace.repository.js';

const packIdSchema = z.enum([
  'healthcare_hmo',
  'wholesale_trade',
  'logistics_ports',
  'estates_facilities',
  'credit_mfb',
]);

const csvUploadSchema = z.object({
  csvText: z.string().min(5),
  counterpartyId: z.string().optional(),
});

export function readParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? '') : (value ?? '');
}

export function parsePackId(raw: string | string[] | undefined): IndustryPackId {
  return packIdSchema.parse(readParam(raw));
}

export const packsController = {
  listPacks(_req: Request, res: Response): void {
    res.json({ packs: defaultPackRegistry.list() });
  },

  getPortfolio(_req: Request, res: Response): void {
    res.json(auditService.getPortfolioOverview());
  },

  getPackAudit(req: Request, res: Response, next: NextFunction): void {
    try {
      const packId = parsePackId(req.params.packId);
      res.json(auditService.getPackAudit(packId));
    } catch (err) {
      next(err);
    }
  },

  ingestCsv(req: Request, res: Response, next: NextFunction): void {
    try {
      const packId = parsePackId(req.params.packId);
      const body = csvUploadSchema.parse(req.body);
      const result = auditService.ingestCsvBatch(packId, body.csvText, body.counterpartyId);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },

  async uploadAuditFile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const packId = parsePackId(req.params.packId);
      const file = req.file;
      if (!file) {
        throw new ApiError(400, 'No file uploaded. Send multipart form-data with field name "file".');
      }
      const counterpartyId =
        typeof req.body?.counterpartyId === 'string' && req.body.counterpartyId
          ? req.body.counterpartyId
          : undefined;
      const result = await auditService.ingestUploadedFile(packId, file, counterpartyId);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },

  downloadSampleXlsx(req: Request, res: Response, next: NextFunction): void {
    try {
      const packId = parsePackId(req.params.packId);
      const buffer = buildSampleWorkbookBuffer(packId);
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="RecoupOS-Sample-${packId}.xlsx"`,
      );
      res.send(buffer);
    } catch (err) {
      next(err);
    }
  },

  resetDemo(_req: Request, res: Response): void {
    workspaceRepository.resetDemoState();
    res.json({ ok: true, portfolio: auditService.getPortfolioOverview() });
  },
};
