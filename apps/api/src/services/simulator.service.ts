import {
  enforceFccpcEthicalGuardrail,
  nairaToKobo,
  verifyTransferAlertClaim,
  type IndustryPackId,
} from '@recoupos/core';
import { processInboundWhatsAppMessage } from '../agents/whatsapp-agent.js';
import { workspaceRepository } from '../repositories/workspace.repository.js';

export class SimulatorService {
  checkFakeAlert(input: {
    packId: IndustryPackId;
    claimedAmountNaira: number;
    claimedSenderName: string;
    claimedReference: string;
    claimedBank: string;
    minutesAgo?: number;
    channelNote?: string;
  }) {
    const ws = workspaceRepository.getWorkspace(input.packId);
    const minutesAgo = input.minutesAgo ?? 35;
    const claimedAtIso = new Date(Date.now() - minutesAgo * 60_000).toISOString();

    const result = verifyTransferAlertClaim(
      {
        claimedAmountKobo: nairaToKobo(input.claimedAmountNaira),
        claimedSenderName: input.claimedSenderName,
        claimedReference: input.claimedReference,
        claimedBank: input.claimedBank,
        claimedAtIso,
        channelNote: input.channelNote,
      },
      ws.settlements,
    );

    workspaceRepository.appendAuditLog({
      tenantId: ws.tenant.id,
      actorType: 'agent',
      actorName: 'Fake-Alert Shield',
      action: `ALERT_${result.verdict}`,
      entityType: 'bank_transfer_claim',
      entityId: input.claimedReference,
      detail: `${result.verdict} (Risk ${result.riskScore}/100) for ₦${input.claimedAmountNaira.toLocaleString('en-NG')} from ${input.claimedSenderName}.`,
    });

    return result;
  }

  testFccpcGuardrail(message: string, sendTimeIso?: string) {
    return enforceFccpcEthicalGuardrail(message, sendTimeIso);
  }

  async simulateWhatsAppMessage(input: {
    packId: IndustryPackId;
    fromPhone: string;
    senderName: string;
    messageText: string;
    sendTimeIso?: string;
  }) {
    return processInboundWhatsAppMessage(input);
  }
}

export const simulatorService = new SimulatorService();
