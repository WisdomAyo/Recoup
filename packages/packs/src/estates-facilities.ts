import { computeVarianceKobo, formatNaira, type IndustryPackDefinition } from '@recoupos/core';

/**
 * Industry Pack 4: Nigerian Gated Estates, Commercial Plazas & Facility Management
 * Focus: Service-Charge Arrears, Band A Power/Diesel Reconciliation & Vendor Quote Audits
 */
export const estatesFacilitiesPack: IndustryPackDefinition = {
  id: 'estates_facilities',
  name: 'Estates & Plazas — Service Charge, Power & Vendor Audit',
  shortName: 'Estates & Plazas',
  subdomain: 'estates.recoupos.ng',
  tagline: 'Raise estate service-charge collection from 55% to 90%+, kill manual WhatsApp receipt verification, and stop artisan/diesel inflation.',
  targetBuyers: 'Gated Estate EXCOs (Lekki, Ikoyi, VI, Abuja, PH), Shopping Plazas & Facility Managers',
  primaryChannels: ['Resident WhatsApp Portal', 'Dedicated Virtual Accounts', 'Vendor Quote Benchmark Engine'],
  regulatorOrStandard: 'Estate Facility Bylaws & NDPA 2023',
  defaultRecoveryFeeBps: 500, // 5% of recovered arrears + vendor savings
  slaHours: 72,
  accentColor: '#8b5cf6',
  counterpartyLabel: 'Resident / Shop Tenant / Maintenance Vendor',
  obligationLabel: 'Service Charge / Diesel Levy / Vendor Quote',
  evidenceLabel: 'Verified Bank Credit / Meter & Quote Proof',

  classifyVariance(ctx) {
    const { obligation, settlement, ruleItem } = ctx;

    if (settlement && !settlement.bankVerified) {
      return {
        category: 'SUSPECTED_FAKE_ALERT',
        recoverableKobo: obligation.expectedKobo,
        explanation: `Resident transfer screenshot (${formatNaira(settlement.paidKobo)}) for ${obligation.externalRef} is NOT confirmed on the estate bank feed.`,
        recommendedAction:
          'Hold power-token vending approval and send automated polite bank-verification notice on WhatsApp.',
      };
    }

    const kindMeta = String(obligation.metadata?.claimKind ?? '').toLowerCase();
    if (kindMeta === 'vendor_quote' && ruleItem) {
      const excessKobo = computeVarianceKobo(obligation.expectedKobo, ruleItem.agreedPriceKobo);
      if (excessKobo > 0) {
        return {
          category: 'VENDOR_OVERBILLING',
          recoverableKobo: excessKobo,
          explanation: `Facility vendor quote (${formatNaira(obligation.expectedKobo)}) exceeds cross-estate Lagos/Abuja benchmark (${formatNaira(ruleItem.agreedPriceKobo)}) by ${formatNaira(excessKobo)}.`,
          recommendedAction: `Reject inflated quote automatically, notify Estate EXCO, and counter-offer benchmark cap of ${formatNaira(ruleItem.agreedPriceKobo)}.`,
        };
      }
    }

    const paidKobo = settlement ? settlement.paidKobo : 0;
    const variance = computeVarianceKobo(obligation.expectedKobo, paidKobo);

    if (variance <= 0) {
      return {
        category: 'EXACT_MATCH',
        recoverableKobo: 0,
        explanation: 'Resident service charge and diesel levy verified in full.',
        recommendedAction: 'Auto-issue digital receipt on WhatsApp and keep utility vending active.',
      };
    }

    return {
      category: 'OVERDUE_CREDIT_ARREARS',
      recoverableKobo: variance,
      explanation: `Unit ${obligation.externalRef} (${obligation.subjectName}) has unpaid service charge / Band-A diesel levy balance of ${formatNaira(variance)}.`,
      recommendedAction:
        'Send transparent itemized breakdown + dedicated virtual account link on WhatsApp; schedule power-vending notice if unpaid past grace period.',
    };
  },

  buildEscalationHeader(tenant, counterparty) {
    return `TRANSPARENT ESTATE SERVICE-CHARGE & FACILITY RECONCILIATION NOTICE\nEstate / Facility: ${tenant.name} | Account: ${counterparty.name}`;
  },
};
