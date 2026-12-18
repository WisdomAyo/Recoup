'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2, FileSpreadsheet, MessageSquare, Wallet } from 'lucide-react';
import { PageFade, StaggerCard, StaggerGrid } from '@/components/MotionPrimitives';

export default function HowItWorksPage() {
  return (
    <PageFade className="mx-auto max-w-5xl space-y-14 px-5 py-14 lg:px-8">
      <header className="text-center">
        <span className="text-xs font-semibold uppercase tracking-widest text-sky-500">
          How RecoupOS Works
        </span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Simple for Clients. Powerful Behind the Scenes.
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-slate-500">
          Your clients don&apos;t learn complicated dashboards. They keep using WhatsApp and their
          existing bank — RecoupOS handles the reconciliation and chasing.
        </p>
      </header>

      <StaggerGrid className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {[
          {
            icon: FileSpreadsheet,
            step: 'Step 1',
            title: 'Connect Messy Chaos',
            points: [
              'Upload last 90 days of CSV/Excel/PDFs',
              'Staff forward WhatsApp PA requests or transfer alerts',
              'Link read-only bank credit feed (Mono / Paystack)',
            ],
          },
          {
            icon: MessageSquare,
            step: 'Step 2',
            title: 'AI Audits & Chases',
            points: [
              'Deterministic kobo engine flags every missing naira',
              'Blocks fake WhatsApp screenshots instantly',
              'Auto-sends proof-backed appeals & WhatsApp follow-ups',
            ],
          },
          {
            icon: Wallet,
            step: 'Step 3',
            title: 'Verified Cash Lands',
            points: [
              'Client taps Approve on disputed recoveries',
              'Recovered cash wires directly into client bank',
              'RecoupOS takes 5%–18% ONLY on verified payouts',
            ],
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <StaggerCard
              key={card.step}
              className="rounded-3xl border border-slate-200/70 bg-white/90 p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-50 text-sky-500">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs font-bold text-sky-600">{card.step}</span>
              </div>
              <h2 className="mt-4 text-base font-bold text-slate-900">{card.title}</h2>
              <ul className="mt-3 space-y-2 text-xs text-slate-600">
                {card.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </StaggerCard>
          );
        })}
      </StaggerGrid>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/client"
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-xs font-semibold text-slate-700 shadow-sm hover:border-sky-300 hover:text-sky-600"
        >
          See Client Portal View
        </Link>
        <Link
          href="/free-audit"
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-400 to-blue-400 px-6 py-3 text-xs font-semibold text-white shadow-sm shadow-sky-200 hover:from-sky-500 hover:to-blue-500"
        >
          Request Free 90-Day Audit <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </PageFade>
  );
}
