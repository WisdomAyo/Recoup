'use client';

import { useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  CircleDashed,
  Database,
  Gauge,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { PageFade, StaggerCard, StaggerGrid } from '@/components/MotionPrimitives';
import { apiClient, type SystemStatusDto } from '@/lib/api-client';

export default function AdminSettingsPage() {
  const [status, setStatus] = useState<SystemStatusDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  async function loadStatus() {
    setRefreshing(true);
    try {
      setStatus(await apiClient.getSystemStatus());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load status.');
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    void loadStatus();
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-xs text-rose-600">
        {error}
      </div>
    );
  }

  if (!status) {
    return <div className="text-sm text-slate-400">Loading live control plane telemetry...</div>;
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
      sub: status.integrations.whatsappCloud.signatureVerificationActive
        ? 'HMAC-SHA256 signature verification armed'
        : 'Webhook /api/v1/webhooks/whatsapp',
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
      sub: 'Virtual accounts & HMAC-SHA512 webhooks',
      connected: status.integrations.paystackDirectDebit.connected,
      envVar: 'PAYSTACK_SECRET_KEY',
    },
  ];

  return (
    <PageFade className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-500">
            Port {status.port} · {status.environment} · {status.storageDriver.toUpperCase()}
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            System Health & Security
          </h1>
        </div>
        <button
          type="button"
          onClick={() => void loadStatus()}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-sky-300 hover:text-sky-600 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Telemetry
        </button>
      </header>

      {/* Live Infrastructure Telemetry Strip */}
      <StaggerGrid className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StaggerCard className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50/70 to-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <Database className="h-4 w-4 text-sky-500" />
              Database Engine
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                status.database.connected
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-600'
              }`}
            >
              {status.database.connected ? 'CONNECTED' : 'OFFLINE'}
            </span>
          </div>
          <div className="mt-3 text-xl font-bold text-slate-900">
            {status.database.driver === 'postgresql' ? 'PostgreSQL 16 ACID' : 'JSON Fallback'}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Ping: <strong className="text-slate-700">{status.database.latencyMs}ms</strong>
            {status.database.pool
              ? ` · Pool ${status.database.pool.total}/${status.database.pool.max} (${status.database.pool.idle} idle)`
              : ''}
          </div>
        </StaggerCard>

        <StaggerCard className="rounded-2xl border border-slate-200/70 bg-white/95 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <Gauge className="h-4 w-4 text-sky-500" />
              Read-Through Cache
            </span>
            <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-700">
              {status.cache.hitRatePct}% HIT
            </span>
          </div>
          <div className="mt-3 text-xl font-bold text-slate-900">
            {status.cache.entries} Hot Keys
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {status.cache.hits} hits · {status.cache.misses} misses · {status.cache.invalidations}{' '}
            invalidations
          </div>
        </StaggerCard>

        <StaggerCard className="rounded-2xl border border-slate-200/70 bg-white/95 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <Activity className="h-4 w-4 text-sky-500" />
              Node.js Runtime
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
              {status.uptimeSeconds}s UP
            </span>
          </div>
          <div className="mt-3 text-xl font-bold text-slate-900">
            {status.memoryMb.heapUsed} MB Heap
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            RSS {status.memoryMb.rss} MB · gzip + Server-Timing active
          </div>
        </StaggerCard>
      </StaggerGrid>

      <StaggerGrid className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {integrations.map((row) => (
          <StaggerCard
            key={row.name}
            className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-white/90 p-5 shadow-sm"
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

      <section className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-800">
          <ShieldCheck className="h-4 w-4 text-sky-500" />
          Production Security & NDPA 2023 Safeguards
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
          {[
            { label: 'Auth & RBAC', value: 'scrypt + Revocable JWT' },
            { label: 'Arithmetic', value: 'Integer Kobo (BIGINT)' },
            { label: 'Uploads', value: 'Magic-Byte Verified' },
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
