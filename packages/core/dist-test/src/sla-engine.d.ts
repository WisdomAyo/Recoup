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
export declare function evaluateSlaWindow(startedAtIso: string, slaHours: number, nowIso?: string): SlaStatus;
/**
 * Hardcoded FCCPC & NDPA Outbound Communication Guardrail (Africa/Lagos WAT).
 * Ensures autonomous collection agents can NEVER harass borrowers, contact phonebooks,
 * or message outside statutory hours (08:00–20:00 WAT).
 */
export declare function enforceFccpcEthicalGuardrail(message: string, sendTimeIso?: string): GuardrailCheckResult;
//# sourceMappingURL=sla-engine.d.ts.map