'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { MessageSquare, Scale, ShieldAlert, Sparkles } from 'lucide-react';
import {
  apiClient,
  type FakeAlertResult,
  type FccpcCheckResult,
  type IndustryPackId,
  type WhatsAppSimResult,
} from '@/lib/api-client';

const WA_PRESETS: Record<IndustryPackId, { sender: string; msg: string }> = {
  healthcare_hmo: {
    sender: 'Nurse Amaka (Ward 3)',
    msg: 'Abeg help me get urgent PA code for Mrs. Adeyemi HYG/2026/00912 under Hygeia HMO, emergency C-section ₦650k',
  },
  wholesale_trade: {
    sender: 'Chidi Nwosu',
    msg: 'Oga I just sent transfer of ₦1,950,000 via OPay ref FAKE-99210 for INV-88509, abeg release goods urgent driver dey wait',
  },
  logistics_ports: {
    sender: 'Clearing Clerk Tunde',
    msg: 'Empty 40ft container MSKU-8842109 returned to Lilypond depot, stamped EIR attached for ₦1.2m container deposit refund',
  },
  estates_facilities: {
    sender: 'Engr. Dapo (Flat C4B)',
    msg: 'Sent transfer screenshot of ₦950,000 for UNIT-C4B-Q4 service charge, please release Band A meter token',
  },
  credit_mfb: {
    sender: 'Sadiq Abdullahi',
    msg: 'No vex oga, business slow this week. Make we split my ₦850,000 balance LN-FCT-99201 into two installments next Friday',
  },
};

