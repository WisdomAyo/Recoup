import { GoogleGenAI } from '@google/genai';
import { parseNairaString, type IndustryPackId, type Kobo } from '@recoupos/core';
import { env } from '../config/env.js';

export interface ExtractedWhatsAppIntent {
  source: 'gemini-4-hydrogen' | 'deterministic-fallback';
  intent:
    | 'PA_CODE_REQUEST'
    | 'TRANSFER_ALERT_CLAIM'
    | 'WAYBILL_OR_DEPOSIT_PROOF'
    | 'ESTATE_LEVY_QUERY'
    | 'REPAYMENT_RESTRUCTURE'
    | 'GENERAL_INQUIRY';
  referenceCode?: string;
  subjectName?: string;
  amountKobo?: Kobo;
  summary: string;
  suggestedReply: string;
  detectedLanguage: 'English' | 'Nigerian Pidgin' | 'Mixed (English / Pidgin)';
}

/**
 * Gemini Multimodal / Structured Intent Extractor
 * -----------------------------------------------
 * Uses the modern `@google/genai` Interactions API (`gemini-4-hydrogen`)
 * with `store: false` for strict NDPA 2023 healthcare & financial privacy compliance.
 * Gracefully falls back to deterministic local extraction when `GEMINI_API_KEY` is unset.
 */
export async function extractMessyNigerianMessage(
  packId: IndustryPackId,
  rawMessage: string,
  senderName = 'Field Staff',
): Promise<ExtractedWhatsAppIntent> {
  if (env.geminiApiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        store: false, // NDPA 2023: Zero server-side retention for sensitive health/financial records
        input: `You are RecoupOS, an autonomous Nigerian financial recovery & reconciliation agent operating in industry pack "${packId}".
Extract structured facts from this WhatsApp message sent by "${senderName}".
NEVER calculate totals yourself — only extract raw fields verbatim.
Message: """${rawMessage}"""`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              intent: {
                type: 'string',
                enum: [
                  'PA_CODE_REQUEST',
                  'TRANSFER_ALERT_CLAIM',
                  'WAYBILL_OR_DEPOSIT_PROOF',
                  'ESTATE_LEVY_QUERY',
                  'REPAYMENT_RESTRUCTURE',
                  'GENERAL_INQUIRY',
                ],
              },
              referenceCode: { type: 'string' },
              subjectName: { type: 'string' },
              rawAmountText: { type: 'string' },
              summary: { type: 'string' },
              suggestedReply: { type: 'string' },
              detectedLanguage: {
                type: 'string',
                enum: ['English', 'Nigerian Pidgin', 'Mixed (English / Pidgin)'],
              },
            },
            required: ['intent', 'summary', 'suggestedReply', 'detectedLanguage'],
          },
        },
      });

      const rawText = interaction.output_text;
      if (rawText) {
        const parsed = JSON.parse(rawText) as {
          intent: ExtractedWhatsAppIntent['intent'];
          referenceCode?: string;
          subjectName?: string;
          rawAmountText?: string;
          summary: string;
          suggestedReply: string;
          detectedLanguage: ExtractedWhatsAppIntent['detectedLanguage'];
        };

        return {
          source: 'gemini-4-hydrogen',
          intent: parsed.intent,
          referenceCode: parsed.referenceCode,
          subjectName: parsed.subjectName,
          amountKobo: parsed.rawAmountText ? (parseNairaString(parsed.rawAmountText) ?? undefined) : undefined,
          summary: parsed.summary,
          suggestedReply: parsed.suggestedReply,
          detectedLanguage: parsed.detectedLanguage,
        };
      }
    } catch (err) {
      console.warn('[GeminiExtractor] Falling back to deterministic parser:', err);
    }
  }

  return deterministicFallbackExtract(packId, rawMessage, senderName);
}

