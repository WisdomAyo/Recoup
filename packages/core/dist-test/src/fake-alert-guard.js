import { formatNaira } from './kobo.js';
import { nameSimilarityScore } from './entity-resolver.js';
/**
 * Fake Transfer Alert Guard
 * -------------------------
 * Protects Nigerian wholesalers, estates, hospitals, and logistics firms against
 * photoshopped/spoofed WhatsApp bank transfer alerts by cross-checking every claim
 * strictly against verified bank settlement records (Mono / Paystack / NIBSS).
 */
export function verifyTransferAlertClaim(claim, verifiedSettlements, nowIso = new Date().toISOString()) {
    const flags = [];
    const verifiedOnly = verifiedSettlements.filter((s) => s.bankVerified);
    const claimRefNorm = claim.claimedReference.trim().toUpperCase();
    // 1. Check exact NIP / Bank Session Reference match
    const exactRefMatch = verifiedOnly.find((s) => s.bankSessionId.trim().toUpperCase() === claimRefNorm);
    if (exactRefMatch) {
        if (exactRefMatch.paidKobo === claim.claimedAmountKobo) {
            return {
                verdict: 'VERIFIED_BANK_CREDIT',
                riskScore: 4,
                matchedSettlementId: exactRefMatch.id,
                flags: ['Exact NIP/bank session ID and exact kobo amount verified on bank feed'],
                recommendedAction: 'Safe to release goods / mark invoice paid.',
            };
        }
        flags.push(`Session ID ${claim.claimedReference} exists, BUT bank credited ${formatNaira(exactRefMatch.paidKobo)} while WhatsApp screenshot claims ${formatNaira(claim.claimedAmountKobo)} (amount tampering detected).`);
        return {
            verdict: 'SUSPECTED_FAKE_ALERT',
            riskScore: 97,
            matchedSettlementId: exactRefMatch.id,
            flags,
            recommendedAction: 'HOLD GOODS IMMEDIATELY. Do not release inventory or credit. Request genuine bank statement proof and escalate to management.',
        };
    }
    // 2. Fallback check: same exact amount + sender name match in verified bank feed
    const amountAndNameMatch = verifiedOnly.find((s) => s.paidKobo === claim.claimedAmountKobo &&
        nameSimilarityScore(s.payerName, claim.claimedSenderName) >= 0.72);
    if (amountAndNameMatch) {
        return {
            verdict: 'VERIFIED_BANK_CREDIT',
            riskScore: 14,
            matchedSettlementId: amountAndNameMatch.id,
            flags: [
                `Verified bank credit of ${formatNaira(amountAndNameMatch.paidKobo)} from "${amountAndNameMatch.payerName}" (session ${amountAndNameMatch.bankSessionId}).`,
            ],
            recommendedAction: 'Bank credit confirmed. Safe to clear obligation.',
        };
    }
    // 3. No matching bank credit found — distinguish NIP lag (< 20 mins) vs Suspected Fake Alert
    const claimedMs = Date.parse(claim.claimedAtIso);
    const nowMs = Date.parse(nowIso);
    const minutesElapsed = Number.isNaN(claimedMs) || Number.isNaN(nowMs)
        ? 999
        : Math.max(0, Math.round((nowMs - claimedMs) / 60_000));
    if (claimRefNorm.length < 8) {
        flags.push(`Suspiciously short or malformed NIP/transfer reference ("${claim.claimedReference}").`);
    }
    if (minutesElapsed <= 20 && flags.length === 0) {
        flags.push(`No matching credit for ${formatNaira(claim.claimedAmountKobo)} yet (${minutesElapsed}m elapsed since claimed transfer).`);
        return {
            verdict: 'PENDING_NIP_SETTLEMENT',
            riskScore: 52,
            flags,
            recommendedAction: 'HOLD GOODS temporarily. RecoupOS will re-check the bank feed automatically in 10 minutes before clearing.',
        };
    }
    flags.push(`No verified credit of ${formatNaira(claim.claimedAmountKobo)} from "${claim.claimedSenderName}" found after ${minutesElapsed} minutes.`);
    if (claim.channelNote && /network|urgent|release|driver waiting/i.test(claim.channelNote)) {
        flags.push('High-pressure urgency phrasing detected ("network/urgent/release") — common fake-alert social engineering signal.');
    }
    return {
        verdict: 'SUSPECTED_FAKE_ALERT',
        riskScore: Math.min(99, 78 + flags.length * 7),
        flags,
        recommendedAction: 'DO NOT RELEASE GOODS OR SERVICE. Screenshot does not match any verified bank settlement. Send automated verification hold message and alert accounts desk.',
    };
}
//# sourceMappingURL=fake-alert-guard.js.map