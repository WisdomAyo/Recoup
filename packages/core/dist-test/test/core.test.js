import assert from 'node:assert/strict';
import test from 'node:test';
import { computeCommissionKobo, computeVarianceKobo, enforceFccpcEthicalGuardrail, evaluateSlaWindow, formatNaira, nameSimilarityScore, nairaToKobo, parseNairaString, resolveEntityMatches, verifyTransferAlertClaim, } from '../src/index.js';
test('deterministic integer-kobo arithmetic prevents floating-point drift', () => {
    const expected = nairaToKobo(1_250_000.5);
    const paid = nairaToKobo(840_000.25);
    assert.equal(expected, 125_000_050);
    assert.equal(computeVarianceKobo(expected, paid), 41_000_025);
    assert.equal(computeCommissionKobo(100_000_000, 1500), 15_000_000); // 15% of ₦1M = ₦150k
    assert.equal(formatNaira(15_000_000), '₦150,000');
    assert.equal(formatNaira(15_000_000, { compact: true }), '₦150.0k');
    assert.equal(parseNairaString('₦1.5m'), 150_000_000);
    assert.equal(parseNairaString('N450k'), 45_000_000);
});
test('Nigerian fuzzy entity resolver matches reordered names, truncated IDs, and 3rd-party OPay transfers', () => {
    assert.ok(nameSimilarityScore('Chukwuemeka Okafor', 'Okafor C. Emeka') >= 0.85);
    assert.ok(nameSimilarityScore('Mrs. Bukola Adeyemi', 'ADEYEMI BUKOLA') >= 0.95);
    const obligations = [
        {
            id: 'ob-1',
            tenantId: 't1',
            counterpartyId: 'cp-1',
            externalRef: 'HYG/2026/00481',
            subjectName: 'Chukwuemeka Okafor',
            lineDescription: 'Appendectomy Admission',
            serviceDate: '2026-11-10',
            dueDate: '2026-12-05',
            expectedKobo: nairaToKobo(450_000),
        },
        {
            id: 'ob-2',
            tenantId: 't1',
            counterpartyId: 'cp-2',
            externalRef: 'INV-88412',
            subjectName: 'Alhaji Musa Danladi',
            lineDescription: '200 Bags Dangote Cement',
            serviceDate: '2026-11-12',
            dueDate: '2026-11-26',
            expectedKobo: nairaToKobo(1_800_000),
        },
    ];
    const settlements = [
        {
            id: 'st-1',
            tenantId: 't1',
            counterpartyId: 'cp-1',
            externalRef: '00481',
            payerName: 'Okafor C. Emeka',
            narration: 'HMO Settlement Nov batch',
            settledDate: '2026-12-10',
            paidKobo: nairaToKobo(310_000),
            bankSessionId: 'NIP-99881122',
            bankVerified: true,
        },
        {
            id: 'st-2',
            tenantId: 't1',
            payerName: 'Amina Danladi (OPay)',
            narration: 'Transfer for Musa Danladi INV-88412 part payment',
            settledDate: '2026-11-28',
            paidKobo: nairaToKobo(900_000),
            bankSessionId: 'OPAY-77665544',
            bankVerified: true,
        },
    ];
    const matches = resolveEntityMatches(obligations, settlements);
    assert.equal(matches.get('ob-1')?.settlementId, 'st-1');
    assert.ok((matches.get('ob-1')?.confidence ?? 0) >= 0.88);
    assert.equal(matches.get('ob-2')?.settlementId, 'st-2');
    assert.equal(matches.get('ob-2')?.isThirdPartyPayer, true);
});
test('fake transfer alert guard detects spoofed screenshots and altered amounts', () => {
    const verifiedBankFeed = [
        {
            id: 'st-real',
            tenantId: 't2',
            payerName: 'Chidi Electronics Ltd',
            narration: 'INV-201',
            settledDate: '2026-12-17',
            paidKobo: nairaToKobo(50_000),
            bankSessionId: '000013261217000199',
            bankVerified: true,
        },
    ];
    // Tampered amount on real session ID (paid ₦50k, edited screenshot claims ₦500k)
    const tampered = verifyTransferAlertClaim({
        claimedAmountKobo: nairaToKobo(500_000),
        claimedSenderName: 'Chidi Electronics Ltd',
        claimedReference: '000013261217000199',
        claimedBank: 'GTBank',
        claimedAtIso: '2026-12-17T10:00:00Z',
    }, verifiedBankFeed, '2026-12-17T10:40:00Z');
    assert.equal(tampered.verdict, 'SUSPECTED_FAKE_ALERT');
    assert.ok(tampered.riskScore >= 90);
    // Completely fabricated alert after 45 mins
    const fake = verifyTransferAlertClaim({
        claimedAmountKobo: nairaToKobo(1_200_000),
        claimedSenderName: 'Kolawole Stores',
        claimedReference: 'FAKE123',
        claimedBank: 'OPay',
        claimedAtIso: '2026-12-17T09:00:00Z',
        channelNote: 'Oga please release goods urgent, driver waiting bank network bad',
    }, verifiedBankFeed, '2026-12-17T09:45:00Z');
    assert.equal(fake.verdict, 'SUSPECTED_FAKE_ALERT');
});
test('FCCPC ethical guardrail blocks abusive language and out-of-hours messages (WAT)', () => {
    // 22:00 WAT (21:00 UTC) -> blocked
    const lateNight = enforceFccpcEthicalGuardrail('Good evening, your installment of ₦45,000 is due. Click here to reschedule.', '2026-12-17T21:00:00Z');
    assert.equal(lateNight.allowed, false);
    // Abusive / contact-shaming threat during daytime -> blocked
    const abusive = enforceFccpcEthicalGuardrail('You are a scammer and we will broadcast your picture to your phonebook contacts!', '2026-12-17T11:00:00Z');
    assert.equal(abusive.allowed, false);
    assert.ok(abusive.violations.length >= 2);
    // Respectful daytime restructuring offer (12:00 WAT = 11:00 UTC) -> allowed
    const clean = enforceFccpcEthicalGuardrail('Hello Mr. Balogun, we noticed your ₦45,000 payment is 12 days overdue. Reply 1 to split into two weekly payments via your dedicated virtual account.', '2026-12-17T11:00:00Z');
    assert.equal(clean.allowed, true);
});
test('NHIA 60-minute PA SLA countdown correctly flags breaches', () => {
    const breached = evaluateSlaWindow('2026-12-17T10:00:00Z', 1, '2026-12-17T11:25:00Z');
    assert.equal(breached.breached, true);
    assert.equal(breached.minutesOverdue, 25);
});
//# sourceMappingURL=core.test.js.map