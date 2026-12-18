import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { simulatorService } from '../services/simulator.service.js';
import { parsePackId } from './packs.controller.js';

const fakeAlertSchema = z.object({
  packId: z.string(),
  claimedAmountNaira: z.number().positive(),
  claimedSenderName: z.string().min(2),
  claimedReference: z.string().min(2),
  claimedBank: z.string().min(2).default('OPay'),
  minutesAgo: z.number().min(0).max(10_000).optional(),
  channelNote: z.string().optional(),
});

const whatsappSimSchema = z.object({
  packId: z.string(),
  fromPhone: z.string().min(5).default('+2348030001122'),
  senderName: z.string().min(2),
  messageText: z.string().min(3),
  sendTimeIso: z.string().optional(),
});

const fccpcSchema = z.object({
  message: z.string().min(2),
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

  async simulateWhatsApp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const body = whatsappSimSchema.parse(req.body);
      const result = await simulatorService.simulateWhatsAppMessage({
        ...body,
        packId: parsePackId(body.packId),
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  checkFakeAlert(req: Request, res: Response, next: NextFunction): void {
    try {
      const body = fakeAlertSchema.parse(req.body);
      const result = simulatorService.checkFakeAlert({
        ...body,
        packId: parsePackId(body.packId),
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
