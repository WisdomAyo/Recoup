import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { authService } from '../services/auth.service.js';
import { parsePackId } from './packs.controller.js';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(128),
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  fullName: z.string().min(2).max(120),
  packId: z.string(),
});

function setSessionCookie(res: Response, token: string): void {
  res.cookie(env.authCookieName, token, {
    httpOnly: true,
    sameSite: env.isProduction ? 'none' : 'lax',
    secure: env.isProduction,
    path: '/',
    maxAge: env.sessionTtlHours * 3600 * 1000,
  });
}

function clearSessionCookie(res: Response): void {
  res.clearCookie(env.authCookieName, {
    httpOnly: true,
    sameSite: env.isProduction ? 'none' : 'lax',
    secure: env.isProduction,
    path: '/',
  });
}

export const authController = {
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = loginSchema.parse(req.body);
      const result = await authService.login(email, password, {
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      });
      setSessionCookie(res, result.token);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const body = registerSchema.parse(req.body);
      const result = await authService.registerClient(
        {
          email: body.email,
          password: body.password,
          fullName: body.fullName,
          packId: parsePackId(body.packId),
        },
        {
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
        },
      );
      setSessionCookie(res, result.token);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },

  me(req: Request, res: Response): void {
    if (!req.auth) {
      res.json({ authenticated: false, user: null });
      return;
    }
    res.json({ authenticated: true, user: req.auth.user });
  },

  async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (req.auth?.jti) {
        await authService.logout(req.auth.jti);
      }
      clearSessionCookie(res);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  },

  async logoutAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (req.auth?.user.id) {
        await authService.logoutAll(req.auth.user.id);
      }
      clearSessionCookie(res);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  },
};
