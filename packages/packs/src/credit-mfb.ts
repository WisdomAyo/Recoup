import {
  computeVarianceKobo,
  enforceFccpcEthicalGuardrail,
  formatNaira,
  type IndustryPackDefinition,
} from '@recoupos/core';

/**
 * Industry Pack 5: Nigerian Microfinance Banks (MFBs), Asset-Finance (Solar/Bikes/POS) & Cooperatives
 * Focus: FCCPC-Compliant Multilingual Arrears Restructuring & Ethical NPL Recovery
 */
export const creditMfbPack: IndustryPackDefinition = {
  id: 'credit_mfb',
  name: 'MFBs, Asset-Finance & Schools — Ethical Multilingual Recovery',
  shortName: 'MFBs & Credit',
  subdomain: 'credit.recoupos.ng',
  tagline: 'Recover 10–30% overdue loans & tuition arrears via empathetic English/Pidgin/Yoruba/Igbo/Hausa agents — 100% FCCPC & CBN compliant.',
  targetBuyers: 'Microfinance Banks, PayGo Solar/Bike/POS Asset Financiers, Cooperatives & Private Schools',
  primaryChannels: ['Multilingual WhatsApp Negotiator', 'AI Voice Agent (08:00–20:00 WAT)', 'Paystack / NIBSS Virtual Accounts'],
  regulatorOrStandard: 'FCCPC Digital Lending Regulations & CBN Consumer Protection Framework',
  defaultRecoveryFeeBps: 1400, // 14% of recovered NPLs
  slaHours: 24,
  accentColor: '#ec4899',
  counterpartyLabel: 'Borrower / Guarantor / Parent',
  obligationLabel: 'Overdue Loan / Asset Installment',
  evidenceLabel: 'Signed Loan Mandate & Repayment Feed',

  classifyVariance(ctx) {
    const { obligation, settlement, isThirdPartyPayer, referenceDateIso } = ctx;

    if (settlement && !settlement.bankVerified) {
      return {
        category: 'SUSPECTED_FAKE_ALERT',
        recoverableKobo: obligation.expectedKobo,
        explanation: `Submitted repayment proof (${formatNaira(settlement.paidKobo)}) not found in verified bank settlement feed.`,
        recommendedAction:
          'Send polite verification check via WhatsApp and provide dedicated virtual account number for instant credit confirmation.',
      };
    }

    const paidKobo = settlement ? settlement.paidKobo : 0;
    const variance = computeVarianceKobo(obligation.expectedKobo, paidKobo);

    if (variance <= 0) {
      return {
        category: 'EXACT_MATCH',
        recoverableKobo: 0,
        explanation: 'Installment repaid in full and verified on settlement feed.',
        recommendedAction: 'Update borrower credit score positively and send WhatsApp thank-you receipt.',
      };
    }

    const dpd = Math.max(
      0,
      Math.round((Date.parse(referenceDateIso) - Date.parse(obligation.dueDate)) / 86_400_000),
    );

    if (settlement && isThirdPartyPayer) {
      return {
        category: 'THIRD_PARTY_PARTIAL_TRANSFER',
        recoverableKobo: variance,
        explanation: `Partial repayment of ${formatNaira(paidKobo)} received via 3rd-party account ("${settlement.payerName}"), leaving ${formatNaira(variance)} (${dpd} days past due).`,
        recommendedAction:
          'Acknowledge partial payment respectfully on WhatsApp and offer 2-week split restructuring plan (within 08:00–20:00 WAT).',
      };
    }

    return {
      category: 'OVERDUE_CREDIT_ARREARS',
      recoverableKobo: variance,
      explanation: `Facility ${obligation.externalRef} is ${dpd} days past due (DPD) with ${formatNaira(variance)} overdue.`,
      recommendedAction:
        dpd >= 45
          ? `Offer structured 3-installment settlement waiver via FCCPC-compliant WhatsApp/Voice agent before CBN GSI / credit bureau reporting.`
          : `Send empathetic multilingual WhatsApp check-in (08:00–20:00 WAT) with flexible partial-pay virtual account link.`,
    };
  },

  checkOutboundMessage(message, sendTimeIso) {
    return enforceFccpcEthicalGuardrail(message, sendTimeIso);
  },

  buildEscalationHeader(tenant, counterparty) {
    return `FCCPC-COMPLIANT ACCOUNT RESTRUCTURING & SETTLEMENT NOTICE\nInstitution: ${tenant.name} | Account Holder: ${counterparty.name}`;
  },
};
