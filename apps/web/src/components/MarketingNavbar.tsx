'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  Building2,
  ChevronDown,
  CreditCard,
  HeartPulse,
  Layers,
  Ship,
  ShoppingBag,
  UploadCloud,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { useAuth } from './AuthProvider';

const PRODUCT_ITEMS = [
  {
    href: '/client',
    title: 'Client Portal',
    sub: '1-click approvals & cash landed',
    icon: UserCheck,
  },
  {
    href: '/admin',
    title: 'Operator Console',
    sub: 'Manage all 5 industries & leads',
    icon: Wrench,
  },
  {
    href: '/admin/audit-upload',
    title: 'Audit Studio',
    sub: 'Upload real .xlsx, CSV & PDFs',
    icon: UploadCloud,
  },
  {
    href: '/admin/agents',
    title: 'Agents Lab',
    sub: 'WhatsApp AI, Fake-Alert & FCCPC',
    icon: Bot,
  },
];

const INDUSTRY_ITEMS = [
  {
    href: '/industries?focus=healthcare_hmo',
    title: 'Hospitals & Labs',
    sub: 'HMO claims & 60m PA SLA',
    color: '#38bdf8',
    icon: HeartPulse,
  },
  {
    href: '/industries?focus=wholesale_trade',
    title: 'Wholesale & FMCG',
    sub: 'Fake-alert shield & credit',
    color: '#f59e0b',
    icon: ShoppingBag,
  },
  {
    href: '/industries?focus=logistics_ports',
    title: 'Logistics & Ports',
    sub: 'Container deposits & diesel',
    color: '#60a5fa',
    icon: Ship,
  },
  {
    href: '/industries?focus=estates_facilities',
    title: 'Estates & Plazas',
    sub: 'Service charge & vendor cuts',
    color: '#a78bfa',
    icon: Building2,
  },
  {
    href: '/industries?focus=credit_mfb',
    title: 'MFBs & Credit',
    sub: 'FCCPC-safe NPL recovery',
    color: '#f472b6',
    icon: CreditCard,
  },
];

export function MarketingNavbar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [openMenu, setOpenMenu] = useState<'product' | 'industries' | null>(null);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 32, restDelta: 0.001 });

  return (
    <header
      onMouseLeave={() => setOpenMenu(null)}
      className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5">
          <motion.div
            whileHover={{ rotate: 8, scale: 1.05 }}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-400 text-white shadow-sm shadow-sky-200"
          >
            <Layers className="h-4 w-4" />
          </motion.div>
          <span className="text-base font-bold tracking-tight text-slate-900">RecoupOS</span>
          <span className="hidden rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-600 ring-1 ring-sky-200/70 sm:inline-block">
            NG
          </span>
        </Link>

        {/* Bitnob-Style Clean Mega Navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          {/* Product Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('product')}
          >
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'product' ? null : 'product')}
              className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                openMenu === 'product'
                  ? 'bg-sky-50 font-semibold text-sky-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              Product
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${openMenu === 'product' ? 'rotate-180 text-sky-500' : ''}`}
              />
            </button>

            <AnimatePresence>
              {openMenu === 'product' && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute left-0 top-full mt-2 w-72 rounded-2xl border border-slate-200/80 bg-white/95 p-2 shadow-[0_20px_50px_-14px_rgba(14,165,233,0.22)] backdrop-blur-xl"
                >
                  {PRODUCT_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-sky-50/70"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-500">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div>
                          <div className="text-xs font-semibold text-slate-900">{item.title}</div>
                          <div className="text-[10px] text-slate-400">{item.sub}</div>
                        </div>
                      </Link>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Industries Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('industries')}
          >
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'industries' ? null : 'industries')}
              className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                openMenu === 'industries' || pathname === '/industries'
                  ? 'bg-sky-50 font-semibold text-sky-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              Industries
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${openMenu === 'industries' ? 'rotate-180 text-sky-500' : ''}`}
              />
            </button>

            <AnimatePresence>
              {openMenu === 'industries' && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute left-0 top-full mt-2 w-80 rounded-2xl border border-slate-200/80 bg-white/95 p-2 shadow-[0_20px_50px_-14px_rgba(14,165,233,0.22)] backdrop-blur-xl"
                >
                  {INDUSTRY_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-sky-50/70"
                      >
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                          style={{ backgroundColor: `${item.color}1c`, color: item.color }}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div>
                          <div className="text-xs font-semibold text-slate-900">{item.title}</div>
                          <div className="text-[10px] text-slate-400">{item.sub}</div>
                        </div>
                      </Link>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            href="/how-it-works"
            className={`rounded-xl px-3.5 py-2 text-xs font-medium transition ${
              pathname === '/how-it-works'
                ? 'bg-sky-50 font-semibold text-sky-700'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            How It Works
          </Link>

          <Link
            href="/pricing"
            className={`rounded-xl px-3.5 py-2 text-xs font-medium transition ${
              pathname === '/pricing'
                ? 'bg-sky-50 font-semibold text-sky-700'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            Pricing
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <Link
            href={user ? (user.role === 'OPERATOR' ? '/admin' : '/client') : '/login'}
            className="hidden rounded-xl px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:inline-block"
          >
            {user ? (user.role === 'OPERATOR' ? 'Operator Console' : 'Client Portal') : 'Sign In'}
          </Link>
          <Link
            href="/free-audit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-400 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500"
          >
            Free Audit
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Silky Soft Sky Scroll Progress Line */}
      <motion.div
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="h-[2px] w-full bg-gradient-to-r from-sky-300 via-sky-400 to-blue-400"
      />
    </header>
  );
}
