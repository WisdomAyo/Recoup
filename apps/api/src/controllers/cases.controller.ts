import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { auditService } from '../services/audit.service.js';
import { parsePackId, readParam } from './packs.controller.js';

const approveSchema = z.object({
  reviewerName: z.string().min(2).default('Operations Reviewer'),
});

const recoverSchema = z.object({
  recoveredNaira: z.number().positive().optional(),
  actorName: z.string().min(2).default('Accounts Desk'),
});

export const casesController = {
  approveHitl(req: Request, res: Response, next: NextFunction): void {
    try {
      const packId = parsePackId(req.params.packId);
      const { reviewerName } = approveSchema.parse(req.body ?? {});
      const updated = auditService.approveHitlEntry(
        packId,
        readParam(req.params.entryId),
        reviewerName,
      );
      res.json(updated);
    } catch (err) {
      next(err);
    }
  },

  dispatchAppeal(req: Request, res: Response, next: NextFunction): void {
    try {
      const packId = parsePackId(req.params.packId);
      const { reviewerName } = approveSchema.parse(req.body ?? {});
      const updated = auditService.dispatchAppeal(
        packId,
        readParam(req.params.entryId),
        reviewerName,
      );
      res.json(updated);
    } catch (err) {
      next(err);
    }
  },

  markRecovered(req: Request, res: Response, next: NextFunction): void {
    try {
      const packId = parsePackId(req.params.packId);
      const { recoveredNaira, actorName } = recoverSchema.parse(req.body ?? {});
      const updated = auditService.markRecovered(
        packId,
        readParam(req.params.entryId),
        recoveredNaira,
        actorName,
      );
      res.json(updated);
    } catch (err) {
      next(err);
    }
  },

  getExecutiveReport(req: Request, res: Response, next: NextFunction): void {
    try {
      const packId = parsePackId(req.params.packId);
      res.json(auditService.generateExecutiveReport(packId));
    } catch (err) {
      next(err);
    }
  },

  async downloadExecutiveReportPdf(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const packId = parsePackId(req.params.packId);
      const { buffer, fileName } = await auditService.generateExecutiveReportPdf(packId);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      res.send(buffer);
    } catch (err) {
      next(err);
    }
  },

  getCounterpartyAppealPacket(req: Request, res: Response, next: NextFunction): void {
    try {
      const packId = parsePackId(req.params.packId);
      res.json(
        auditService.generateAppealPacket(packId, readParam(req.params.counterpartyId)),
      );
    } catch (err) {
      next(err);
    }
  },
};
