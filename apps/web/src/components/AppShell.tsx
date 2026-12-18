'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Bot,
  Building2,
  CreditCard,
  FileBarChart2,
  HeartPulse,
  LayoutDashboard,
  Layers,
  Presentation,
  RotateCcw,
  Settings,
  Ship,
  ShoppingBag,
  UploadCloud,
} from 'lucide-react';
import { apiClient, type IndustryPackId, type PortfolioOverview } from '@/lib/api-client';
import { formatNairaFromKobo } from '@/lib/format';

const PACK_NAV: Array<{
  id: IndustryPackId;
  shortName: string;
  subdomain: string;
  accentColor: string;
  icon: React.ReactNode;
}> = [
  {
    id: 'healthcare_hmo',
    shortName: 'Healthcare (HMO)',
    subdomain: 'health.recoupos.ng',
    accentColor: '#2563eb',
    icon: <HeartPulse className="h-4 w-4" />,
  },
  {
    id: 'wholesale_trade',
    shortName: 'Wholesale & FMCG',
    subdomain: 'trade.recoupos.ng',
    accentColor: '#d97706',
    icon: <ShoppingBag className="h-4 w-4" />,
  },
  {
    id: 'logistics_ports',
    shortName: 'Logistics & Ports',
    subdomain: 'logistics.recoupos.ng',
    accentColor: '#0284c7',
    icon: <Ship className="h-4 w-4" />,
  },
  {
    id: 'estates_facilities',
    shortName: 'Estates & Plazas',
    subdomain: 'estates.recoupos.ng',
    accentColor: '#7c3aed',
    icon: <Building2 className="h-4 w-4" />,
  },
  {
    id: 'credit_mfb',
    shortName: 'MFBs & Credit',
    subdomain: 'credit.recoupos.ng',
    accentColor: '#db2777',
    icon: <CreditCard className="h-4 w-4" />,
  },
];

const CORE_NAV = [
  { href: '/', label: 'Portfolio Overview', icon: LayoutDashboard },
  { href: '/audit-upload', label: 'Forensic Audit Studio', icon: UploadCloud },
  { href: '/agents', label: 'Autonomous Agents Lab', icon: Bot },
  { href: '/reports', label: 'Reports & NDPA Audit', icon: FileBarChart2 },
  { href: '/pitch', label: 'Vertical Pitch & ROI', icon: Presentation },
  { href: '/settings', label: 'Settings & Integrations', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [portfolio, setPortfolio] = useState<PortfolioOverview | null>(null);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    let active = true;
    apiClient
      .getPortfolio()
      .then((res) => {
        if (active) setPortfolio(res);
      })
      .catch(() => {
        // handled cleanly by page-level banners
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleResetDemo() {
    setResetting(true);
    try {
      const res = await apiClient.resetDemo();
      setPortfolio(res.portfolio);
      window.location.reload();
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 lg:flex-row">
      <aside className="flex w-full flex-col border-b border-slate-200 bg-white shadow-sm lg:sticky lg:top-0 lg:h-screen lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 border-b border-slate-200 px-5 py-4 transition hover:bg-slate-50"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm shadow-blue-600/25">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-bold tracking-tight text-slate-900">RecoupOS</div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-blue-600">
              Nigeria Multi-Industry GaaS
            </div>
          </div>
        </Link>

        {/* Portfolio Rollup Card */}
        {portfolio && (
          <div className="border-b border-slate-200 bg-blue-50/60 px-5 py-3.5">
            <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              <span>5-Pack Trapped Leakage</span>
              <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[9px] font-bold text-blue-700">
                LIVE
              </span>
            </div>
            <div className="tabular-nums mt-0.5 text-xl font-bold text-slate-900">
              {formatNairaFromKobo(portfolio.totalRecoverableLeakageKobo)}
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px]">
              <span className="text-slate-500">Projected GaaS Cut</span>
              <span className="tabular-nums font-bold text-blue-700">
                {formatNairaFromKobo(portfolio.totalProjectedCommissionKobo)}
              </span>
            </div>
          </div>
        )}

        {/* Navigation Lists */}
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Platform Modules
          </div>
          <nav className="space-y-1">
            {CORE_NAV.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                    isActive
                      ? 'bg-blue-50 font-semibold text-blue-700 ring-1 ring-blue-200'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-5 px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Industry Pack Workspaces (5)
          </div>
          <nav className="space-y-1">
            {PACK_NAV.map((pack) => {
              const href = `/packs/${pack.id}`;
              const isActive = pathname === href;
              const liveCard = portfolio?.packs.find((p) => p.packId === pack.id);
              return (
                <Link
                  key={pack.id}
                  href={href}
                  className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-xs transition ${
                    isActive
                      ? 'border-blue-200 bg-blue-50 text-blue-900 shadow-sm'
                      : 'border-transparent text-slate-700 hover:border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="flex h-6 w-6 items-center justify-center rounded-md"
                      style={{ backgroundColor: `${pack.accentColor}16`, color: pack.accentColor }}
                    >
                      {pack.icon}
                    </span>
                    <div>
                      <div className="font-semibold leading-tight">{pack.shortName}</div>
                      <div className="text-[10px] text-slate-500">{pack.subdomain}</div>
                    </div>
                  </div>
                  {liveCard && (
                    <span className="tabular-nums text-[11px] font-bold text-blue-700">
                      {formatNairaFromKobo(liveCard.recoverableLeakageKobo, true)}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Reset */}
        <div className="border-t border-slate-200 p-3">
          <button
            type="button"
            onClick={handleResetDemo}
            disabled={resetting}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
          >
            <RotateCcw className={`h-3.5 w-3.5 ${resetting ? 'animate-spin' : ''}`} />
            {resetting ? 'Resetting Demo...' : 'Reset Demo Data'}
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto p-5 lg:p-8">{children}</main>
    </div>
  );
}
