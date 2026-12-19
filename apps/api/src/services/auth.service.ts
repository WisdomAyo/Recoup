import crypto from 'node:crypto';
import type { IndustryPackId } from '@recoupos/core';
import { NIGERIA_SEED_WORKSPACES } from '@recoupos/packs';
import { env } from '../config/env.js';
import { ApiError } from '../middleware/error-handler.js';
import {
  toSafeUser,
  workspaceRepository,
  type SafeUser,
  type UserRole,
} from '../repositories/workspace.repository.js';
import { fromBase64Url, hashPassword, toBase64Url, verifyPassword } from '../utils/crypto.js';
import { apiCache } from './cache.service.js';

interface JwtPayload {
  sub: string;
  jti: string;
  role: UserRole;
  packId?: IndustryPackId;
  tenantId?: string;
  iat: number;
  exp: number;
}

export interface AuthResult {
  user: SafeUser;
  token: string;
  expiresAt: string;
}

export interface VerifiedAuthContext {
  user: SafeUser;
  jti: string;
  token: string;
}

const JWT_HEADER_B64 = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));

function signJwt(payload: JwtPayload): string {
  const payloadB64 = toBase64Url(JSON.stringify(payload));
  const data = `${JWT_HEADER_B64}.${payloadB64}`;
  const sig = crypto.createHmac('sha256', env.authSecret).update(data).digest();
  return `${data}.${toBase64Url(sig)}`;
}

function verifyJwt(token: string): JwtPayload | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, sigB64] = parts;
  if (headerB64 !== JWT_HEADER_B64) return null;

  const data = `${headerB64}.${payloadB64}`;
  const expectedSig = crypto.createHmac('sha256', env.authSecret).update(data).digest();
  let providedSig: Buffer;
  try {
    providedSig = fromBase64Url(sigB64);
  } catch {
    return null;
  }
  if (
    providedSig.length !== expectedSig.length ||
    !crypto.timingSafeEqual(providedSig, expectedSig)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(fromBase64Url(payloadB64).toString('utf-8')) as JwtPayload;
    const nowSec = Math.floor(Date.now() / 1000);
    if (!payload.sub || !payload.jti || !payload.exp || payload.exp <= nowSec) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export class AuthService {
  async login(
    email: string,
    password: string,
    meta: { ipAddress?: string; userAgent?: string } = {},
  ): Promise<AuthResult> {
    const user = await workspaceRepository.findUserByEmail(email);
    if (!user || !user.isActive) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    await workspaceRepository.touchUserLastLogin(user.id);
    const { token, expiresAt } = await this.issueSession(user, meta);

    await workspaceRepository.appendAuditLog({
      tenantId: user.tenantId ?? 'system',
      actorType: 'human',
      actorName: user.fullName,
      action: 'AUTH_LOGIN',
      entityType: 'user',
      entityId: user.id,
      detail: `${user.role} sign-in from ${meta.ipAddress ?? 'local'}.`,
    });

    return {
      user: toSafeUser({ ...user, lastLoginAt: new Date().toISOString() }),
      token,
      expiresAt,
    };
  }

  async registerClient(
    input: {
      email: string;
      password: string;
      fullName: string;
      packId: IndustryPackId;
    },
    meta: { ipAddress?: string; userAgent?: string } = {},
  ): Promise<AuthResult> {
    const existing = await workspaceRepository.findUserByEmail(input.email);
    if (existing) {
      throw new ApiError(409, 'An account with this email already exists.');
    }

    const passwordHash = await hashPassword(input.password);
    const seedWs = NIGERIA_SEED_WORKSPACES[input.packId];
    const user = await workspaceRepository.createUser({
      id: `usr_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      email: input.email,
      passwordHash,
      fullName: input.fullName,
      role: 'CLIENT_OWNER',
      packId: input.packId,
      tenantId: seedWs.tenant.id,
      isActive: true,
    });

    const { token, expiresAt } = await this.issueSession(user, meta);

    await workspaceRepository.appendAuditLog({
      tenantId: user.tenantId ?? 'system',
      actorType: 'human',
      actorName: user.fullName,
      action: 'AUTH_REGISTER',
      entityType: 'user',
      entityId: user.id,
      detail: `Registered new client portal account for ${input.packId}.`,
    });

    return {
      user: toSafeUser(user),
      token,
      expiresAt,
    };
  }

  async authenticateToken(token: string): Promise<VerifiedAuthContext | null> {
    const payload = verifyJwt(token);
    if (!payload) return null;

    const cacheKey = `session:${payload.jti}`;
    const cachedUser = apiCache.get<SafeUser>(cacheKey);
    if (cachedUser) {
      return { user: cachedUser, jti: payload.jti, token };
    }

    const activeSession = await workspaceRepository.findActiveSession(payload.jti);
    if (!activeSession) return null;

    const user = await workspaceRepository.findUserById(payload.sub);
    if (!user || !user.isActive) return null;

    const safe = toSafeUser(user);
    // Cache verified session lookup for 10s; immediately invalidated on logout/revocation
    apiCache.set(cacheKey, safe, 10_000, [`session:${payload.jti}`, `user:${user.id}`]);
    return { user: safe, jti: payload.jti, token };
  }

  async logout(jti: string): Promise<void> {
    await workspaceRepository.revokeSession(jti);
    apiCache.invalidateTag(`session:${jti}`);
  }

  async logoutAll(userId: string): Promise<void> {
    await workspaceRepository.revokeAllUserSessions(userId);
    apiCache.invalidateTag(`user:${userId}`);
  }

  private async issueSession(
    user: { id: string; role: UserRole; packId?: IndustryPackId; tenantId?: string },
    meta: { ipAddress?: string; userAgent?: string },
  ): Promise<{ token: string; expiresAt: string }> {
    const jti = crypto.randomBytes(18).toString('hex');
    const iat = Math.floor(Date.now() / 1000);
    const exp = iat + env.sessionTtlHours * 3600;
    const expiresAt = new Date(exp * 1000).toISOString();

    await workspaceRepository.createSession({
      jti,
      userId: user.id,
      expiresAt,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    const token = signJwt({
      sub: user.id,
      jti,
      role: user.role,
      packId: user.packId,
      tenantId: user.tenantId,
      iat,
      exp,
    });

    return { token, expiresAt };
  }
}

export const authService = new AuthService();
