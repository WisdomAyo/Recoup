import { computeVarianceKobo, formatNaira, type IndustryPackDefinition } from '@recoupos/core';

/**
 * Industry Pack 1: Nigerian Private Hospitals, Diagnostic Labs & Pharmacies
 * Focus: HMO Claims Recovery, Real-Time WhatsApp PA-Code Tracking & NHIA Escalations
 */
export const healthcareHmoPack: IndustryPackDefinition = {
  id: 'healthcare_hmo',
  name: 'Healthcare — HMO Claims & PA-Code Recovery',
  shortName: 'Healthcare (HMO)',
  subdomain: 'health.recoupos.ng',
  tagline: 'Stop losing 20–40% of HMO bills to missing PA codes, silent tariff cuts, and unappealed denials.',
  targetBuyers: 'Private Hospitals (20–100 beds), Diagnostic Labs, Eye & Dental Clinics',
  primaryChannels: ['WhatsApp Ward Desk', 'HMO Claims Email', 'Excel / Remittance PDFs', 'NHIA Dossier'],
  regulatorOrStandard: 'NHIA Act 2022 (1-Hour PA Authorization Standard) & NDPA 2023',
  defaultRecoveryFeeBps: 1500, // 15% on dead HMO recoveries
  slaHours: 1, // 60-min NHIA PA SLA
  accentColor: '#10b981',
  counterpartyLabel: 'HMO',
  obligationLabel: 'Patient Claim Line',
  evidenceLabel: 'PA Code & Clinical Proof',

  classifyVariance(ctx) {
    const { obligation, settlement, ruleItem, evidence } = ctx;
    const paidKobo = settlement && settlement.bankVerified ? settlement.paidKobo : 0;
    const variance = computeVarianceKobo(obligation.expectedKobo, paidKobo);
    const reason = (settlement?.remittanceReason ?? '').toLowerCase();
    const paEvidence = evidence.find((e) => e.kind === 'PA_CODE');
    const hasPaProof = Boolean(obligation.authCode || paEvidence?.referenceCode);

    if (variance <= 0) {
      return {
        category: 'EXACT_MATCH',
        recoverableKobo: 0,
        explanation: 'Verified HMO remittance matches negotiated tariff amount in full.',
        recommendedAction: 'Archive reconciled claim line.',
      };
    }

    if (!settlement) {
      return {
        category: 'SILENT_OMISSION',
        recoverableKobo: variance,
        explanation: `Claim line billed (${formatNaira(obligation.expectedKobo)}) was omitted completely from the HMO remittance batch${hasPaProof ? ` despite valid PA code ${obligation.authCode ?? paEvidence?.referenceCode}` : ''}.`,
        recommendedAction:
          'Include in immediate Omitted-Claims Appeal Schedule and trigger 14-day NHIA SLA clock.',
      };
    }

    if (/missing pa|no pa|unauthori[sz]ed/i.test(reason) && hasPaProof) {
      const code = obligation.authCode ?? paEvidence?.referenceCode ?? 'VERIFIED-PA';
      return {
        category: 'FALSE_MISSING_AUTH',
        recoverableKobo: variance,
        explanation: `HMO rejected for "${settlement.remittanceReason}", BUT RecoupOS vault holds timestamped PA code ${code}${paEvidence?.capturedAt ? ` captured on ${paEvidence.capturedAt.slice(0, 10)}` : ''}.`,
        recommendedAction: `Auto-dispatch False-Denial Rebuttal attaching PA proof ${code} and demand full payment of ${formatNaira(variance)}.`,
      };
    }

    if (/exclusion|co-?pay|benefit limit|plan tier/i.test(reason)) {
      return {
        category: 'VALID_EXCLUSION_OR_COPAY',
        recoverableKobo: 0,
        explanation: `Deduction of ${formatNaira(variance)} corresponds to plan benefit limit / co-pay ("${settlement.remittanceReason}").`,
        recommendedAction: 'Write off from HMO receivable and bill enrollee co-pay if policy allows.',
      };
    }

    if (/diagnosis|icd|clinical|vague|fever/i.test(reason)) {
      return {
        category: 'CLINICAL_OR_DOC_QUERY',
        recoverableKobo: variance,
        explanation: `HMO queried diagnostic justification ("${settlement.remittanceReason}") on ${obligation.lineDescription}. Recoverable once attending doctor confirms ICD-10 justification.`,
        recommendedAction:
          'Trigger 1-tap WhatsApp prompt to attending doctor for ICD-10 code & clinical note, then resubmit within appeal window.',
      };
    }

    if (ruleItem && paidKobo < ruleItem.agreedPriceKobo) {
      const agreedShortfall = computeVarianceKobo(
        Math.min(obligation.expectedKobo, ruleItem.agreedPriceKobo),
        paidKobo,
      );
      return {
        category: 'UNJUSTIFIED_TARIFF_CUT',
        recoverableKobo: Math.max(0, agreedShortfall),
        explanation: `HMO short-paid ${formatNaira(paidKobo)} against contractually agreed tariff ${formatNaira(ruleItem.agreedPriceKobo)} for ${ruleItem.label} (code ${ruleItem.code}).`,
        recommendedAction: `Attach signed HMO tariff matrix row (${ruleItem.code}) and demand immediate tariff adjustment of ${formatNaira(Math.max(0, agreedShortfall))}.`,
      };
    }

    return {
      category: 'UNJUSTIFIED_TARIFF_CUT',
      recoverableKobo: variance,
      explanation: `Unexplained HMO short-payment of ${formatNaira(variance)} ("${settlement.remittanceReason || 'No reason stated on remittance'}").`,
      recommendedAction: 'Add to formal HMO Reconciliation Appeal and request line-item justification.',
    };
  },

  buildEscalationHeader(tenant, counterparty) {
    return `FORMAL HMO CLAIMS RECONCILIATION & NHIA APPEAL NOTICE\nProvider: ${tenant.name} (NHIA Code: ${tenant.regulatoryRegistrationId ?? 'PENDING'}) | HMO: ${counterparty.name}`;
  },
};
