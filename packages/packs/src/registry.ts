import type { IndustryPackDefinition, IndustryPackId } from '@recoupos/core';
import { creditMfbPack } from './credit-mfb.js';
import { estatesFacilitiesPack } from './estates-facilities.js';
import { healthcareHmoPack } from './healthcare-hmo.js';
import { logisticsPortsPack } from './logistics-ports.js';
import { wholesaleTradePack } from './wholesale-trade.js';

export class IndustryPackRegistry {
  private readonly packs = new Map<IndustryPackId, IndustryPackDefinition>();

  constructor(initialPacks: readonly IndustryPackDefinition[]) {
    for (const pack of initialPacks) {
      this.register(pack);
    }
  }

  register(pack: IndustryPackDefinition): void {
    this.packs.set(pack.id, pack);
  }

  get(packId: IndustryPackId): IndustryPackDefinition {
    const pack = this.packs.get(packId);
    if (!pack) {
      throw new Error(`Unknown Industry Pack: ${packId}`);
    }
    return pack;
  }

  list(): IndustryPackDefinition[] {
    return Array.from(this.packs.values());
  }
}

export const defaultPackRegistry = new IndustryPackRegistry([
  healthcareHmoPack,
  wholesaleTradePack,
  logisticsPortsPack,
  estatesFacilitiesPack,
  creditMfbPack,
]);
