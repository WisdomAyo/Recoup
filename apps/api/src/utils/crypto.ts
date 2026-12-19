import crypto from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(crypto.scrypt);

const SCRYPT_KEYLEN = 64;
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 } as const;

/**
 * Hashes a password with a per-user 16-byte random salt using Node's native scrypt.
 * Format: scrypt$<saltHex>$<derivedKeyHex>
 */
export async function hashPassword(plain: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = (await scryptAsync(plain, salt, SCRYPT_KEYLEN)) as Buffer;
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

/**
 * Synchronous variant strictly for deterministic initial seed helpers.
 */
export function hashPasswordSync(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, SCRYPT_KEYLEN, SCRYPT_PARAMS);
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

/**
 * Constant-time password verification preventing timing side-channel attacks.
 */
export async function verifyPassword(plain: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }
  const [, salt, expectedHex] = parts;
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  const actualBuf = (await scryptAsync(plain, salt, expectedBuf.length)) as Buffer;
  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

/**
 * Constant-time HMAC verification for Meta WhatsApp (sha256) & Paystack (sha512) webhooks.
 */
export function verifyHmacSignature(
  rawBody: Buffer,
  secret: string,
  providedSignature: string,
  algorithm: 'sha256' | 'sha512',
  prefix = '',
): boolean {
  if (!secret || !providedSignature) return false;
  const expected = `${prefix}${crypto.createHmac(algorithm, secret).update(rawBody).digest('hex')}`;
  const a = Buffer.from(expected, 'utf-8');
  const b = Buffer.from(providedSignature.trim(), 'utf-8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/** Base64url helpers for compact HS256 JWT tokens */
export function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

export function fromBase64Url(input: string): Buffer {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}
