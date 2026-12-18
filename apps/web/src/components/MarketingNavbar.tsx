'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowRight, Layers } from 'lucide-react';

const LINKS = [
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/industries', label: 'Industries' },
  { href: '/pricing', label: 'Pricing' },
];

export function MarketingNavbar() {
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 32, restDelta: 0.001 });

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <motion.div
            whileHover={{ rotate: 8, scale: 1.05 }}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-400 text-white shadow-sm shadow-sky-200"
          >
            <Layers className="h-4 w-4" />
          </motion.div>
          <span className="text-base font-bold tracking-tight text-slate-900">RecoupOS</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                  active
                    ? 'bg-sky-50 font-semibold text-sky-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/client"
            className="hidden rounded-xl px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:inline-block"
          >
            Client Portal
          </Link>
          <Link
            href="/admin"
            className="hidden rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-sky-300 hover:text-sky-600 sm:inline-block"
          >
            Operator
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
