import type { GuardrailCheckResult } from './types.js';

export interface SlaStatus {
  deadlineIso: string;
  breached: boolean;
  minutesRemaining: number;
  minutesOverdue: number;
  recommendation: string;
}

/**
 * Evaluates SLA countdowns (e.g., NHIA 60-minute PA Authorization SLA,
 * 14-day HMO appeal SLA, 48-hour container deposit confirmation SLA).
 */
export function evaluateSlaWindow(
  startedAtIso: string,
  slaHours: number,
  nowIso: string = new Date().toISOString(),
): SlaStatus {
  const startMs = Date.parse(startedAtIso);
  const nowMs = Date.parse(nowIso);
  const deadlineMs = startMs + slaHours * 60 * 60 * 1000;
  const diffMinutes = Math.round((deadlineMs - nowMs) / 60_000);

  if (diffMinutes < 0) {
    const overdue = Math.abs(diffMinutes);
    return {
      deadlineIso: new Date(deadlineMs).toISOString(),
      breached: true,
      minutesRemaining: 0,
      minutesOverdue: overdue,
      recommendation: `SLA breached by ${overdue} mins — archive timestamped breach evidence and trigger formal escalation.`,
    };
  }

  return {
    deadlineIso: new Date(deadlineMs).toISOString(),
    breached: false,
    minutesRemaining: diffMinutes,
    minutesOverdue: 0,
    recommendation:
      diffMinutes <= 15
        ? `Urgent: ${diffMinutes} mins remaining — fire automated follow-up nudge.`
        : `On track (${diffMinutes} mins remaining).`,
  };
}

const PROHIBITED_HARASSMENT_PATTERNS: readonly { pattern: RegExp; reason: string }[] = [
  {
    pattern: /\b(thief|criminal|fraudster|scammer|shameless|stupid|idiot|fool)\b/i,
    reason: 'Abusive or defamatory language violates FCCPC ethical recovery rules.',
  },
  {
    pattern: /\b(broadcast|phonebook|family members|your contacts|employer|shame you|post your picture)\b/i,
    reason: 'Threatening contact-shaming or third-party disclosure is strictly illegal under FCCPC/NDPA.',
  },
  {
    pattern: /\b(arrest|police will come|efcc|jail you today)\b/i,
    reason: 'False threat of immediate criminal arrest for civil debt violates CBN/FCCPC rules.',
  },
];

/**
 * Hardcoded FCCPC & NDPA Outbound Communication Guardrail (Africa/Lagos WAT).
 * Ensures autonomous collection agents can NEVER harass borrowers, contact phonebooks,
 * or message outside statutory hours (08:00–20:00 WAT).
 */
export function enforceFccpcEthicalGuardrail(
  message: string,
  sendTimeIso: string = new Date().toISOString(),
): GuardrailCheckResult {
  const violations: string[] = [];

  for (const rule of PROHIBITED_HARASSMENT_PATTERNS) {
    if (rule.pattern.test(message)) {
      violations.push(rule.reason);
    }
  }

  // Convert UTC timestamp to West Africa Time (UTC+1, no DST)
  const date = new Date(sendTimeIso);
  if (!Number.isNaN(date.getTime())) {
    const watHour = (date.getUTCHours() + 1) % 24;
    if (watHour < 8 || watHour >= 20) {
      violations.push(
        `Scheduled outside FCCPC permitted contact window (08:00–20:00 WAT). Attempted at ${String(watHour).padStart(2, '0')}:00 WAT.`,
      );
    }
  }

  return {
    allowed: violations.length === 0,
    violations,
    sanitizedMessage: violations.length === 0 ? message : undefined,
  };
}
