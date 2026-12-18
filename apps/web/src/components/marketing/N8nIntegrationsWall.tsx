'use client';

import {
  Building2,
  Cpu,
  Database,
  FileSpreadsheet,
  FileText,
  Landmark,
  Lock,
  Mail,
  MessageSquare,
  Scale,
  ShieldCheck,
  Ship,
  Smartphone,
  Wallet,
} from 'lucide-react';

const ROW_ONE = [
  { name: 'WhatsApp Cloud', sub: 'Voice & Text', icon: MessageSquare, color: '#38bdf8' },
  { name: 'Mono Bank Feed', sub: 'Read-Only NIP', icon: Landmark, color: '#0ea5e9' },
  { name: 'Paystack Virtual', sub: 'Auto Split', icon: Wallet, color: '#60a5fa' },
  { name: 'Excel (.xlsx)', sub: 'SheetJS Parse', icon: FileSpreadsheet, color: '#38bdf8' },
  { name: 'Gemini 4 ZDR', sub: 'store: false', icon: Cpu, color: '#0284c7' },
  { name: 'NHIA 60m SLA', sub: 'PA Guard', icon: ShieldCheck, color: '#38bdf8' },
  { name: 'Moniepoint / OPay', sub: 'Alert Verify', icon: Smartphone, color: '#60a5fa' },
];

const ROW_TWO = [
  { name: 'Remittance PDFs', sub: 'Multimodal OCR', icon: FileText, color: '#60a5fa' },
  { name: 'PostgreSQL 16', sub: 'Kobo Ledger', icon: Database, color: '#38bdf8' },
  { name: 'FCCPC Guardrail', sub: '08–20 WAT', icon: Scale, color: '#0ea5e9' },
  { name: 'Postmark / SES', sub: 'Auto Appeals', icon: Mail, color: '#38bdf8' },
  { name: 'NIBSS e-Mandate', sub: 'Fee Protection', icon: Lock, color: '#0284c7' },
  { name: 'Shipping Desks', sub: 'EIR / TDO', icon: Ship, color: '#60a5fa' },
  { name: 'Estate Vending', sub: 'Band-A Split', icon: Building2, color: '#38bdf8' },
];

/**
 * n8n.io-Style Dual Opposing Connector Wall (Pauses smoothly on hover)
 */
export function N8nIntegrationsWall() {
  return (
    <div className="space-y-3 overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      {/* Row 1 -> Left */}
      <div className="flex w-max animate-[marquee_34s_linear_infinite] gap-3 hover:[animation-play-state:paused]">
        {[...ROW_ONE, ...ROW_ONE].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={`r1-${item.name}-${idx}`}
              className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 shadow-sm transition hover:border-sky-300"
            >
              <span
                className="flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ backgroundColor: `${item.color}18`, color: item.color }}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <div className="text-xs font-bold text-slate-800">{item.name}</div>
                <div className="text-[10px] text-slate-400">{item.sub}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2 -> Right */}
      <div className="flex w-max animate-[marquee-reverse_36s_linear_infinite] gap-3 hover:[animation-play-state:paused]">
        {[...ROW_TWO, ...ROW_TWO].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={`r2-${item.name}-${idx}`}
              className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 shadow-sm transition hover:border-sky-300"
            >
              <span
                className="flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ backgroundColor: `${item.color}18`, color: item.color }}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <div className="text-xs font-bold text-slate-800">{item.name}</div>
                <div className="text-[10px] text-slate-400">{item.sub}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
