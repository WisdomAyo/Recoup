import type { Kobo } from './types.js';
/**
 * Deterministic Integer-Kobo Financial Arithmetic
 * ------------------------------------------------
 * All amounts in RecoupOS are stored and calculated strictly as integer kobo
 * (1 Naira = 100 kobo). LLMs must NEVER perform arithmetic on monetary figures.
 */
export declare function assertValidKobo(value: number, label?: string): Kobo;
export declare function nairaToKobo(naira: number): Kobo;
export declare function koboToNaira(kobo: Kobo): number;
export declare function sumKobo(values: readonly Kobo[]): Kobo;
/**
 * Positive variance = shortfall / money owed or leaked.
 * Negative variance = overpayment / credit balance.
 */
export declare function computeVarianceKobo(expectedKobo: Kobo, settledKobo: Kobo): Kobo;
/**
 * Computes GaaS outcome commission from basis points (100 bps = 1%, 1500 bps = 15%).
 * Uses deterministic integer rounding to nearest kobo.
 */
export declare function computeCommissionKobo(amountKobo: Kobo, feeBps: number): Kobo;
/**
 * Formats integer kobo as Nigerian Naira (e.g. "₦12,450,000.00" or compact "₦12.45M").
 */
export declare function formatNaira(kobo: Kobo, options?: {
    showKobo?: boolean;
    compact?: boolean;
}): string;
/**
 * Parses messy Nigerian money strings from WhatsApp, Excel, or PDFs into integer kobo.
 * Supports: "₦1,250,000.50", "NGN 450,000", "N350k", "2.4m", "85000".
 */
export declare function parseNairaString(raw: string): Kobo | null;
//# sourceMappingURL=kobo.d.ts.map