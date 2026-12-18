import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { env } from '../config/env.js';
import { casesController } from '../controllers/cases.controller.js';
import { packsController, parsePackId } from '../controllers/packs.controller.js';
import { webhooksController } from '../controllers/webhooks.controller.js';
import { workspaceRepository } from '../repositories/workspace.repository.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // 15 MB max PDF/Excel remittance upload
});

const auditLeadSchema = z.object({
  companyName: z.string().min(2),
  contactName: z.string().min(2),
  whatsappPhone: z.string().min(6),
  email: z.string().email(),
  packId: z.string(),
  city: z.string().min(2),
  estimatedMonthlyVolumeM: z.number().min(1).max(10_000),
  notes: z.string().optional(),
});

export function createApiRouter(): Router {
  const router = Router();

  // Health, System Status & Portfolio
  router.get('/health', (_req, res) => {
    res.json({
      service: 'RecoupOS Control Plane API',
      status: 'healthy',
      timestamp: new Date().toISOString(),
    });
  });

  router.get('/system/status', (_req, res) => {
    res.json({
      service: 'RecoupOS Control Plane API',
      environment: env.nodeEnv,
      port: env.port,
      integrations: {
        geminiZdr: {
          connected: Boolean(env.geminiApiKey),
          model: 'gemini-4-hydrogen',
          retentionMode: 'store: false (NDPA 2023 ZDR)',
        },
        whatsappCloud: {
          connected: Boolean(env.whatsappAccessToken && env.whatsappPhoneNumberId),
          webhookVerifyReady: Boolean(env.whatsappVerifyToken),
        },
        monoBankFeed: {
          connected: Boolean(env.monoSecretKey),
          mode: 'Read-Only Settlement Verification',
        },
        paystackDirectDebit: {
          connected: Boolean(env.paystackSecretKey),
          mode: 'Virtual Collection Accounts & NIBSS e-Mandate',
        },
      },
      ndpaCompliance: {
        encryptionAtRest: 'AES-256 Vault Ready',
        arithmeticMode: 'Deterministic Integer Kobo (BIGINT)',
        auditLedgerMode: 'Append-Only Immutable Additive Ledger',
        fccpcContactWindow: '08:00–20:00 WAT Enforced',
      },
    });
  });

  router.get('/portfolio', packsController.getPortfolio);
  router.get('/packs', packsController.listPacks);
  router.post('/demo/reset', packsController.resetDemo);

  // Per-Pack Forensic Audits, Real Excel/PDF File Uploads & CSV Ingestion
  router.get('/packs/:packId/audit', packsController.getPackAudit);
  router.post('/packs/:packId/audit/csv', packsController.ingestCsv);
  router.post('/packs/:packId/audit/file', upload.single('file'), packsController.uploadAuditFile);
  router.get('/packs/:packId/audit/sample-xlsx', packsController.downloadSampleXlsx);

  // Executive Reports (Text + Branded Print-Ready PDF) & Counterparty Appeal Packets
  router.get('/packs/:packId/reports/executive', casesController.getExecutiveReport);
  router.get('/packs/:packId/reports/executive.pdf', casesController.downloadExecutiveReportPdf);
  router.get(
    '/packs/:packId/counterparties/:counterpartyId/appeal-packet',
    casesController.getCounterpartyAppealPacket,
  );

  // Case Transitions (HITL Approve -> Dispatch Appeal -> Verified Cash Recovered)
  router.post('/packs/:packId/cases/:entryId/approve', casesController.approveHitl);
  router.post('/packs/:packId/cases/:entryId/appeal', casesController.dispatchAppeal);
  router.post('/packs/:packId/cases/:entryId/recover', casesController.markRecovered);

  // Public Marketing Audit Lead Capture -> Operator Console
  router.get('/leads', (_req, res) => {
    res.json({ leads: workspaceRepository.listAuditLeads() });
  });

  router.post('/leads/audit-request', (req, res, next) => {
    try {
      const body = auditLeadSchema.parse(req.body);
      const lead = workspaceRepository.createAuditLead({
        ...body,
        packId: parsePackId(body.packId),
      });
      res.status(201).json({ lead });
    } catch (err) {
      next(err);
    }
  });

  // Live Omnichannel Webhooks & Agent Simulators
  router.get('/webhooks/whatsapp', webhooksController.verifyWhatsAppWebhook);
  router.post('/agents/whatsapp/simulate', webhooksController.simulateWhatsApp);
  router.post('/agents/fake-alert/check', webhooksController.checkFakeAlert);
  router.post('/agents/fccpc/check', webhooksController.checkFccpcGuardrail);

  return router;
}
