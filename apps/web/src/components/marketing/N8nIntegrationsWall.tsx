'use client';

import { BrandLogo, type BrandKey } from './BrandLogos';

const ROW_ONE: readonly { name: string; sub: string; brand: BrandKey }[] = [
  { name: 'WhatsApp Cloud', sub: 'Voice & Text', brand: 'whatsapp' },
  { name: 'Google Gemini 4', sub: 'NDPA ZDR AI', brand: 'gemini' },
  { name: 'Paystack', sub: 'Virtual Split', brand: 'paystack' },
  { name: 'Mono', sub: 'Read-Only NIP', brand: 'mono' },
  { name: 'Microsoft Excel', sub: '.xlsx Workbooks', brand: 'excel' },
  { name: 'OPay', sub: 'Alert Verify', brand: 'opay' },
  { name: 'Moniepoint', sub: 'Settlement Sync', brand: 'moniepoint' },
  { name: 'NHIA', sub: '60-Min PA SLA', brand: 'nhia' },
];

const ROW_TWO: readonly { name: string; sub: string; brand: BrandKey }[] = [
  { name: 'Adobe PDF', sub: 'Remittance OCR', brand: 'pdf' },
  { name: 'PostgreSQL', sub: 'Kobo Ledger', brand: 'postgres' },
  { name: 'GTBank', sub: 'Credit Alerts', brand: 'gtbank' },
  { name: 'Maersk', sub: 'EIR / Deposits', brand: 'maersk' },
  { name: 'Postmark', sub: 'Auto Appeals', brand: 'postmark' },
  { name: 'NIBSS', sub: 'e-Mandate Fee', brand: 'nibss' },
  { name: 'FCCPC', sub: '08–20 WAT Safe', brand: 'fccpc' },
  { name: 'Cloudflare R2', sub: 'AES-256 Vault', brand: 'cloudflare' },
];

/**
 * n8n.io-Style Dual Opposing Connector Wall featuring real Brand SVG Logos.
 */
export function N8nIntegrationsWall() {
  return (
    <div className="space-y-3 overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      {/* Row 1 -> Left */}
      <div className="flex w-max animate-[marquee_34s_linear_infinite] gap-3 hover:[animation-play-state:paused]">
        {[...ROW_ONE, ...ROW_ONE].map((item, idx) => (
          <div
            key={`r1-${item.name}-${idx}`}
            className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/95 px-4 py-3 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md"
          >
            <BrandLogo brand={item.brand} className="h-9 w-9 shrink-0" />
            <div>
              <div className="text-xs font-bold text-slate-800">{item.name}</div>
              <div className="text-[10px] text-slate-400">{item.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Row 2 -> Right */}
      <div className="flex w-max animate-[marquee-reverse_36s_linear_infinite] gap-3 hover:[animation-play-state:paused]">
        {[...ROW_TWO, ...ROW_TWO].map((item, idx) => (
          <div
            key={`r2-${item.name}-${idx}`}
            className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/95 px-4 py-3 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md"
          >
            <BrandLogo brand={item.brand} className="h-9 w-9 shrink-0" />
            <div>
              <div className="text-xs font-bold text-slate-800">{item.name}</div>
              <div className="text-[10px] text-slate-400">{item.sub}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
