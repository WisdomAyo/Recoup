'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bot,
  Building2,
  CreditCard,
  ExternalLink,
  FileBarChart2,
  HeartPulse,
  LayoutDashboard,
  Layers,
  LogOut,
  RotateCcw,
  Settings,
  Ship,
  ShoppingBag,
  UploadCloud,
  UserCheck,
} from 'lucide-react';
import { useAuth } from './AuthProvider';
import { apiClient, type IndustryPackId, type PortfolioOverview } from '@/lib/api-client';
import { formatNairaFromKobo } from '@/lib/format';
import { AnimatedNaira } from './MotionPrimitives';

const PACK_NAV: Array<{
  id: IndustryPackId;
  shortName: string;
  accentColor: string;
  icon: React.ReactNode;
}> = [
  {
    id: 'healthcare_hmo',
    shortName: 'Healthcare',
    accentColor: '#38bdf8',
    icon: <HeartPulse className="h-3.5 w-3.5" />,
  },
  {
    id: 'wholesale_trade',
    shortName: 'Wholesale',
    accentColor: '#f59e0b',
    icon: <ShoppingBag className="h-3.5 w-3.5" />,
  },
  {
    id: 'logistics_ports',
    shortName: 'Logistics',
    accentColor: '#60a5fa',
    icon: <Ship className="h-3.5 w-3.5" />,
  },
  {
    id: 'estates_facilities',
    shortName: 'Estates',
    accentColor: '#a78bfa',
    icon: <Building2 className="h-3.5 w-3.5" />,
  },
  {
    id: 'credit_mfb',
    shortName: 'MFBs & Credit',
    accentColor: '#f472b6',
    icon: <CreditCard className="h-3.5 w-3.5" />,
  },
];

const CORE_NAV = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/audit-upload', label: 'Audit Studio', icon: UploadCloud },
  { href: '/admin/agents', label: 'Agents Lab', icon: Bot },
  { href: '/admin/reports', label: 'Reports', icon: FileBarChart2 },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [portfolio, setPortfolio] = useState<PortfolioOverview | null>(null);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    let active = true;
    apiClient
      .getPortfolio()
      .then((res) => {
        if (active) setPortfolio(res);
      })
      .catch(() => {});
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
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="flex w-full flex-col border-b border-slate-200/70 bg-white/80 backdrop-blur-xl lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        {/* Brand */}
        <Link href="/admin" className="flex items-center gap-2.5 px-5 py-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-400 text-white shadow-sm shadow-sky-200">
            <Layers className="h-4 w-4" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-bold tracking-tight text-slate-800">RecoupOS</span>
            <span className="rounded-md bg-sky-50 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-sky-600">
              Operator
            </span>
          </div>
        </Link>

        {/* Live Leakage Mini Card */}
        {portfolio && (
          <div className="mx-3 mb-2 rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50/90 to-white p-3.5 shadow-[0_2px_10px_-4px_rgba(14,165,233,0.12)]">
            <div className="flex items-center justify-between text-[10px] font-medium text-slate-500">
              <span>Trapped Cash</span>
              <span className="flex items-center gap-1 text-sky-600">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
                Live
              </span>
            </div>
            <div className="mt-1 text-lg font-bold tracking-tight text-slate-900">
              <AnimatedNaira kobo={portfolio.totalRecoverableLeakageKobo} />
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
              <span>Your GaaS Fee</span>
              <span className="tabular-nums font-semibold text-sky-600">
                {formatNairaFromKobo(portfolio.totalProjectedCommissionKobo, true)}
              </span>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-3">
          <nav className="space-y-0.5">
            {CORE_NAV.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition ${
                    isActive ? 'text-sky-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="admin-nav-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-xl bg-sky-50 ring-1 ring-sky-200/70"
                    />
                  )}
                  <Icon
                    className={`h-4 w-4 shrink-0 ${isActive ? 'text-sky-500' : 'text-slate-400'}`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-6 px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            Client Workspaces
          </div>
          <nav className="space-y-0.5">
            {PACK_NAV.map((pack) => {
              const href = `/admin/packs/${pack.id}`;
              const isActive = pathname === href;
              const liveCard = portfolio?.packs.find((p) => p.packId === pack.id);
              return (
                <Link
                  key={pack.id}
                  href={href}
                  className={`relative flex items-center justify-between rounded-xl px-3 py-2 text-xs transition ${
                    isActive
                      ? 'font-semibold text-sky-800'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="admin-nav-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-xl bg-sky-50 ring-1 ring-sky-200/70"
                    />
                  )}
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-6 w-6 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${pack.accentColor}1a`, color: pack.accentColor }}
                    >
                      {pack.icon}
                    </span>
                    <span>{pack.shortName}</span>
                  </div>
                  {liveCard && (
                    <span className="tabular-nums text-[11px] font-semibold text-slate-400">
                      {formatNairaFromKobo(liveCard.recoverableLeakageKobo, true)}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Zone Switchers + Account + Reset */}
        <div className="space-y-1 border-t border-slate-100 p-3">
          {user && (
            <div className="mb-1.5 rounded-xl bg-slate-50/90 px-3 py-2">
              <div className="truncate text-[11px] font-semibold text-slate-800">
                {user.fullName}
              </div>
              <div className="truncate font-mono text-[10px] text-slate-400">{user.email}</div>
            </div>
          )}
          <Link
            href="/client"
            className="flex items-center justify-between rounded-xl px-3 py-1.5 text-[11px] font-medium text-slate-500 transition hover:bg-sky-50 hover:text-sky-700"
          >
            <span className="inline-flex items-center gap-1.5">
              <UserCheck className="h-3.5 w-3.5" />
              Client Portal View
            </span>
            <ExternalLink className="h-3 w-3 opacity-60" />
          </Link>
          <Link
            href="/"
            className="flex items-center justify-between rounded-xl px-3 py-1.5 text-[11px] font-medium text-slate-500 transition hover:bg-sky-50 hover:text-sky-700"
          >
            <span>Public Website</span>
            <ExternalLink className="h-3 w-3 opacity-60" />
          </Link>
          <div className="grid grid-cols-2 gap-1 pt-1">
            <button
              type="button"
              onClick={handleResetDemo}
              disabled={resetting}
              className="flex items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-medium text-slate-400 transition hover:bg-slate-50 hover:text-slate-700 disabled:opacity-50"
            >
              <RotateCcw className={`h-3 w-3 ${resetting ? 'animate-spin' : ''}`} />
              Reset
            </button>
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.replace('/login');
              }}
              className="flex items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-medium text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
            >
              <LogOut className="h-3 w-3" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto px-5 py-6 lg:px-10 lg:py-8">{children}</main>
    </div>
  );
}
