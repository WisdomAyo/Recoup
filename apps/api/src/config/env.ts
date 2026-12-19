import crypto from 'node:crypto';
import dotenv from 'dotenv';
import path from 'node:path';
import { z } from 'zod';

dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });
dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(4010),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().optional().default(''),
  PG_POOL_MAX: z.coerce.number().int().min(2).max(100).default(20),
  RECOUPOS_DATA_FILE: z.string().default('./data/recoupos-state.json'),
  AUTH_SECRET: z.string().optional().default(''),
  AUTH_COOKIE_NAME: z.string().default('recoupos_session'),
  SESSION_TTL_HOURS: z.coerce.number().int().min(1).max(720).default(24),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:3060,http://127.0.0.1:3060'),
  TRUST_PROXY: z.coerce.boolean().default(false),
  GEMINI_API_KEY: z.string().optional().default(''),
  WHATSAPP_VERIFY_TOKEN: z.string().default('recoupos-verify-token'),
  WHATSAPP_APP_SECRET: z.string().optional().default(''),
  WHATSAPP_ACCESS_TOKEN: z.string().optional().default(''),
  WHATSAPP_PHONE_NUMBER_ID: z.string().optional().default(''),
  MONO_SECRET_KEY: z.string().optional().default(''),
  PAYSTACK_SECRET_KEY: z.string().optional().default(''),
  CLAIMS_FROM_EMAIL: z.string().email().default('recoveries@recoupos.ng'),
});

const parsed = envSchema.parse(process.env);

if (parsed.NODE_ENV === 'production' && parsed.AUTH_SECRET.length < 32) {
  throw new Error(
    '[RecoupOS Security] AUTH_SECRET must be at least 32 characters in production.',
  );
}

const resolvedAuthSecret =
  parsed.AUTH_SECRET.length >= 16
    ? parsed.AUTH_SECRET
    : crypto
        .createHash('sha256')
        .update(`recoupos-dev-secret-${process.cwd()}`)
        .digest('hex');

const corsOrigins = parsed.CORS_ORIGINS.split(',')
  .map((o) => o.trim())
  .filter(Boolean);

export const env = {
  port: parsed.PORT,
  nodeEnv: parsed.NODE_ENV,
  isProduction: parsed.NODE_ENV === 'production',
  databaseUrl: parsed.DATABASE_URL.trim(),
  pgPoolMax: parsed.PG_POOL_MAX,
  dataFile: path.resolve(process.cwd(), parsed.RECOUPOS_DATA_FILE),
  authSecret: resolvedAuthSecret,
  authCookieName: parsed.AUTH_COOKIE_NAME,
  sessionTtlHours: parsed.SESSION_TTL_HOURS,
  corsOrigins,
  trustProxy: parsed.TRUST_PROXY,
  geminiApiKey: parsed.GEMINI_API_KEY,
  whatsappVerifyToken: parsed.WHATSAPP_VERIFY_TOKEN,
  whatsappAppSecret: parsed.WHATSAPP_APP_SECRET,
  whatsappAccessToken: parsed.WHATSAPP_ACCESS_TOKEN,
  whatsappPhoneNumberId: parsed.WHATSAPP_PHONE_NUMBER_ID,
  monoSecretKey: parsed.MONO_SECRET_KEY,
  paystackSecretKey: parsed.PAYSTACK_SECRET_KEY,
  claimsFromEmail: parsed.CLAIMS_FROM_EMAIL,
} as const;
