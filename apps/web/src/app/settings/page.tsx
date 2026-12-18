'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, CircleDashed, ShieldCheck } from 'lucide-react';
import { PageFade, StaggerCard, StaggerGrid } from '@/components/MotionPrimitives';
import { apiClient, type SystemStatusDto } from '@/lib/api-client';

export default function SettingsPage() {
  const [status, setStatus] = useState<SystemStatusDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient
      .getSystemStatus()
      .then(setStatus)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load status.'));
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-xs text-rose-600">
        {error}
      </div>
    );
  }

  if (!status) {
    return <div className="text-sm text-slate-400">Loading settings...</div>;
  }

  const integrations = [
    {
      name: 'Gemini 4 Hydrogen',
      sub: 'Zero-Data-Retention (store: false)',
      connected: status.integrations.geminiZdr.connected,
      envVar: 'GEMINI_API_KEY',
    },
    {
      name: 'WhatsApp Cloud API',
      sub: 'Webhook /api/v1/webhooks/whatsapp',
      connected: status.integrations.whatsappCloud.connected,
      envVar: 'WHATSAPP_ACCESS_TOKEN',
    },
    {
      name: 'Mono Bank Feed',
      sub: 'Read-only settlement verification',
      connected: status.integrations.monoBankFeed.connected,
      envVar: 'MONO_SECRET_KEY',
    },
    {
      name: 'Paystack & NIBSS',
      sub: 'Virtual accounts & e-Mandate',
      connected: status.integrations.paystackDirectDebit.connected,
      envVar: 'PAYSTACK_SECRET_KEY',
    },
  ];

  return (
    <PageFade className="mx-auto max-w-5xl space-y-6">
      <header>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-500">
          Port {status.port} · {status.environment}
        </span>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Settings</h1>
      </header>

      <StaggerGrid className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {integrations.map((row) => (
          <StaggerCard
            key={row.name}
            className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-white/90 p-5 shadow-[0_2px_14px_-4px_rgba(15,23,42,0.05)]"
          >
            <div>
              <div className="text-sm font-semibold text-slate-900">{row.name}</div>
              <div className="mt-0.5 text-xs text-slate-400">{row.sub}</div>
              <div className="mt-1.5 font-mono text-[10px] text-slate-400">{row.envVar}</div>
            </div>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                row.connected
                  ? 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/80'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              {row.connected ? (
                <>
                  <CheckCircle2 className="h-3 w-3 text-sky-500" /> Connected
                </>
              ) : (
                <>
                  <CircleDashed className="h-3 w-3" /> Sandbox
                </>
              )}
            </span>
          </StaggerCard>
        ))}
      </StaggerGrid>

      <section className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 shadow-[0_2px_14px_-4px_rgba(15,23,42,0.05)]">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-800">
          <ShieldCheck className="h-4 w-4 text-sky-500" />
          NDPA 2023 & Ledger Safeguards
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
          {[
            { label: 'Arithmetic', value: 'Integer Kobo' },
            { label: 'Ledger', value: 'Append-Only' },
            { label: 'Vault', value: 'AES-256 Ready' },
            { label: 'FCCPC Hours', value: '08:00–20:00 WAT' },
          ].map((item) => (
            <div key={item.label} className="rounded-xl bg-slate-50/80 p-3">
              <div className="text-[10px] text-slate-400">{item.label}</div>
              <div className="mt-0.5 font-semibold text-slate-800">{item.value}</div>
            </div>
          ))}
        </div>
      </section>
    </PageFade>
  );
}
