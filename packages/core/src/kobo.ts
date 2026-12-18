import type { Kobo } from './types.js';

/**
 * Deterministic Integer-Kobo Financial Arithmetic
 * ------------------------------------------------
 * All amounts in RecoupOS are stored and calculated strictly as integer kobo
 * (1 Naira = 100 kobo). LLMs must NEVER perform arithmetic on monetary figures.
 */

export function assertValidKobo(value: number, label = 'kobo'): Kobo {
  if (!Number.isFinite(value) || !Number.isSafeInteger(value)) {
    throw new RangeError(`Expected safe integer for ${label}, received: ${value}`);
  }
  return value;
}

export function nairaToKobo(naira: number): Kobo {
  if (!Number.isFinite(naira)) {
    throw new RangeError(`Invalid naira amount: ${naira}`);
  }
  return assertValidKobo(Math.round(naira * 100), 'nairaToKobo');
}

export function koboToNaira(kobo: Kobo): number {
  assertValidKobo(kobo);
  return kobo / 100;
}

export function sumKobo(values: readonly Kobo[]): Kobo {
  let total = 0;
  for (const val of values) {
    total += assertValidKobo(val);
  }
  return assertValidKobo(total, 'sumKobo');
}

/**
 * Positive variance = shortfall / money owed or leaked.
 * Negative variance = overpayment / credit balance.
 */
export function computeVarianceKobo(expectedKobo: Kobo, settledKobo: Kobo): Kobo {
  return assertValidKobo(
    assertValidKobo(expectedKobo, 'expectedKobo') -
      assertValidKobo(settledKobo, 'settledKobo'),
    'varianceKobo',
  );
}

/**
 * Computes GaaS outcome commission from basis points (100 bps = 1%, 1500 bps = 15%).
 * Uses deterministic integer rounding to nearest kobo.
 */
export function computeCommissionKobo(amountKobo: Kobo, feeBps: number): Kobo {
  assertValidKobo(amountKobo, 'amountKobo');
  if (!Number.isInteger(feeBps) || feeBps < 0 || feeBps > 10_000) {
    throw new RangeError(`feeBps must be an integer between 0 and 10000, got ${feeBps}`);
  }
  if (amountKobo <= 0 || feeBps === 0) return 0;
  return assertValidKobo(Math.round((amountKobo * feeBps) / 10_000), 'commissionKobo');
}

/**
 * Formats integer kobo as Nigerian Naira (e.g. "₦12,450,000.00" or compact "₦12.45M").
 */
export function formatNaira(kobo: Kobo, options: { showKobo?: boolean; compact?: boolean } = {}): string {
  assertValidKobo(kobo);
  const { showKobo = false, compact = false } = options;
  const sign = kobo < 0 ? '-' : '';
  const absNaira = Math.abs(kobo) / 100;

  if (compact) {
    if (absNaira >= 1_000_000_000) {
      return `${sign}₦${(absNaira / 1_000_000_000).toFixed(2)}B`;
    }
    if (absNaira >= 1_000_000) {
      return `${sign}₦${(absNaira / 1_000_000).toFixed(2)}M`;
    }
    if (absNaira >= 1_000) {
      return `${sign}₦${(absNaira / 1_000).toFixed(1)}k`;
    }
  }

  const formatted = absNaira.toLocaleString('en-NG', {
    minimumFractionDigits: showKobo ? 2 : 0,
    maximumFractionDigits: showKobo ? 2 : 0,
  });

  return `${sign}₦${formatted}`;
}

/**
 * Parses messy Nigerian money strings from WhatsApp, Excel, or PDFs into integer kobo.
 * Supports: "₦1,250,000.50", "NGN 450,000", "N350k", "2.4m", "85000".
 */
export function parseNairaString(raw: string): Kobo | null {
  const cleaned = raw
    .trim()
    .replace(/^(ngn|naira|₦|n)\s*/i, '')
    .replace(/,/g, '')
    .replace(/\s+/g, '');

  const match = /^(-?\d+(?:\.\d+)?)([km])?$/i.exec(cleaned);
  if (!match) return null;

  const base = Number(match[1]);
  if (!Number.isFinite(base)) return null;

  const suffix = match[2]?.toLowerCase();
  const multiplier = suffix === 'm' ? 1_000_000 : suffix === 'k' ? 1_000 : 1;

  return nairaToKobo(base * multiplier);
}
