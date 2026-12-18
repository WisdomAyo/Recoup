'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Building2,
  Check,
  ChevronDown,
  CreditCard,
  HeartPulse,
  Ship,
  ShoppingBag,
} from 'lucide-react';
import type { IndustryPackId } from '@/lib/api-client';

interface PackOption {
  id: IndustryPackId;
  label: string;
  subdomain: string;
  accentColor: string;
  icon: React.ReactNode;
}

const PACK_OPTIONS: readonly PackOption[] = [
  {
    id: 'healthcare_hmo',
    label: 'Healthcare (HMO)',
    subdomain: 'health.recoupos.ng',
    accentColor: '#38bdf8',
    icon: <HeartPulse className="h-3.5 w-3.5" />,
  },
  {
    id: 'wholesale_trade',
    label: 'Wholesale & FMCG',
    subdomain: 'trade.recoupos.ng',
    accentColor: '#f59e0b',
    icon: <ShoppingBag className="h-3.5 w-3.5" />,
  },
  {
    id: 'logistics_ports',
    label: 'Logistics & Ports',
    subdomain: 'logistics.recoupos.ng',
    accentColor: '#60a5fa',
    icon: <Ship className="h-3.5 w-3.5" />,
  },
  {
    id: 'estates_facilities',
    label: 'Estates & Plazas',
    subdomain: 'estates.recoupos.ng',
    accentColor: '#a78bfa',
    icon: <Building2 className="h-3.5 w-3.5" />,
  },
  {
    id: 'credit_mfb',
    label: 'MFBs & Credit',
    subdomain: 'credit.recoupos.ng',
    accentColor: '#f472b6',
    icon: <CreditCard className="h-3.5 w-3.5" />,
  },
];

interface PackSelectProps {
  value: IndustryPackId;
  onChange: (packId: IndustryPackId) => void;
}

export function PackSelect({ value, onChange }: PackSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = PACK_OPTIONS.find((p) => p.id === value) ?? PACK_OPTIONS[0];

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`group flex min-w-[232px] items-center justify-between gap-3 rounded-2xl border bg-white/95 px-3 py-2 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)] backdrop-blur-md transition ${
          open
            ? 'border-sky-300 ring-4 ring-sky-100/80'
            : 'border-slate-200/80 hover:border-sky-300/80 hover:shadow-[0_6px_18px_-8px_rgba(56,189,248,0.28)]'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-xl transition group-hover:scale-105"
            style={{
              backgroundColor: `${selected.accentColor}1c`,
              color: selected.accentColor,
            }}
          >
            {selected.icon}
          </span>
          <div className="text-left">
            <div className="text-xs font-semibold leading-tight text-slate-800">
              {selected.label}
            </div>
            <div className="font-mono text-[10px] text-slate-400">{selected.subdomain}</div>
          </div>
        </div>

        <ChevronDown
          className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
            open ? 'rotate-180 text-sky-500' : 'group-hover:text-sky-500'
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 z-40 mt-2 w-64 origin-top-right overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 p-1.5 shadow-[0_18px_42px_-12px_rgba(14,165,233,0.22)] backdrop-blur-xl"
          >
            {PACK_OPTIONS.map((option) => {
              const isSelected = option.id === value;
              return (
                <li key={option.id} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(option.id);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition ${
                      isSelected
                        ? 'bg-sky-50/90 text-sky-900'
                        : 'text-slate-700 hover:bg-slate-50/90'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-xl"
                        style={{
                          backgroundColor: `${option.accentColor}1c`,
                          color: option.accentColor,
                        }}
                      >
                        {option.icon}
                      </span>
                      <div>
                        <div className="text-xs font-semibold leading-tight">{option.label}</div>
                        <div className="font-mono text-[10px] text-slate-400">
                          {option.subdomain}
                        </div>
                      </div>
                    </div>

                    {isSelected && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-100 text-sky-600">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
