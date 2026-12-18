'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, Scale, ShieldAlert, Sparkles } from 'lucide-react';
import { PageFade } from '@/components/MotionPrimitives';
import {
  apiClient,
  type FakeAlertResult,
  type FccpcCheckResult,
  type IndustryPackId,
  type WhatsAppSimResult,
} from '@/lib/api-client';

const WA_PRESETS: Record<IndustryPackId, { sender: string; msg: string }> = {
  healthcare_hmo: {
    sender: 'Nurse Amaka',
    msg: 'Abeg help me get urgent PA code for Mrs. Adeyemi HYG/2026/00912 under Hygeia HMO, emergency C-section ₦650k',
  },
  wholesale_trade: {
    sender: 'Chidi Nwosu',
    msg: 'Oga I just sent transfer of ₦1,950,000 via OPay ref FAKE-99210 for INV-88509, abeg release goods urgent driver dey wait',
  },
  logistics_ports: {
    sender: 'Clearing Clerk Tunde',
    msg: 'Empty 40ft container MSKU-8842109 returned to Lilypond depot, stamped EIR attached for ₦1.2m deposit refund',
  },
  estates_facilities: {
    sender: 'Engr. Dapo (Flat C4B)',
    msg: 'Sent transfer screenshot of ₦950,000 for UNIT-C4B-Q4 service charge, please release Band A meter token',
  },
  credit_mfb: {
    sender: 'Sadiq Abdullahi',
    msg: 'No vex oga, business slow this week. Make we split my ₦850,000 balance LN-FCT-99201 into two installments',
  },
};

type AgentTab = 'whatsapp' | 'fake_alert' | 'fccpc';

