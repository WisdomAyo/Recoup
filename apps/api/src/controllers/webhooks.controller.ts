import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { ApiError } from '../middleware/error-handler.js';
import { workspaceRepository } from '../repositories/workspace.repository.js';
import { simulatorService } from '../services/simulator.service.js';
import { verifyHmacSignature } from '../utils/crypto.js';
import { parsePackId } from './packs.controller.js';

const fakeAlertSchema = z.object({
  packId: z.string(),
  claimedAmountNaira: z.number().positive(),
  claimedSenderName: z.string().min(2).max(160),
  claimedReference: z.string().min(2).max(120),
  claimedBank: z.string().min(2).max(80).default('OPay'),
  minutesAgo: z.number().min(0).max(10_000).optional(),
  channelNote: z.string().max(400).optional(),
});

const whatsappSimSchema = z.object({
  packId: z.string(),
  fromPhone: z.string().min(5).max(32).default('+2348030001122'),
  senderName: z.string().min(2).max(120),
  messageText: z.string().min(3).max(4000),
  sendTimeIso: z.string().optional(),
});

const fccpcSchema = z.object({
  message: z.string().min(2).max(2000),
  sendTimeIso: z.string().optional(),
});

export const webhooksController = {
  /** Meta WhatsApp Cloud API webhook verification handshake */
  verifyWhatsAppWebhook(req: Request, res: Response): void {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && token === env.whatsappVerifyToken) {
      res.status(200).send(challenge);
      return;
    }
    res.sendStatus(403);
  },

  /**
   * Meta WhatsApp Cloud API Inbound Webhook Receiver
   * Verifies `X-Hub-Signature-256` with HMAC-SHA256 when WHATSAPP_APP_SECRET is set
   * and enforces idempotency so retried deliveries never duplicate work.
   */
  async receiveWhatsAppWebhook(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const signature = String(req.headers['x-hub-signature-256'] ?? '');
      const rawBody = req.rawBody ?? Buffer.from(JSON.stringify(req.body ?? {}), 'utf-8');
      const secret = env.whatsappAppSecret;

      let signatureValid = true;
      if (secret) {
        signatureValid = verifyHmacSignature(rawBody, secret, signature, 'sha256', 'sha256=');
        if (!signatureValid) {
          throw new ApiError(401, 'Invalid X-Hub-Signature-256 webhook signature.');
        }
      }

      const message =
        req.body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0] ?? null;
      const messageId =
        typeof message?.id === 'string'
          ? message.id
          : `wa_${crypto.createHash('sha256').update(rawBody).digest('hex').slice(0, 24)}`;

      const recorded = await workspaceRepository.recordWebhookEvent(
        'whatsapp_cloud',
        `wa:${messageId}`,
        signatureValid,
        req.body,
      );

      if (recorded.duplicate) {
        res.status(200).json({ ok: true, duplicate: true, eventId: recorded.id });
        return;
      }

      const textBody = message?.text?.body;
      if (typeof textBody === 'string' && textBody.trim().length > 0) {
        const outcome = await simulatorService.simulateWhatsAppMessage({
          packId: 'healthcare_hmo',
          fromPhone: String(message.from ?? '+2348000000000'),
          senderName: String(
            req.body?.entry?.[0]?.changes?.[0]?.value?.contacts?.[0]?.profile?.name ??
              'WhatsApp Contact',
          ),
          messageText: textBody,
        });
        res.status(200).json({ ok: true, duplicate: false, eventId: recorded.id, outcome });
        return;
      }

      res.status(200).json({ ok: true, duplicate: false, eventId: recorded.id });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Paystack Settlement Webhook Receiver
   * Verifies `x-paystack-signature` with HMAC-SHA512 and logs confirmed credits idempotently.
   */
  async receivePaystackWebhook(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const signature = String(req.headers['x-paystack-signature'] ?? '');
      const rawBody = req.rawBody ?? Buffer.from(JSON.stringify(req.body ?? {}), 'utf-8');
      const secret = env.paystackSecretKey;

      let signatureValid = true;
      if (secret) {
        signatureValid = verifyHmacSignature(rawBody, secret, signature, 'sha512');
        if (!signatureValid) {
          throw new ApiError(401, 'Invalid x-paystack-signature webhook signature.');
        }
      }

      const eventType = String(req.body?.event ?? 'unknown');
      const reference = String(
        req.body?.data?.reference ??
          crypto.createHash('sha256').update(rawBody).digest('hex').slice(0, 24),
      );
      const eventKey = `paystack:${eventType}:${reference}`;

      const recorded = await workspaceRepository.recordWebhookEvent(
        'paystack',
        eventKey,
        signatureValid,
        req.body,
      );

      if (recorded.duplicate) {
        res.status(200).json({ ok: true, duplicate: true, eventKey });
        return;
      }

      if (eventType === 'charge.success') {
        const amountKobo = Number(req.body?.data?.amount ?? 0);
        await workspaceRepository.appendAuditLog({
          tenantId: 'system',
          actorType: 'agent',
          actorName: 'Paystack Settlement Listener',
          action: 'PAYSTACK_CREDIT_CONFIRMED',
          entityType: 'settlement',
          entityId: reference,
          detail: `Verified Paystack settlement ${reference} (${(amountKobo / 100).toLocaleString('en-NG')} NGN).`,
        });
      }

      res.status(200).json({ ok: true, duplicate: false, eventId: recorded.id, eventType });
    } catch (err) {
      next(err);
    }
  },

  async simulateWhatsApp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const body = whatsappSimSchema.parse(req.body);
      const result = await simulatorService.simulateWhatsAppMessage({
        packId: parsePackId(body.packId),
        fromPhone: body.fromPhone!,
        senderName: body.senderName!,
        messageText: body.messageText!,
        sendTimeIso: body.sendTimeIso,
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async checkFakeAlert(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const body = fakeAlertSchema.parse(req.body);
      const result = await simulatorService.checkFakeAlert({
        packId: parsePackId(body.packId),
        claimedAmountNaira: body.claimedAmountNaira!,
        claimedSenderName: body.claimedSenderName!,
        claimedReference: body.claimedReference!,
        claimedBank: body.claimedBank!,
        minutesAgo: body.minutesAgo,
        channelNote: body.channelNote,
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  checkFccpcGuardrail(req: Request, res: Response, next: NextFunction): void {
    try {
      const body = fccpcSchema.parse(req.body);
      res.json(simulatorService.testFccpcGuardrail(body.message, body.sendTimeIso));
    } catch (err) {
      next(err);
    }
  },
};
