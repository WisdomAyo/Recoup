import type { FakeAlertCheckResult, FakeAlertClaim, Settlement } from './types.js';
/**
 * Fake Transfer Alert Guard
 * -------------------------
 * Protects Nigerian wholesalers, estates, hospitals, and logistics firms against
 * photoshopped/spoofed WhatsApp bank transfer alerts by cross-checking every claim
 * strictly against verified bank settlement records (Mono / Paystack / NIBSS).
 */
export declare function verifyTransferAlertClaim(claim: FakeAlertClaim, verifiedSettlements: readonly Settlement[], nowIso?: string): FakeAlertCheckResult;
//# sourceMappingURL=fake-alert-guard.d.ts.map