'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, CircleDashed, Database, Lock, PlugZap, ShieldCheck } from 'lucide-react';
import { apiClient, type SystemStatusDto } from '@/lib/api-client';

export default function SettingsPage() {
  const [status, setStatus] = useState<SystemStatusDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient
      .getSystemStatus()
      .then(setStatus)
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Unable to fetch system status.'),
      );
  }, []);

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-xs text-rose-700">
        {error}
      </div>
    );
  }

  if (!status) {
    return <div className="text-sm text-slate-500">Loading platform configuration...</div>;
  }

  const integrationRows = [
    {
      name: 'Gemini 4 Hydrogen (Multimodal & Pidgin Extractor)',
      connected: status.integrations.geminiZdr.connected,
      detail: `${status.integrations.geminiZdr.model} · ${status.integrations.geminiZdr.retentionMode}`,
      envVar: 'GEMINI_API_KEY',
    },
    {
      name: 'Meta WhatsApp Business Cloud API',
      connected: status.integrations.whatsappCloud.connected,
      detail: status.integrations.whatsappCloud.webhookVerifyReady
        ? 'Webhook handshake ready at /api/v1/webhooks/whatsapp'
        : 'Configure WHATSAPP_ACCESS_TOKEN & WHATSAPP_PHONE_NUMBER_ID',
      envVar: 'WHATSAPP_ACCESS_TOKEN',
    },
    {
      name: 'Mono Read-Only Bank Settlement Feed',
      connected: status.integrations.monoBankFeed.connected,
      detail: status.integrations.monoBankFeed.mode,
      envVar: 'MONO_SECRET_KEY',
    },
    {
      name: 'Paystack Virtual Accounts & NIBSS e-Mandate',
      connected: status.integrations.paystackDirectDebit.connected,
      detail: status.integrations.paystackDirectDebit.mode,
      envVar: 'PAYSTACK_SECRET_KEY',
    },
  ];

  return (
    <div className="space-y-6">
      <header className="border-b border-slate-200 pb-5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
          Control Plane Telemetry & NDPA 2023 Safeguards
        </span>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Settings, Integrations & Compliance
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Live status of your RecoupOS Control Plane ({status.service} · port {status.port} ·{' '}
          {status.environment}). Configure keys inside your root{' '}
          <code className="rounded bg-blue-50 px-1 py-0.5 font-mono text-blue-700">.env</code> file.
        </p>
      </header>

      {/* Integrations Grid */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <PlugZap className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            Connected Nigerian & AI Integrations
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {integrationRows.map((row) => (
            <div
              key={row.name}
              className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <div>
                <div className="text-xs font-semibold text-slate-900">{row.name}</div>
                <div className="mt-1 text-[11px] text-slate-500">{row.detail}</div>
                <div className="mt-2 font-mono text-[10px] text-slate-400">Env: {row.envVar}</div>
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                  row.connected
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {row.connected ? (
                  <>
                    <CheckCircle2 className="h-3 w-3" /> Connected
                  </>
                ) : (
                  <>
                    <CircleDashed className="h-3 w-3" /> Sandbox Mode
                  </>
                )}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* NDPA & Financial Integrity Safeguards */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              NDPA 2023 & Financial Guardrails
            </h2>
          </div>
          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Arithmetic Integrity</dt>
              <dd className="font-semibold text-blue-700">
                {status.ndpaCompliance.arithmeticMode}
              </dd>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Ledger Model</dt>
              <dd className="font-semibold text-slate-900">
                {status.ndpaCompliance.auditLedgerMode}
              </dd>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Vault Encryption</dt>
              <dd className="font-semibold text-slate-900">
                {status.ndpaCompliance.encryptionAtRest}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">FCCPC Contact Window</dt>
              <dd className="font-semibold text-indigo-700">
                {status.ndpaCompliance.fccpcContactWindow}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <Database className="h-4 w-4 text-sky-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Production Database Blueprint
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-slate-600">
            Development runs zero-config on a local persistent JSON store so you can test
            immediately. When deploying to production, run{' '}
            <code className="rounded bg-blue-50 px-1 py-0.5 font-mono text-blue-700">
              docker compose up -d
            </code>{' '}
            to launch the polymorphic <strong>PostgreSQL 16 + pgvector</strong> schema (
            <code className="font-mono text-slate-700">apps/api/src/db/schema.sql</code>) and Redis
            SLA queues.
          </p>
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50/70 p-3 text-[11px] font-medium text-blue-900">
            <Lock className="h-4 w-4 shrink-0 text-blue-600" />
            Tenant isolation (`tenant_id`) + Zero-Data-Retention Gemini (`store: false`) keep
            medical and financial data NDPA-compliant.
          </div>
        </div>
      </section>
    </div>
  );
}
