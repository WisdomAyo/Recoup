import {
  evaluateSlaWindow,
  type GuardrailCheckResult,
  type IndustryPackId,
} from '@recoupos/core';
import { defaultPackRegistry } from '@recoupos/packs';
import { workspaceRepository } from '../repositories/workspace.repository.js';
import { extractMessyNigerianMessage, type ExtractedWhatsAppIntent } from './gemini-extractor.js';

export interface WhatsAppInboundInput {
  packId: IndustryPackId;
  fromPhone: string;
  senderName: string;
  messageText: string;
  sendTimeIso?: string;
}

export interface WhatsAppAgentOutcome {
  extracted: ExtractedWhatsAppIntent;
  guardrailCheck: GuardrailCheckResult;
  slaCountdown?: ReturnType<typeof evaluateSlaWindow>;
  dispatchedReply: string;
  loggedAuditId: string;
}

/**
 * Autonomous WhatsApp Agent Runner
 * --------------------------------
 * Processes inbound Nigerian WhatsApp messages (English / Pidgin / voice transcripts),
 * checks pack-specific compliance guardrails (e.g., FCCPC 08:00-20:00 WAT),
 * starts SLA timers (e.g., NHIA 60-minute PA clock), and logs every action to the NDPA audit trail.
 */
export async function processInboundWhatsAppMessage(
  input: WhatsAppInboundInput,
): Promise<WhatsAppAgentOutcome> {
  const pack = defaultPackRegistry.get(input.packId);
  const ws = workspaceRepository.getWorkspace(input.packId);
  const nowIso = input.sendTimeIso ?? new Date().toISOString();

  const extracted = await extractMessyNigerianMessage(
    input.packId,
    input.messageText,
    input.senderName,
  );

  // Enforce pack-level outbound compliance guardrails (e.g., FCCPC for credit_mfb)
  const guardrailCheck: GuardrailCheckResult = pack.checkOutboundMessage
    ? pack.checkOutboundMessage(extracted.suggestedReply, nowIso)
    : { allowed: true, violations: [], sanitizedMessage: extracted.suggestedReply };

  const dispatchedReply = guardrailCheck.allowed
    ? extracted.suggestedReply
    : `[QUEUED FOR 08:00 WAT COMPLIANCE WINDOW] ${extracted.suggestedReply}`;

  const slaCountdown =
    extracted.intent === 'PA_CODE_REQUEST'
      ? evaluateSlaWindow(nowIso, pack.slaHours, nowIso)
      : undefined;

  const auditEntry = workspaceRepository.appendAuditLog({
    tenantId: ws.tenant.id,
    actorType: 'agent',
    actorName: `WhatsApp Agent (${extracted.source})`,
    action: `WA_${extracted.intent}`,
    entityType: 'whatsapp_message',
    entityId: extracted.referenceCode ?? input.fromPhone,
    detail: `${input.senderName} (${input.fromPhone}): ${extracted.summary}`,
  });

  return {
    extracted,
    guardrailCheck,
    slaCountdown,
    dispatchedReply,
    loggedAuditId: auditEntry.id,
  };
}
