import { Router } from 'express';
import multer from 'multer';
import { env } from '../config/env.js';
import { authController } from '../controllers/auth.controller.js';
import { casesController } from '../controllers/cases.controller.js';
import { leadsController } from '../controllers/leads.controller.js';
import { packsController } from '../controllers/packs.controller.js';
import { webhooksController } from '../controllers/webhooks.controller.js';
import { checkDatabaseHealth } from '../db/postgres.js';
import {
  optionalAuth,
  requireAuth,
  requireOperator,
  requirePackAccess,
} from '../middleware/auth.middleware.js';
import {
  authRateLimiter,
  publicLeadRateLimiter,
} from '../middleware/security.middleware.js';
import { workspaceRepository } from '../repositories/workspace.repository.js';
import { apiCache } from '../services/cache.service.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB max remittance upload
    files: 1,
  },
});

export function createApiRouter(): Router {
  const router = Router();

  // ---------------------------------------------------------------------------
  // 1. Health, Readiness & Liveness Probes (Public)
  // ---------------------------------------------------------------------------
  router.get('/health', async (_req, res) => {
    const db = await checkDatabaseHealth();
    const ok = db.connected;
    res.status(ok ? 200 : 503).json({
      service: 'RecoupOS Control Plane API',
      status: ok ? 'healthy' : 'degraded',
      storageDriver: workspaceRepository.driver,
      database: db,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  router.get('/health/live', (_req, res) => {
    res.json({ status: 'alive', uptimeSeconds: Math.round(process.uptime()) });
  });

  router.get('/health/ready', async (_req, res) => {
    const db = await checkDatabaseHealth();
    const mem = process.memoryUsage();
    res.status(db.connected ? 200 : 503).json({
      ready: db.connected,
      database: db,
      cache: apiCache.stats(),
      memoryMb: {
        rss: Math.round(mem.rss / 1024 / 1024),
        heapUsed: Math.round(mem.heapUsed / 1024 / 1024),
      },
    });
  });

  // ---------------------------------------------------------------------------
  // 2. Authentication & Session Lifecycle
  // ---------------------------------------------------------------------------
  router.post('/auth/login', authRateLimiter, authController.login);
  router.post('/auth/register', authRateLimiter, authController.register);
  router.get('/auth/me', optionalAuth, authController.me);
  router.post('/auth/logout', optionalAuth, authController.logout);
  router.post('/auth/logout-all', requireAuth, authController.logoutAll);

  // ---------------------------------------------------------------------------
  // 3. Public Metadata & Lead Capture
  // ---------------------------------------------------------------------------
  router.get('/packs', packsController.listPacks);
  router.post('/leads/audit-request', publicLeadRateLimiter, leadsController.createLead);

  // ---------------------------------------------------------------------------
  // 4. Cryptographically Signed Inbound Webhooks (WhatsApp Cloud API & Paystack)
  // ---------------------------------------------------------------------------
  router.get('/webhooks/whatsapp', webhooksController.verifyWhatsAppWebhook);
  router.post('/webhooks/whatsapp', webhooksController.receiveWhatsAppWebhook);
  router.post('/webhooks/paystack', webhooksController.receivePaystackWebhook);

  // ---------------------------------------------------------------------------
  // 5. Operator-Only Control Plane Routes (Strict RBAC: OPERATOR)
  // ---------------------------------------------------------------------------
  router.get('/system/status', requireAuth, requireOperator, async (_req, res) => {
    const db = await checkDatabaseHealth();
    const mem = process.memoryUsage();
    res.json({
      service: 'RecoupOS Control Plane API',
      environment: env.nodeEnv,
      port: env.port,
      uptimeSeconds: Math.round(process.uptime()),
      storageDriver: workspaceRepository.driver,
      database: db,
      cache: apiCache.stats(),
      memoryMb: {
        rss: Math.round(mem.rss / 1024 / 1024),
        heapUsed: Math.round(mem.heapUsed / 1024 / 1024),
      },
      integrations: {
        geminiZdr: {
          connected: Boolean(env.geminiApiKey),
          model: 'gemini-4-hydrogen',
          retentionMode: 'store: false (NDPA 2023 ZDR)',
        },
        whatsappCloud: {
          connected: Boolean(env.whatsappAccessToken && env.whatsappPhoneNumberId),
          webhookVerifyReady: Boolean(env.whatsappVerifyToken),
          signatureVerificationActive: Boolean(env.whatsappAppSecret),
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
        encryptionAtRest: 'PostgreSQL 16 ACID + scrypt Password Vault',
        arithmeticMode: 'Deterministic Integer Kobo (BIGINT)',
        auditLedgerMode: 'Append-Only Immutable Additive Ledger',
        fccpcContactWindow: '08:00–20:00 WAT Enforced',
      },
    });
  });

  router.get('/portfolio', requireAuth, requireOperator, packsController.getPortfolio);
  router.post('/demo/reset', requireAuth, requireOperator, packsController.resetDemo);

  router.get('/leads', requireAuth, requireOperator, leadsController.listLeads);
  router.patch('/leads/:leadId', requireAuth, requireOperator, leadsController.updateLeadStatus);

  router.post(
    '/packs/:packId/audit/csv',
    requireAuth,
    requireOperator,
    packsController.ingestCsv,
  );
  router.post(
    '/packs/:packId/audit/file',
    requireAuth,
    requireOperator,
    upload.single('file'),
    packsController.uploadAuditFile,
  );
  router.get(
    '/packs/:packId/audit/sample-xlsx',
    requireAuth,
    requireOperator,
    packsController.downloadSampleXlsx,
  );
  router.post(
    '/packs/:packId/cases/:entryId/recover',
    requireAuth,
    requireOperator,
    casesController.markRecovered,
  );

  // Operator Agent Simulators
  router.post(
    '/agents/whatsapp/simulate',
    requireAuth,
    requireOperator,
    webhooksController.simulateWhatsApp,
  );
  router.post(
    '/agents/fake-alert/check',
    requireAuth,
    requireOperator,
    webhooksController.checkFakeAlert,
  );
  router.post(
    '/agents/fccpc/check',
    requireAuth,
    requireOperator,
    webhooksController.checkFccpcGuardrail,
  );

  // ---------------------------------------------------------------------------
  // 6. Authenticated Tenant-Scoped Pack Routes (OPERATOR or assigned CLIENT_OWNER)
  // ---------------------------------------------------------------------------
  router.get(
    '/packs/:packId/audit',
    requireAuth,
    requirePackAccess,
    packsController.getPackAudit,
  );
  router.get(
    '/packs/:packId/entries',
    requireAuth,
    requirePackAccess,
    packsController.getPackEntries,
  );
  router.get(
    '/packs/:packId/reports/executive',
    requireAuth,
    requirePackAccess,
    casesController.getExecutiveReport,
  );
  router.get(
    '/packs/:packId/reports/executive.pdf',
    requireAuth,
    requirePackAccess,
    casesController.downloadExecutiveReportPdf,
  );
  router.get(
    '/packs/:packId/counterparties/:counterpartyId/appeal-packet',
    requireAuth,
    requirePackAccess,
    casesController.getCounterpartyAppealPacket,
  );
  router.post(
    '/packs/:packId/cases/:entryId/approve',
    requireAuth,
    requirePackAccess,
    casesController.approveHitl,
  );
  router.post(
    '/packs/:packId/cases/:entryId/appeal',
    requireAuth,
    requirePackAccess,
    casesController.dispatchAppeal,
  );

  return router;
}