function AgentsLabInner() {
  const searchParams = useSearchParams();
  const rawPack = (searchParams.get('pack') as IndustryPackId) || 'healthcare_hmo';
  const initialPack: IndustryPackId = rawPack in WA_PRESETS ? rawPack : 'healthcare_hmo';

  const [tab, setTab] = useState<AgentTab>('whatsapp');
  const [packId, setPackId] = useState<IndustryPackId>(initialPack);
  const [waSender, setWaSender] = useState(WA_PRESETS[initialPack].sender);
  const [waMessage, setWaMessage] = useState(WA_PRESETS[initialPack].msg);
  const [waResult, setWaResult] = useState<WhatsAppSimResult | null>(null);
  const [waBusy, setWaBusy] = useState(false);

  const [alertAmount, setAlertAmount] = useState('1950000');
  const [alertSender, setAlertSender] = useState('Chidi Nwosu');
  const [alertRef, setAlertRef] = useState('FAKE-99210');
  const [alertNote, setAlertNote] = useState('Oga release truck urgent network bad');
  const [alertResult, setAlertResult] = useState<FakeAlertResult | null>(null);
  const [alertBusy, setAlertBusy] = useState(false);

  const [fccpcMsg, setFccpcMsg] = useState(
    'You are a scammer and we will broadcast your picture to your phonebook contacts tonight!',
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
      setFccpcResult(
        await apiClient.checkFccpcGuardrail(
          fccpcMsg,
          `2026-12-18T${String(utcHour).padStart(2, '0')}:15:00Z`,
        ),
      );
    } finally {
      setFccpcBusy(false);
    }
  }

  return (
    <PageFade className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-500">
            <Sparkles className="h-3.5 w-3.5" />
            Gemini 4 ZDR + Guardrails
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Agents Lab</h1>
        </div>

        <select
          value={packId}
          onChange={(e) => handlePackSwitch(e.target.value as IndustryPackId)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-sm focus:border-sky-300 focus:outline-none"
        >
          <option value="healthcare_hmo">Healthcare (HMO)</option>
          <option value="wholesale_trade">Wholesale & FMCG</option>
          <option value="logistics_ports">Logistics & Ports</option>
          <option value="estates_facilities">Estates & Plazas</option>
          <option value="credit_mfb">MFBs & Credit</option>
        </select>
      </header>

      {/* Animated Segmented Tab Bar */}
      <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-slate-200/70 bg-white/80 p-1.5 shadow-sm">
        {(
          [
            { id: 'whatsapp', label: 'WhatsApp Agent', icon: MessageSquare },
            { id: 'fake_alert', label: 'Fake-Alert Shield', icon: ShieldAlert },
            { id: 'fccpc', label: 'FCCPC Guardrail', icon: Scale },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`relative inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                active ? 'text-sky-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="agents-tab-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  className="absolute inset-0 -z-10 rounded-xl bg-sky-50 ring-1 ring-sky-200/70"
                />
              )}
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Animated Active Panel */}
      <AnimatePresence mode="wait">
        {tab === 'whatsapp' && (
          <motion.section
            key="whatsapp"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-200/70 bg-white/90 p-6 shadow-[0_2px_14px_-4px_rgba(15,23,42,0.05)] lg:grid-cols-2"
          >
            <form onSubmit={runWhatsApp} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-500">Sender</label>
                <input
                  value={waSender}
                  onChange={(e) => setWaSender(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs text-slate-900 focus:border-sky-300 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-500">
                  WhatsApp Message (English / Pidgin)
                </label>
                <textarea
                  rows={4}
                  value={waMessage}
                  onChange={(e) => setWaMessage(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs text-slate-900 focus:border-sky-300 focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={waBusy}
                className="rounded-xl bg-gradient-to-r from-sky-400 to-blue-400 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500 disabled:opacity-50"
              >
                {waBusy ? 'Running Agent...' : 'Send to Agent'}
              </button>
            </form>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-100 bg-slate-50/70 p-5 text-xs">
              {waResult ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-3"
                >
                  <div className="flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-sky-100 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-sky-700">
                      {waResult.extracted.intent}
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-medium text-slate-600 ring-1 ring-slate-200">
                      {waResult.extracted.source}
                    </span>
                  </div>
                  <p className="text-slate-600">{waResult.extracted.summary}</p>
                  <div className="rounded-xl border border-sky-100 bg-white p-3.5">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-500">
                      Auto-Reply
                    </div>
                    <p className="mt-1 leading-relaxed text-slate-800">{waResult.dispatchedReply}</p>
                  </div>
                </motion.div>
              ) : (
                <div className="my-auto text-center text-slate-400">
                  Run a message to inspect live extraction and SLA tracking.
                </div>
              )}
            </div>
          </motion.section>
        )}

        {tab === 'fake_alert' && (
          <motion.section
            key="fake_alert"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-200/70 bg-white/90 p-6 shadow-[0_2px_14px_-4px_rgba(15,23,42,0.05)] lg:grid-cols-2"
          >
            <form onSubmit={runFakeAlert} className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-500">
                  Amount (₦)
                </label>
                <input
                  value={alertAmount}
                  onChange={(e) => setAlertAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-500">
                  NIP / OPay Ref
                </label>
                <input
                  value={alertRef}
                  onChange={(e) => setAlertRef(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-[11px] font-medium text-slate-500">Sender</label>
                <input
                  value={alertSender}
                  onChange={(e) => setAlertSender(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-[11px] font-medium text-slate-500">Note</label>
                <input
                  value={alertNote}
                  onChange={(e) => setAlertNote(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div className="col-span-2">
                <button
                  type="submit"
                  disabled={alertBusy}
                  className="rounded-xl bg-rose-500 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-600 disabled:opacity-50"
                >
                  {alertBusy ? 'Verifying...' : 'Verify Against Bank Feed'}
                </button>
              </div>
            </form>

            <div className="flex flex-col justify-center rounded-2xl border border-slate-100 bg-slate-50/70 p-5 text-xs">
              {alertResult ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                        alertResult.verdict === 'VERIFIED_BANK_CREDIT'
                          ? 'bg-sky-100 text-sky-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {alertResult.verdict}
                    </span>
                    <span className="font-mono text-sm font-bold text-slate-800">
                      Risk {alertResult.riskScore}/100
                    </span>
                  </div>
                  <ul className="space-y-1.5 text-slate-600">
                    {alertResult.flags.map((f, i) => (
                      <li key={i}>• {f}</li>
                    ))}
                  </ul>
                  <p className="rounded-xl bg-white p-3 font-semibold text-slate-800 ring-1 ring-slate-200/70">
                    {alertResult.recommendedAction}
                  </p>
                </div>
              ) : (
                <div className="text-center text-slate-400">
                  Cross-check any claimed transfer screenshot against real bank credits.
                </div>
              )}
            </div>
          </motion.section>
        )}

        {tab === 'fccpc' && (
          <motion.section
            key="fccpc"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-200/70 bg-white/90 p-6 shadow-[0_2px_14px_-4px_rgba(15,23,42,0.05)] lg:grid-cols-2"
          >
            <form onSubmit={runFccpc} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-500">
                  Outbound Collection Draft
                </label>
                <textarea
                  rows={4}
                  value={fccpcMsg}
                  onChange={(e) => setFccpcMsg(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs text-slate-900"
                />
              </div>
              <div className="flex items-center gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-500">
                    WAT Hour (08–20)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={23}
                    value={fccpcHourWat}
                    onChange={(e) => setFccpcHourWat(e.target.value)}
                    className="w-24 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFccpcMsg(
                      'Hello Mr. Abdullahi, reply 1 to split your balance into two convenient weekly payments via your virtual account.',
                    );
                    setFccpcHourWat('11');
                  }}
                  className="mt-5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-medium text-slate-600 hover:border-sky-300 hover:text-sky-600"
                >
                  Load Clean Sample
                </button>
              </div>
              <button
                type="submit"
                disabled={fccpcBusy}
                className="rounded-xl bg-gradient-to-r from-sky-400 to-blue-400 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500 disabled:opacity-50"
              >
                {fccpcBusy ? 'Checking...' : 'Check FCCPC Compliance'}
              </button>
            </form>

            <div className="flex flex-col justify-center rounded-2xl border border-slate-100 bg-slate-50/70 p-5 text-xs">
              {fccpcResult ? (
                <div className="space-y-3">
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-[11px] font-bold ${
                      fccpcResult.allowed
                        ? 'bg-sky-100 text-sky-700'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {fccpcResult.allowed ? 'ALLOWED — COMPLIANT' : 'BLOCKED BY GUARDRAIL'}
                  </span>
                  {fccpcResult.violations.length > 0 ? (
                    <ul className="space-y-1.5 text-rose-600">
                      {fccpcResult.violations.map((v, i) => (
                        <li key={i}>• {v}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="font-medium text-sky-700">
                      Passed ethical wording & 08:00–20:00 WAT checks.
                    </p>
                  )}
                </div>
              ) : (
                <div className="text-center text-slate-400">
                  Test outbound collection copy against hardcoded FCCPC/CBN rules.
                </div>
              )}
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </PageFade>
  );
}

export default function AgentsPage() {
  return (
    <Suspense fallback={<div className="text-sm text-slate-400">Loading Agents Lab...</div>}>
      <AgentsLabInner />
    </Suspense>
  );
}