function AgentsLabInner() {
  const searchParams = useSearchParams();
  const rawPack = (searchParams.get('pack') as IndustryPackId) || 'healthcare_hmo';
  const initialPack: IndustryPackId = rawPack in WA_PRESETS ? rawPack : 'healthcare_hmo';

  const [packId, setPackId] = useState<IndustryPackId>(initialPack);
  const [waSender, setWaSender] = useState(WA_PRESETS[initialPack].sender);
  const [waMessage, setWaMessage] = useState(WA_PRESETS[initialPack].msg);
  const [waResult, setWaResult] = useState<WhatsAppSimResult | null>(null);
  const [waBusy, setWaBusy] = useState(false);

  // Fake Alert Shield
  const [alertAmount, setAlertAmount] = useState('1950000');
  const [alertSender, setAlertSender] = useState('Chidi Nwosu');
  const [alertRef, setAlertRef] = useState('FAKE-99210');
  const [alertNote, setAlertNote] = useState('Oga release truck urgent bank network bad');
  const [alertResult, setAlertResult] = useState<FakeAlertResult | null>(null);
  const [alertBusy, setAlertBusy] = useState(false);

  // FCCPC Guardrail Lab
  const [fccpcMsg, setFccpcMsg] = useState(
    'You are a scammer and we will broadcast your picture to your phonebook contacts if you do not pay tonight!',
  );
  const [fccpcHourWat, setFccpcHourWat] = useState('22');
  const [fccpcResult, setFccpcResult] = useState<FccpcCheckResult | null>(null);
  const [fccpcBusy, setFccpcBusy] = useState(false);

  function handlePackSwitch(next: IndustryPackId) {
    setPackId(next);
    setWaSender(WA_PRESETS[next].sender);
    setWaMessage(WA_PRESETS[next].msg);
    setWaResult(null);
  }

  async function runWhatsApp(e: React.FormEvent) {
    e.preventDefault();
    setWaBusy(true);
    try {
      setWaResult(
        await apiClient.simulateWhatsApp({
          packId,
          senderName: waSender,
          fromPhone: '+2348035550199',
          messageText: waMessage,
        }),
      );
    } finally {
      setWaBusy(false);
    }
  }

  async function runFakeAlert(e: React.FormEvent) {
    e.preventDefault();
    setAlertBusy(true);
    try {
      setAlertResult(
        await apiClient.checkFakeAlert({
          packId,
          claimedAmountNaira: Number(alertAmount) || 0,
          claimedSenderName: alertSender,
          claimedReference: alertRef,
          claimedBank: 'OPay',
          minutesAgo: 40,
          channelNote: alertNote,
        }),
      );
    } finally {
      setAlertBusy(false);
    }
  }

  async function runFccpc(e: React.FormEvent) {
    e.preventDefault();
    setFccpcBusy(true);
    try {
      const hourNum = Math.min(23, Math.max(0, Number(fccpcHourWat) || 12));
      const utcHour = (hourNum + 23) % 24;
      const sendTimeIso = `2026-12-18T${String(utcHour).padStart(2, '0')}:15:00Z`;
      setFccpcResult(await apiClient.checkFccpcGuardrail(fccpcMsg, sendTimeIso));
    } finally {
      setFccpcBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-blue-600">
            <Sparkles className="h-3.5 w-3.5" />
            Live Gemini 4 Hydrogen (NDPA Zero-Data-Retention) + Deterministic Guardrails
          </span>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Autonomous Agents Lab</h1>
          <p className="mt-1 max-w-2xl text-xs text-slate-500">
            Test every autonomous agent live: WhatsApp English/Pidgin extraction, Fake Transfer
            Alert bank-feed cross-verification, and hardcoded FCCPC / CBN ethical recovery rules.
          </p>
        </div>

        <select
          value={packId}
          onChange={(e) => handlePackSwitch(e.target.value as IndustryPackId)}
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 shadow-sm focus:border-blue-500 focus:outline-none"
        >
          <option value="healthcare_hmo">Active Pack: Healthcare (HMO)</option>
          <option value="wholesale_trade">Active Pack: Wholesale & FMCG</option>
          <option value="logistics_ports">Active Pack: Logistics & Ports</option>
          <option value="estates_facilities">Active Pack: Estates & Plazas</option>
          <option value="credit_mfb">Active Pack: MFBs & Credit</option>
        </select>
      </header>

      {/* 1. WhatsApp Agent Live Desk */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            1. WhatsApp Agent Live Desk (English & Nigerian Pidgin)
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <form onSubmit={runWhatsApp} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Sender Name / Role
              </label>
              <input
                value={waSender}
                onChange={(e) => setWaSender(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Inbound WhatsApp Message / Voice Note Transcript
              </label>
              <textarea
                rows={4}
                value={waMessage}
                onChange={(e) => setWaMessage(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={waBusy}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
            >
              {waBusy ? 'Processing with Agent...' : 'Run WhatsApp Agent'}
            </button>
          </form>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Live Extraction & Auto-Reply
            </div>
            {waResult ? (
              <div className="mt-3 space-y-2.5">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded bg-blue-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-800">
                    {waResult.extracted.intent}
                  </span>
                  <span className="rounded bg-sky-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-800">
                    {waResult.extracted.source}
                  </span>
                  <span className="rounded bg-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                    {waResult.extracted.detectedLanguage}
                  </span>
                </div>
                <p className="text-slate-700">{waResult.extracted.summary}</p>
                {waResult.slaCountdown && (
                  <div className="rounded border border-amber-200 bg-amber-50 p-2 text-[11px] font-medium text-amber-800">
                    SLA Clock: {waResult.slaCountdown.recommendation}
                  </div>
                )}
                <div className="rounded border border-blue-200 bg-white p-3">
                  <div className="text-[10px] font-bold uppercase text-blue-600">
                    Dispatched WhatsApp Reply
                  </div>
                  <p className="mt-1 text-slate-800">{waResult.dispatchedReply}</p>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-slate-500">
                Click &quot;Run WhatsApp Agent&quot; to test live extraction, SLA timers, and NDPA
                audit logging.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 2 & 3 Side-by-Side: Fake-Alert Shield + FCCPC Guardrail Lab */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Fake-Alert Shield */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-rose-600" />
            <h2 className="text-sm font-semibold text-slate-900">2. Fake Transfer Alert Shield</h2>
          </div>

          <form onSubmit={runFakeAlert} className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Claimed Amount (₦)
              </label>
              <input
                value={alertAmount}
                onChange={(e) => setAlertAmount(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                NIP / OPay Ref
              </label>
              <input
                value={alertRef}
                onChange={(e) => setAlertRef(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div className="col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Sender Name on Screenshot
              </label>
              <input
                value={alertSender}
                onChange={(e) => setAlertSender(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div className="col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Buyer WhatsApp Note
              </label>
              <input
                value={alertNote}
                onChange={(e) => setAlertNote(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div className="col-span-2">
              <button
                type="submit"
                disabled={alertBusy}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
              >
                {alertBusy ? 'Checking Bank Feed...' : 'Cross-Check Against Bank Credits'}
              </button>
            </div>
          </form>

          {alertResult && (
            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span
                  className={`rounded px-2 py-0.5 font-bold ${
                    alertResult.verdict === 'VERIFIED_BANK_CREDIT'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {alertResult.verdict}
                </span>
                <span className="font-mono font-semibold text-slate-700">
                  Risk: {alertResult.riskScore}/100
                </span>
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-slate-700">
                {alertResult.flags.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
              <p className="mt-2 font-semibold text-amber-800">{alertResult.recommendedAction}</p>
            </div>
          )}
        </section>

        {/* FCCPC Guardrail Lab */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Scale className="h-4 w-4 text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              3. FCCPC & CBN Ethical Recovery Guardrail Lab
            </h2>
          </div>

          <form onSubmit={runFccpc} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Proposed Outbound Debt / Arrears Message
              </label>
              <textarea
                rows={4}
                value={fccpcMsg}
                onChange={(e) => setFccpcMsg(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Scheduled Send Hour (Africa/Lagos WAT, 0–23 — Permitted: 08:00–20:00)
              </label>
              <input
                type="number"
                min={0}
                max={23}
                value={fccpcHourWat}
                onChange={(e) => setFccpcHourWat(e.target.value)}
                className="w-32 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={fccpcBusy}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {fccpcBusy ? 'Auditing Compliance...' : 'Test FCCPC Compliance'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFccpcMsg(
                    'Hello Mr. Abdullahi, we appreciate your business. Reply 1 to split your overdue balance into two convenient weekly payments via your dedicated virtual account.',
                  );
                  setFccpcHourWat('11');
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
              >
                Load Compliant Sample
              </button>
            </div>
          </form>

          {fccpcResult && (
            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <span
                className={`inline-block rounded px-2.5 py-0.5 font-bold ${
                  fccpcResult.allowed
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {fccpcResult.allowed ? 'ALLOWED — FCCPC & CBN COMPLIANT' : 'BLOCKED BY GUARDRAIL'}
              </span>
              {fccpcResult.violations.length > 0 ? (
                <ul className="mt-2 list-disc space-y-1 pl-4 text-rose-700">
                  {fccpcResult.violations.map((v, i) => (
                    <li key={i}>{v}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 font-medium text-blue-700">
                  Message passed ethical language, anti-shaming, and 08:00–20:00 WAT checks.
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function AgentsPage() {
  return (
    <Suspense fallback={<div className="text-sm text-slate-500">Loading Agents Lab...</div>}>
      <AgentsLabInner />
    </Suspense>
  );
}
