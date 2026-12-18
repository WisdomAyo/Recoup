import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });
dotenv.config();

export const env = {
  port: Number(process.env.PORT || 4010),
  nodeEnv: process.env.NODE_ENV || 'development',
  dataFile: path.resolve(
    process.cwd(),
    process.env.RECOUPOS_DATA_FILE || './data/recoupos-state.json',
  ),
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  whatsappVerifyToken: process.env.WHATSAPP_VERIFY_TOKEN || 'recoupos-verify-token',
  whatsappAccessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
  whatsappPhoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
  monoSecretKey: process.env.MONO_SECRET_KEY || '',
  paystackSecretKey: process.env.PAYSTACK_SECRET_KEY || '',
  claimsFromEmail: process.env.CLAIMS_FROM_EMAIL || 'recoveries@recoupos.ng',
} as const;