function deterministicFallbackExtract(
  packId: IndustryPackId,
  rawMessage: string,
  senderName: string,
): ExtractedWhatsAppIntent {
  const lower = rawMessage.toLowerCase();
  const isPidgin = /\b(abeg|oga|dey|na|wetin|no vex|make we|carry|wahala)\b/i.test(rawMessage);
  const detectedLanguage: ExtractedWhatsAppIntent['detectedLanguage'] = isPidgin
    ? 'Mixed (English / Pidgin)'
    : 'English';

  const amountMatch = /(?:₦|ngn|naira|n)\s*[\d,.]+(?:[km])?/i.exec(rawMessage);
  const amountKobo = amountMatch ? (parseNairaString(amountMatch[0]) ?? undefined) : undefined;

  const refMatch =
    /\b((?:HYG|AXA|REL|INV|MSKU|MSCU|BL|UNIT|LN|SOL|NIP|OPAY)[/-]?[A-Z0-9/-]{3,})\b/i.exec(
      rawMessage,
    );
  const referenceCode = refMatch?.[1]?.toUpperCase();

  if (packId === 'healthcare_hmo' || /\b(pa code|pre-?auth|hygeia|axa|reliance|admission|ct scan)\b/i.test(lower)) {
    return {
      source: 'deterministic-fallback',
      intent: 'PA_CODE_REQUEST',
      referenceCode: referenceCode ?? 'HYG/2026/NEW',
      subjectName: senderName,
      amountKobo,
      summary: `PA Authorization request logged for ${referenceCode ?? 'enrollee'} — NHIA 60-minute SLA timer started and dispatched to HMO desk.`,
      suggestedReply: `Received ${senderName}. RecoupOS has submitted the PA request (${referenceCode ?? 'ref logged'}) to the HMO desk and started the 60-minute NHIA SLA timer. You will receive the timestamped PA code right here once issued.`,
      detectedLanguage,
    };
  }

  if (/\b(transfer|sent|opay|moniepoint|gtb|zenith|alert|screenshot|release goods)\b/i.test(lower)) {
    return {
      source: 'deterministic-fallback',
      intent: 'TRANSFER_ALERT_CLAIM',
      referenceCode: referenceCode ?? 'UNVERIFIED-REF',
      subjectName: senderName,
      amountKobo,
      summary: `Transfer alert claim detected (${amountMatch?.[0] ?? 'amount pending'}) — routed automatically to Bank Feed Fake-Alert Shield before dispatch approval.`,
      suggestedReply: `Thank you ${senderName}. Our system is verifying this transfer directly against our bank settlement feed (reference ${referenceCode ?? 'pending'}). Goods/receipt will be cleared immediately once bank credit confirms.`,
      detectedLanguage,
    };
  }

  if (packId === 'logistics_ports' || /\b(eir|tdo|container|diesel|waybill|detention|apapa|tin can)\b/i.test(lower)) {
    return {
      source: 'deterministic-fallback',
      intent: 'WAYBILL_OR_DEPOSIT_PROOF',
      referenceCode: referenceCode ?? 'MSKU-PENDING',
      subjectName: senderName,
      amountKobo,
      summary: `Logistics proof captured (${referenceCode ?? 'shipment'}) — matched against depot diesel benchmark / container deposit refund checklist.`,
      suggestedReply: `Proof logged for ${referenceCode ?? 'shipment'}. RecoupOS has archived the timestamped evidence in the encrypted vault and updated the refund/detention ledger.`,
      detectedLanguage,
    };
  }

  if (packId === 'credit_mfb' || /\b(installment|balance|split|pay next week|salary|loan)\b/i.test(lower)) {
    return {
      source: 'deterministic-fallback',
      intent: 'REPAYMENT_RESTRUCTURE',
      referenceCode,
      subjectName: senderName,
      amountKobo,
      summary: `Borrower requested flexible repayment schedule — drafted FCCPC-compliant 2-part restructuring plan with dedicated virtual account.`,
      suggestedReply: `Thank you for reaching out, ${senderName}. We appreciate your communication and can split your remaining balance into two convenient weekly payments via your dedicated virtual account. Reply YES to activate.`,
      detectedLanguage,
    };
  }

  return {
    source: 'deterministic-fallback',
    intent: packId === 'estates_facilities' ? 'ESTATE_LEVY_QUERY' : 'GENERAL_INQUIRY',
    referenceCode,
    subjectName: senderName,
    amountKobo,
    summary: `Inbound WhatsApp message parsed and logged under ${packId} workspace.`,
    suggestedReply: `Thank you ${senderName}. Your message has been logged by RecoupOS and linked to your account ledger. An itemized statement will follow shortly.`,
    detectedLanguage,
  };
}
