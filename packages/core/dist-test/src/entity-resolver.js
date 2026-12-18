const HONORIFICS = new Set([
    'mr',
    'mrs',
    'ms',
    'miss',
    'dr',
    'prof',
    'chief',
    'alhaji',
    'alhaja',
    'engr',
    'barr',
    'pastor',
    'rev',
    'hon',
    'arch',
    'pharm',
    'nurse',
    'sir',
    'lady',
    'opay',
    'moniepoint',
    'palmpay',
    'kuda',
    'gtb',
    'gtbank',
    'zenith',
    'uba',
    'access',
    'firstbank',
]);
export const AUTO_MATCH_CONFIDENCE_THRESHOLD = 0.88;
export function normalizeNameTokens(name) {
    return name
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((token) => token.length > 0 && !HONORIFICS.has(token));
}
export function extractReferenceDigits(ref) {
    if (!ref)
        return '';
    const digits = ref.replace(/[^0-9a-z]/gi, '').toUpperCase();
    return digits;
}
/** Standard Jaro-Winkler similarity (0..1) for handling misspelled Nigerian names. */
export function jaroWinklerSimilarity(aRaw, bRaw) {
    const a = aRaw.toLowerCase().trim();
    const b = bRaw.toLowerCase().trim();
    if (!a || !b)
        return 0;
    if (a === b)
        return 1;
    const matchWindow = Math.max(0, Math.floor(Math.max(a.length, b.length) / 2) - 1);
    const aMatches = new Array(a.length).fill(false);
    const bMatches = new Array(b.length).fill(false);
    let matches = 0;
    for (let i = 0; i < a.length; i++) {
        const start = Math.max(0, i - matchWindow);
        const end = Math.min(i + matchWindow + 1, b.length);
        for (let j = start; j < end; j++) {
            if (bMatches[j] || a[i] !== b[j])
                continue;
            aMatches[i] = true;
            bMatches[j] = true;
            matches++;
            break;
        }
    }
    if (matches === 0)
        return 0;
    let transpositions = 0;
    let k = 0;
    for (let i = 0; i < a.length; i++) {
        if (!aMatches[i])
            continue;
        while (!bMatches[k])
            k++;
        if (a[i] !== b[k])
            transpositions++;
        k++;
    }
    const jaro = (matches / a.length + matches / b.length + (matches - transpositions / 2) / matches) / 3;
    let prefix = 0;
    for (let i = 0; i < Math.min(4, a.length, b.length); i++) {
        if (a[i] === b[i])
            prefix++;
        else
            break;
    }
    return jaro + prefix * 0.1 * (1 - jaro);
}
/**
 * Handles reordered names, initials, and Nigerian compound surnames:
 * e.g. "Chukwuemeka Okafor" vs "Okafor C. Emeka" -> high score.
 */
export function nameSimilarityScore(nameA, nameB) {
    const tokensA = normalizeNameTokens(nameA);
    const tokensB = normalizeNameTokens(nameB);
    if (tokensA.length === 0 || tokensB.length === 0)
        return 0;
    let matchedWeight = 0;
    for (const tA of tokensA) {
        let bestTokenScore = 0;
        for (const tB of tokensB) {
            if (tA === tB) {
                bestTokenScore = 1;
                break;
            }
            // Initial match (e.g., "c" matches "chukwuemeka")
            if ((tA.length === 1 && tB.startsWith(tA)) || (tB.length === 1 && tA.startsWith(tB))) {
                bestTokenScore = Math.max(bestTokenScore, 0.85);
                continue;
            }
            // Compound Nigerian name containment (e.g., "emeka" inside "chukwuemeka")
            if (tA.length >= 4 && tB.length >= 4 && (tA.includes(tB) || tB.includes(tA))) {
                bestTokenScore = Math.max(bestTokenScore, 0.92);
                continue;
            }
            bestTokenScore = Math.max(bestTokenScore, jaroWinklerSimilarity(tA, tB));
        }
        matchedWeight += bestTokenScore;
    }
    const avgForward = matchedWeight / tokensA.length;
    const rawJw = jaroWinklerSimilarity(tokensA.join(' '), tokensB.join(' '));
    return Math.min(1, Math.max(avgForward, rawJw));
}
function daysBetween(dateA, dateB) {
    const a = Date.parse(dateA);
    const b = Date.parse(dateB);
    if (Number.isNaN(a) || Number.isNaN(b))
        return 999;
    return Math.abs(Math.round((a - b) / (1000 * 60 * 60 * 24)));
}
/**
 * Multi-signal entity resolution connecting messy Nigerian remittances or 3rd-party transfers
 * to exact billed obligations.
 */
