import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import type { CaseStatus, IndustryPackId, VarianceCategory } from '@recoupos/core';
import { defaultPackRegistry } from '@recoupos/packs';
import { ApiError } from '../middleware/error-handler.js';
import { workspaceRepository } from '../repositories/workspace.repository.js';
import { auditService } from '../services/audit.service.js';
import { apiCache } from '../services/cache.service.js';
import { buildSampleWorkbookBuffer } from '../services/document-parser.service.js';

const packIdSchema = z.enum([
  'healthcare_hmo',
  'wholesale_trade',
  'logistics_ports',
  'estates_facilities',
  'credit_mfb',
]);

const csvUploadSchema = z.object({
  csvText: z.string().min(5).max(1_000_000),
  counterpartyId: z.string().max(120).optional(),
});

const entriesQuerySchema = z.object({
  status: z.string().optional(),
  category: z.string().optional(),
  counterpartyId: z.string().optional(),
  search: z.string().max(120).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export function readParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? '') : (value ?? '');
}

export function parsePackId(raw: string | string[] | undefined): IndustryPackId {
  return packIdSchema.parse(readParam(raw));
}

export const packsController = {
  listPacks(_req: Request, res: Response): void {
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json({ packs: defaultPackRegistry.list() });
  },

  async getPortfolio(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const overview = await auditService.getPortfolioOverview();
      res.json(overview);
    } catch (err) {
      next(err);
    }
  },

  async getPackAudit(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const packId = parsePackId(req.params.packId);
      const audit = await auditService.getPackAudit(packId);
      res.json(audit);
    } catch (err) {
      next(err);
    }
  },

  async getPackEntries(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const packId = parsePackId(req.params.packId);
      const q = entriesQuerySchema.parse(req.query);
      const data = await auditService.queryPackEntries(packId, {
        status: q.status as CaseStatus | undefined,
        category: q.category as VarianceCategory | undefined,
        counterpartyId: q.counterpartyId,
        search: q.search,
        page: q.page,
        limit: q.limit,
      });
      res.json(data);
    } catch (err) {
      next(err);
    }
  },

  async ingestCsv(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const packId = parsePackId(req.params.packId);
      const body = csvUploadSchema.parse(req.body);
      const result = await auditService.ingestCsvBatch(
        packId,
        body.csvText,
        body.counterpartyId,
        req.auth?.user.fullName,
      );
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
        throw new ApiError(
          400,
          'No file uploaded. Send multipart form-data with field name "file".',
        );
      }
      const counterpartyId =
        typeof req.body?.counterpartyId === 'string' && req.body.counterpartyId
          ? req.body.counterpartyId
          : undefined;
      const result = await auditService.ingestUploadedFile(
        packId,
        file,
        counterpartyId,
        req.auth?.user.fullName,
      );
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

  async resetDemo(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await workspaceRepository.resetDemoState();
      apiCache.invalidateTag('portfolio');
      for (const pack of defaultPackRegistry.list()) {
        apiCache.invalidateTag(`pack:${pack.id}`);
      }
      const portfolio = await auditService.getPortfolioOverview();
      res.json({ ok: true, portfolio });
    } catch (err) {
      next(err);
    }
  },
};
