import type { EntityMatchResult, Obligation, Settlement } from './types.js';
export declare const AUTO_MATCH_CONFIDENCE_THRESHOLD = 0.88;
export declare function normalizeNameTokens(name: string): string[];
export declare function extractReferenceDigits(ref?: string): string;
/** Standard Jaro-Winkler similarity (0..1) for handling misspelled Nigerian names. */
export declare function jaroWinklerSimilarity(aRaw: string, bRaw: string): number;
/**
 * Handles reordered names, initials, and Nigerian compound surnames:
 * e.g. "Chukwuemeka Okafor" vs "Okafor C. Emeka" -> high score.
 */
export declare function nameSimilarityScore(nameA: string, nameB: string): number;
/**
 * Multi-signal entity resolution connecting messy Nigerian remittances or 3rd-party transfers
 * to exact billed obligations.
 */
export declare function scoreObligationSettlementMatch(obligation: Obligation, settlement: Settlement): EntityMatchResult;
/**
 * Matches each settlement to its single highest-confidence eligible obligation
 * (one-to-one greedy best-first assignment above minimum linkage threshold).
 */
export declare function resolveEntityMatches(obligations: readonly Obligation[], settlements: readonly Settlement[], minLinkThreshold?: number): Map<string, EntityMatchResult>;
//# sourceMappingURL=entity-resolver.d.ts.map