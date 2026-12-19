import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { auditService } from '../services/audit.service.js';
import { parsePackId, readParam } from './packs.controller.js';

const approveSchema = z.object({
  reviewerName: z.string().trim().min(2).max(120).optional(),
});

const recoverSchema = z.object({
  recoveredNaira: z.number().positive().optional(),
  actorName: z.string().trim().min(2).max(120).optional(),
});

export const casesController = {
  async approveHitl(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const packId = parsePackId(req.params.packId);
      const body = approveSchema.parse(req.body ?? {});
      const reviewerName = req.auth?.user.fullName ?? body.reviewerName ?? 'Operations Reviewer';
      const updated = await auditService.approveHitlEntry(
        packId,
        readParam(req.params.entryId),
        reviewerName,
      );
      res.json(updated);
    } catch (err) {
      next(err);
    }
  },

  async dispatchAppeal(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const packId = parsePackId(req.params.packId);
      const body = approveSchema.parse(req.body ?? {});
      const actorName = req.auth?.user.fullName ?? body.reviewerName ?? 'Recovery Desk';
      const updated = await auditService.dispatchAppeal(
        packId,
        readParam(req.params.entryId),
        actorName,
      );
      res.json(updated);
    } catch (err) {
      next(err);
    }
  },

  async markRecovered(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const packId = parsePackId(req.params.packId);
      const body = recoverSchema.parse(req.body ?? {});
      const actorName = req.auth?.user.fullName ?? body.actorName ?? 'Accounts Desk';
      const updated = await auditService.markRecovered(
        packId,
        readParam(req.params.entryId),
        body.recoveredNaira,
        actorName,
      );
      res.json(updated);
    } catch (err) {
      next(err);
    }
  },

  async getExecutiveReport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const packId = parsePackId(req.params.packId);
      const report = await auditService.generateExecutiveReport(packId);
      res.json(report);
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

  async getCounterpartyAppealPacket(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const packId = parsePackId(req.params.packId);
      const packet = await auditService.generateAppealPacket(
        packId,
        readParam(req.params.counterpartyId),
      );
      res.json(packet);
    } catch (err) {
      next(err);
    }
  },
};
