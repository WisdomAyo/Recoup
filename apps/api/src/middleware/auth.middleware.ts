import type { NextFunction, Request, Response } from 'express';
import type { IndustryPackId } from '@recoupos/core';
import { env } from '../config/env.js';
import { authService, type VerifiedAuthContext } from '../services/auth.service.js';
import { ApiError } from './error-handler.js';

declare global {
  namespace Express {
    interface Request {
      auth?: VerifiedAuthContext;
      requestId?: string;
      rawBody?: Buffer;
    }
  }
}

function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  const cookieToken = req.cookies?.[env.authCookieName];
  if (typeof cookieToken === 'string' && cookieToken.trim().length > 0) {
    return cookieToken.trim();
  }
  return null;
}

export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = extractToken(req);
    if (token) {
      const verified = await authService.authenticateToken(token);
      if (verified) {
        req.auth = verified;
      }
    }
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = extractToken(req);
    if (!token) {
      throw new ApiError(401, 'Authentication required. Please sign in.');
    }
    const verified = await authService.authenticateToken(token);
    if (!verified) {
      throw new ApiError(401, 'Session expired or revoked. Please sign in again.');
    }
    req.auth = verified;
    next();
  } catch (err) {
    next(err);
  }
}

export function requireOperator(req: Request, _res: Response, next: NextFunction): void {
  if (!req.auth) {
    next(new ApiError(401, 'Authentication required.'));
    return;
  }
  if (req.auth.user.role !== 'OPERATOR') {
    next(new ApiError(403, 'Operator permissions required for this resource.'));
    return;
  }
  next();
}

/**
 * Strict Tenant/Pack Isolation Middleware:
 * - OPERATOR accounts can access all 5 Nigerian industry packs.
 * - CLIENT_OWNER accounts can ONLY access their assigned industry pack.
 */
export function requirePackAccess(req: Request, _res: Response, next: NextFunction): void {
  if (!req.auth) {
    next(new ApiError(401, 'Authentication required.'));
    return;
  }
  if (req.auth.user.role === 'OPERATOR') {
    next();
    return;
  }
  const rawPack = Array.isArray(req.params.packId) ? req.params.packId[0] : req.params.packId;
  const packId = (rawPack || (req.body?.packId as string | undefined)) as
    | IndustryPackId
    | undefined;

  if (!packId || req.auth.user.packId !== packId) {
    next(
      new ApiError(
        403,
        `Tenant isolation violation: your account is scoped strictly to "${req.auth.user.packId ?? 'none'}".`,
      ),
    );
    return;
  }
  next();
}