export function scoreObligationSettlementMatch(obligation, settlement) {
    const reasons = [];
    let score = 0;
    // 1. Reference / Enrollee ID / Container / Invoice suffix match (strongest signal: up to 0.45)
    const obRef = extractReferenceDigits(obligation.externalRef);
    const stRef = extractReferenceDigits(settlement.externalRef);
    const narrationNorm = extractReferenceDigits(settlement.narration);
    let refMatched = false;
    if (obRef && stRef && (obRef === stRef || obRef.endsWith(stRef) || stRef.endsWith(obRef))) {
        const overlapLen = Math.min(obRef.length, stRef.length);
        if (overlapLen >= 4) {
            score += obRef === stRef ? 0.46 : 0.4;
            refMatched = true;
            reasons.push(obRef === stRef
                ? `Exact reference match (${obligation.externalRef})`
                : `Truncated reference suffix match (${settlement.externalRef} -> ${obligation.externalRef})`);
        }
    }
    else if (obRef.length >= 4 && narrationNorm.includes(obRef.slice(-5))) {
        score += 0.36;
        refMatched = true;
        reasons.push(`Reference fragment detected in bank narration ("${settlement.narration}")`);
    }
    // 2. Subject Name vs Payer Name or Narration (up to 0.34)
    const directNameSim = nameSimilarityScore(obligation.subjectName, settlement.payerName);
    const narrationNameSim = nameSimilarityScore(obligation.subjectName, settlement.narration);
    const bestNameSim = Math.max(directNameSim, narrationNameSim);
    // Detect family / relative 3rd-party transfers (e.g., "Amina Danladi" paying for "Musa Danladi"
    // or "Emeka Okafor" paying for "Grace Okafor") where surname matches but first name differs.
    const subjectTokens = normalizeNameTokens(obligation.subjectName);
    const payerTokens = normalizeNameTokens(settlement.payerName);
    const unmatchedSubjectTokens = subjectTokens.filter((sTok) => !payerTokens.some((pTok) => pTok === sTok ||
        (pTok.length === 1 && sTok.startsWith(pTok)) ||
        (sTok.length === 1 && pTok.startsWith(sTok)) ||
        (sTok.length >= 4 && pTok.length >= 4 && (sTok.includes(pTok) || pTok.includes(sTok))) ||
        jaroWinklerSimilarity(sTok, pTok) >= 0.85));
    const hasNarrationThirdPartySignal = narrationNameSim > directNameSim + 0.05 ||
        /\b(for|behalf|part pay)\b/i.test(settlement.narration);
    const isThirdPartyPayer = (directNameSim < 0.55 && (narrationNameSim >= 0.65 || refMatched)) ||
        (unmatchedSubjectTokens.length > 0 && hasNarrationThirdPartySignal && (narrationNameSim >= 0.7 || refMatched));
    if (bestNameSim >= 0.72) {
        score += bestNameSim * 0.34;
        if (isThirdPartyPayer) {
            reasons.push(`3rd-party payer "${settlement.payerName}" linked via narration clue ("${settlement.narration}")`);
        }
        else {
            reasons.push(`Fuzzy name match (${Math.round(bestNameSim * 100)}%): "${settlement.payerName}" <-> "${obligation.subjectName}"`);
        }
    }
    else if (isThirdPartyPayer) {
        score += 0.22;
        reasons.push(`3rd-party transfer from "${settlement.payerName}" matched by reference`);
    }
    // 3. Counterparty alignment (up to 0.12)
    if (settlement.counterpartyId && settlement.counterpartyId === obligation.counterpartyId) {
        score += 0.12;
        reasons.push('Matched counterparty organization');
    }
    // 4. Amount proximity (up to 0.14 — still allows partial payments/haircuts to match!)
    if (obligation.expectedKobo > 0 && settlement.paidKobo > 0) {
        const ratio = settlement.paidKobo / obligation.expectedKobo;
        if (ratio === 1) {
            score += 0.14;
            reasons.push('Exact kobo amount match');
        }
        else if (ratio >= 0.4 && ratio <= 1.05) {
            score += 0.09;
            reasons.push(`Partial / short-paid transfer (${Math.round(ratio * 100)}% of expected)`);
        }
    }
    // 5. Reasonable date chronology (settlement on/after service date within 180 days: up to 0.06)
    const dayGap = daysBetween(obligation.serviceDate, settlement.settledDate);
    if (dayGap <= 180) {
        score += 0.06;
    }
    const confidence = Number(Math.min(0.99, Math.max(0, score)).toFixed(2));
    return {
        obligationId: obligation.id,
        settlementId: settlement.id,
        confidence,
        needsHumanReview: confidence < AUTO_MATCH_CONFIDENCE_THRESHOLD,
        isThirdPartyPayer,
        reasons,
    };
}
/**
 * Matches each settlement to its single highest-confidence eligible obligation
 * (one-to-one greedy best-first assignment above minimum linkage threshold).
 */
export function resolveEntityMatches(obligations, settlements, minLinkThreshold = 0.5) {
    const candidates = [];
    for (const obligation of obligations) {
        for (const settlement of settlements) {
            const candidate = scoreObligationSettlementMatch(obligation, settlement);
            if (candidate.confidence >= minLinkThreshold) {
                candidates.push(candidate);
            }
        }
    }
    candidates.sort((a, b) => b.confidence - a.confidence);
    const matchedByObligation = new Map();
    const usedSettlements = new Set();
    for (const candidate of candidates) {
        if (matchedByObligation.has(candidate.obligationId))
            continue;
        if (usedSettlements.has(candidate.settlementId))
            continue;
        matchedByObligation.set(candidate.obligationId, candidate);
        usedSettlements.add(candidate.settlementId);
    }
    return matchedByObligation;
}
//# sourceMappingURL=entity-resolver.js.map