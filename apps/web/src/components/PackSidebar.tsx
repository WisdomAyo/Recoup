'use client';

import {
  Building2,
  CreditCard,
  HeartPulse,
  Layers,
  RotateCcw,
  Ship,
  ShoppingBag,
} from 'lucide-react';
import type { IndustryPackId, PortfolioOverview } from '@/lib/api-client';
import { formatNairaFromKobo } from '@/lib/format';

interface PackSidebarProps {
  portfolio: PortfolioOverview;
  activePackId: IndustryPackId;
  onSelectPack: (packId: IndustryPackId) => void;
  onResetDemo: () => void;
  resetting: boolean;
}

const PACK_ICONS: Record<IndustryPackId, React.ReactNode> = {
  healthcare_hmo: <HeartPulse className="h-4 w-4" />,
  wholesale_trade: <ShoppingBag className="h-4 w-4" />,
  logistics_ports: <Ship className="h-4 w-4" />,
  estates_facilities: <Building2 className="h-4 w-4" />,
  credit_mfb: <CreditCard className="h-4 w-4" />,
};

export function PackSidebar({
  portfolio,
  activePackId,
  onSelectPack,
  onResetDemo,
  resetting,
}: PackSidebarProps) {
  return (
    <aside className="flex w-full flex-col border-b border-slate-800/80 bg-[#0b1120] lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r">
      {/* Brand Header */}
      <div className="border-b border-slate-800/80 px-5 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-semibold tracking-tight text-white">RecoupOS</div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-emerald-400">
              Nigeria GaaS OS
            </div>
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-400">
          One shared revenue-recovery engine powering 5 pluggable Nigerian industry packs.
        </p>
      </div>

      {/* Cross-Industry Portfolio Totals */}
      <div className="border-b border-slate-800/80 bg-slate-900/40 px-5 py-4">
        <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
          5-Pack Trapped Leakage
        </div>
        <div className="tabular-nums mt-1 text-2xl font-bold text-white">
          {formatNairaFromKobo(portfolio.totalRecoverableLeakageKobo)}
        </div>
        <div className="mt-2 flex items-center justify-between text-xs">
          <span className="text-slate-400">Projected GaaS Cut</span>
          <span className="tabular-nums font-semibold text-emerald-400">
            {formatNairaFromKobo(portfolio.totalProjectedCommissionKobo)}
          </span>
        </div>
        <div className="mt-1 flex items-center justify-between text-xs">
          <span className="text-slate-400">Verified Recovered</span>
          <span className="tabular-nums font-medium text-sky-300">
            {formatNairaFromKobo(portfolio.totalRecoveredKobo)}
          </span>
        </div>
      </div>

      {/* Industry Pack Switcher */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <div className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Pluggable Industry Packs (5)
        </div>
        <nav className="space-y-1.5">
          {portfolio.packs.map((pack) => {
            const isActive = pack.packId === activePackId;
            return (
              <button
                key={pack.packId}
                type="button"
                onClick={() => onSelectPack(pack.packId)}
                className={`group w-full rounded-xl border px-3 py-3 text-left transition ${
                  isActive
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-white shadow-sm'
                    : 'border-transparent bg-transparent text-slate-300 hover:border-slate-800 hover:bg-slate-900/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: `${pack.accentColor}22`,
                        color: pack.accentColor,
                      }}
                    >
                      {PACK_ICONS[pack.packId]}
                    </span>
                    <div>
                      <div className="text-xs font-semibold">{pack.shortName}</div>
                      <div className="text-[11px] text-slate-400">{pack.subdomain}</div>
                    </div>
                  </div>
                  {pack.hitlQueueCount > 0 && (
                    <span className="rounded-full bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-300">
                      {pack.hitlQueueCount}
                    </span>
                  )}
                </div>

                <div className="mt-2.5 flex items-center justify-between border-t border-slate-800/70 pt-2 text-[11px]">
                  <span className="text-slate-400">Leak: {pack.leakageRatePct}%</span>
                  <span className="tabular-nums font-semibold text-amber-300">
                    {formatNairaFromKobo(pack.recoverableLeakageKobo, true)}
                  </span>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Utility */}
      <div className="border-t border-slate-800/80 p-4">
        <button
          type="button"
          onClick={onResetDemo}
          disabled={resetting}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:text-white disabled:opacity-50"
        >
          <RotateCcw className={`h-3.5 w-3.5 ${resetting ? 'animate-spin' : ''}`} />
          {resetting ? 'Resetting Workspaces...' : 'Reset Demo Data'}
        </button>
      </div>
    </aside>
  );
}
