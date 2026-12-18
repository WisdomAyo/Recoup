import { computeVarianceKobo, formatNaira, type IndustryPackDefinition } from '@recoupos/core';

/**
 * Industry Pack 3: Nigerian Haulage Fleets, Importers & Port Clearing Agents
 * Focus: Unclaimed Shipping-Line Container Deposits, Truck Detention/Demurrage & Diesel Audit
 */
export const logisticsPortsPack: IndustryPackDefinition = {
  id: 'logistics_ports',
  name: 'Logistics & Ports — Container Deposits, Demurrage & Diesel Audit',
  shortName: 'Logistics & Ports',
  subdomain: 'logistics.recoupos.ng',
  tagline: 'Recover millions trapped in shipping-line container deposits, unbilled truck detention, lost waybills, and padded diesel receipts.',
  targetBuyers: 'Haulage Fleets, Importers (Apapa/Tin Can/Onne), Clearing Agents & Cold-Chain Logistics',
  primaryChannels: ['Driver WhatsApp Desk', 'Shipping Line Refund Emails (Maersk/MSC/CMA)', 'Waybill / EIR / TDO Vault'],
  regulatorOrStandard: 'Nigerian Shippers Council Guidelines & Charter/Haulage SLA Terms',
  defaultRecoveryFeeBps: 1800, // 18% of recovered container deposits / detention / overbilling
  slaHours: 48,
  accentColor: '#3b82f6',
  counterpartyLabel: 'Shipping Line / Corporate Shipper / Fuel Vendor',
  obligationLabel: 'Container Deposit / Waybill / Fuel Audit',
  evidenceLabel: 'EIR, TDO, Gate-In Stamp & Fuel Receipt',

  classifyVariance(ctx) {
    const { obligation, settlement, ruleItem, evidence } = ctx;
    const paidKobo = settlement && settlement.bankVerified ? settlement.paidKobo : 0;
    const variance = computeVarianceKobo(obligation.expectedKobo, paidKobo);
    const kindMeta = String(obligation.metadata?.claimKind ?? '').toLowerCase();

    if (kindMeta === 'diesel_audit' && ruleItem) {
      const billedKobo = Number(obligation.metadata?.vendorBilledKobo ?? obligation.expectedKobo);
      const excessKobo = computeVarianceKobo(billedKobo, ruleItem.agreedPriceKobo);
      if (excessKobo > 0) {
        return {
          category: 'VENDOR_OVERBILLING',
          recoverableKobo: excessKobo,
          explanation: `Diesel/route billing of ${formatNaira(billedKobo)} exceeds approved depot/route benchmark (${formatNaira(ruleItem.agreedPriceKobo)}) by ${formatNaira(excessKobo)} for ${obligation.lineDescription}.`,
          recommendedAction: `Flag vendor/driver invoice immediately, withhold excess ${formatNaira(excessKobo)}, and demand pump meter + odometer photo audit.`,
        };
      }
    }

    if (variance <= 0) {
      return {
        category: 'EXACT_MATCH',
        recoverableKobo: 0,
        explanation: 'Full refund / waybill settlement verified in corporate bank account.',
        recommendedAction: 'Close shipment financial file.',
      };
    }

    const hasEirTdo = evidence.some((e) => e.kind === 'CONTAINER_EIR_TDO');
    if (kindMeta === 'container_deposit') {
      return {
        category: 'UNBILLED_DETENTION_OR_DEPOSIT',
        recoverableKobo: variance,
        explanation: `Refundable container deposit (${formatNaira(variance)}) for ${obligation.externalRef} remains unrefunded${hasEirTdo ? ' despite verified empty-return EIR & TDO proof in vault' : ' — empty-return EIR proof required to unlock refund'}.`,
        recommendedAction: hasEirTdo
          ? `Submit complete Shipping Line Deposit Refund Bundle (BL + TDO + stamped EIR + Bank Indemnity) and track 7-day refund SLA.`
          : 'Ping clearing clerk on WhatsApp for stamped empty-return EIR photo, then fire refund dossier.',
      };
    }

    if (kindMeta === 'detention') {
      return {
        category: 'UNBILLED_DETENTION_OR_DEPOSIT',
        recoverableKobo: variance,
        explanation: `Verified truck detention / demurrage claim of ${formatNaira(variance)} on ${obligation.externalRef} unpaid by shipper.`,
        recommendedAction:
          'Attach timestamped gate-in/gate-out stamps and GPS logs to issue formal corporate detention debit note.',
      };
    }

    return {
      category: 'SILENT_OMISSION',
      recoverableKobo: variance,
      explanation: `Haulage waybill ${obligation.externalRef} (${formatNaira(variance)}) unpaid or short-paid after delivery.`,
      recommendedAction:
        'Attach signed POD waybill from WhatsApp vault and trigger automated corporate AP follow-up.',
    };
  },

  buildEscalationHeader(tenant, counterparty) {
    return `FORMAL CONTAINER DEPOSIT REFUND / DETENTION & HAULAGE SETTLEMENT DEMAND\nClaimant: ${tenant.name} | Counterparty: ${counterparty.name}`;
  },
};
