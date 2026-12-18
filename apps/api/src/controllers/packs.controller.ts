import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import type { IndustryPackId } from '@recoupos/core';
import { defaultPackRegistry } from '@recoupos/packs';
import { auditService } from '../services/audit.service.js';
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

  resetDemo(_req: Request, res: Response): void {
    workspaceRepository.resetDemoState();
    res.json({ ok: true, portfolio: auditService.getPortfolioOverview() });
  },
};
