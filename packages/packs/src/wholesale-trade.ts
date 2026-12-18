import { computeVarianceKobo, formatNaira, type IndustryPackDefinition } from '@recoupos/core';

/**
 * Industry Pack 2: Nigerian Wholesale, FMCG & Building-Material Distributors
 * Focus: B2B Trade-Credit Recovery, Fake Transfer Alert Detection & 3rd-Party Transfer Matching
 */
export const wholesaleTradePack: IndustryPackDefinition = {
  id: 'wholesale_trade',
  name: 'Wholesale & FMCG — Trade Credit & Fake-Alert Shield',
  shortName: 'Wholesale & FMCG',
  subdomain: 'trade.recoupos.ng',
  tagline: 'Block fake WhatsApp transfer alerts, reconcile cousin/OPay partial transfers, and recover overdue retailer credit automatically.',
  targetBuyers: 'Cement, Beverages, Pharma, Agro-Input, Textile & Auto-Parts Distributors',
  primaryChannels: ['WhatsApp (English / Pidgin / Yoruba / Igbo / Hausa)', 'Mono / Paystack Virtual Accounts', 'AI Voice Reminders'],
  regulatorOrStandard: 'Commercial Sale of Goods Terms & NDPA 2023',
  defaultRecoveryFeeBps: 1000, // 10% of overdue >30d trade credit recovered
  slaHours: 72,
  accentColor: '#f59e0b',
  counterpartyLabel: 'Retailer / Sub-Distributor',
  obligationLabel: 'Credit Supply Invoice',
  evidenceLabel: 'Signed Waybill & Bank Credit',

  classifyVariance(ctx) {
    const { obligation, settlement, isThirdPartyPayer, referenceDateIso } = ctx;

    // Unverified screenshot-only settlement is flagged immediately as suspected fake alert
    if (settlement && !settlement.bankVerified) {
      return {
        category: 'SUSPECTED_FAKE_ALERT',
        recoverableKobo: obligation.expectedKobo,
        explanation: `WhatsApp transfer alert from "${settlement.payerName}" (${formatNaira(settlement.paidKobo)}, ref ${settlement.bankSessionId}) does NOT exist on verified bank settlement feed.`,
        recommendedAction:
          'FREEZE FURTHER GOODS DISPATCH IMMEDIATELY. Send automated verification hold message and demand genuine bank credit confirmation.',
      };
    }

    const paidKobo = settlement ? settlement.paidKobo : 0;
    const variance = computeVarianceKobo(obligation.expectedKobo, paidKobo);

    if (variance <= 0) {
      return {
        category: 'EXACT_MATCH',
        recoverableKobo: 0,
        explanation: isThirdPartyPayer
          ? `Full payment verified on bank feed via 3rd-party account ("${settlement?.payerName}") and auto-reconciled to ${obligation.externalRef}.`
          : 'Full invoice settlement verified on bank feed.',
        recommendedAction: 'Clear retailer credit limit for next order.',
      };
    }

    if (settlement && isThirdPartyPayer) {
      return {
        category: 'THIRD_PARTY_PARTIAL_TRANSFER',
        recoverableKobo: variance,
        explanation: `Verified partial transfer of ${formatNaira(paidKobo)} received from 3rd-party account "${settlement.payerName}" ("${settlement.narration}"), leaving ${formatNaira(variance)} unpaid.`,
        recommendedAction: `Confirm receipt of ${formatNaira(paidKobo)} on WhatsApp and send dedicated virtual account link for remaining ${formatNaira(variance)}.`,
      };
    }

    const overdueDays = Math.max(
      0,
      Math.round((Date.parse(referenceDateIso) - Date.parse(obligation.dueDate)) / 86_400_000),
    );

    return {
      category: 'OVERDUE_CREDIT_ARREARS',
      recoverableKobo: variance,
      explanation: `Trade credit invoice ${obligation.externalRef} is ${overdueDays} day(s) past due date (${obligation.dueDate}) with ${formatNaira(variance)} outstanding.`,
      recommendedAction:
        overdueDays >= 14
          ? `Trigger warehouse credit-limit hold + dispatch multilingual WhatsApp/Voice recovery sequence with 1-tap Paystack virtual account for ${formatNaira(variance)}.`
          : `Send friendly WhatsApp payment reminder with dedicated virtual account for ${formatNaira(variance)}.`,
    };
  },

  buildEscalationHeader(tenant, counterparty) {
    return `TRADE CREDIT ACCOUNT RECONCILIATION & CREDIT-HOLD NOTICE\nSupplier: ${tenant.name} | Trade Partner: ${counterparty.name}`;
  },
};
