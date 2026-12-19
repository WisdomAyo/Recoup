import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { ApiError } from '../middleware/error-handler.js';
import { workspaceRepository } from '../repositories/workspace.repository.js';
import { parsePackId, readParam } from './packs.controller.js';

const createLeadSchema = z.object({
  companyName: z.string().trim().min(2).max(160),
  contactName: z.string().trim().min(2).max(120),
  whatsappPhone: z.string().trim().min(6).max(32),
  email: z.string().trim().email().max(160),
  packId: z.string(),
  city: z.string().trim().min(2).max(120),
  estimatedMonthlyVolumeM: z.coerce.number().min(1).max(10_000),
  notes: z.string().trim().max(1000).optional(),
});

const listLeadsQuerySchema = z.object({
  status: z.enum(['NEW', 'AUDIT_IN_PROGRESS', 'REPORT_SENT']).optional(),
  packId: z
    .enum([
      'healthcare_hmo',
      'wholesale_trade',
      'logistics_ports',
      'estates_facilities',
      'credit_mfb',
    ])
    .optional(),
  search: z.string().max(120).optional(),
  limit: z.coerce.number().int().min(1).max(200).optional(),
  offset: z.coerce.number().int().min(0).optional(),
});

const updateLeadStatusSchema = z.object({
  status: z.enum(['NEW', 'AUDIT_IN_PROGRESS', 'REPORT_SENT']),
  notes: z.string().trim().max(1000).optional(),
});

export const leadsController = {
  async listLeads(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const q = listLeadsQuerySchema.parse(req.query);
      const result = await workspaceRepository.listAuditLeads(q);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async createLead(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const body = createLeadSchema.parse(req.body);
      const lead = await workspaceRepository.createAuditLead({
        companyName: body.companyName!,
        contactName: body.contactName!,
        whatsappPhone: body.whatsappPhone!,
        email: body.email!,
        city: body.city!,
        estimatedMonthlyVolumeM: body.estimatedMonthlyVolumeM!,
        notes: body.notes,
        packId: parsePackId(body.packId),
      });
      res.status(201).json({ lead });
    } catch (err) {
      next(err);
    }
  },

  async updateLeadStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const leadId = readParam(req.params.leadId);
      const body = updateLeadStatusSchema.parse(req.body);
      const updated = await workspaceRepository.updateAuditLeadStatus(
        leadId,
        body.status,
        body.notes,
      );
      if (!updated) {
        throw new ApiError(404, `Audit lead ${leadId} not found.`);
      }
      await workspaceRepository.appendAuditLog({
        tenantId: 'system',
        actorType: 'human',
        actorName: req.auth?.user.fullName ?? 'Operator',
        action: 'LEAD_STATUS_UPDATED',
        entityType: 'audit_lead',
        entityId: leadId,
        detail: `Updated lead "${updated.companyName}" status to ${body.status}.`,
      });
      res.json({ lead: updated });
    } catch (err) {
      next(err);
    }
  },
};
