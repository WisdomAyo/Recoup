'use client';

import { useState } from 'react';
import { MessageSquare, ShieldAlert, Upload, History } from 'lucide-react';
import {
  apiClient,
  type AuditLogDto,
  type FakeAlertResult,
  type IndustryPackId,
  type WhatsAppSimResult,
} from '@/lib/api-client';

interface LiveToolsPanelProps {
  packId: IndustryPackId;
  auditLogs: AuditLogDto[];
  onDataMutated: () => Promise<void>;
}

const DEFAULT_WA_PROMPTS: Record<IndustryPackId, { sender: string; msg: string }> = {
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

const DEFAULT_CSV_SAMPLES: Record<IndustryPackId, string> = {
  healthcare_hmo: `ref,subject,description,expected_naira,paid_naira,reason,bank_verified\nHYG/2026/01999,Nnamdi Azikiwe Jr,Malaria + Typhoid Admission 2 Days,220000,115000,Tariff adjusted by desk,true\nHYG/2026/02004,Titi Balogun,Emergency Laparotomy,780000,0,Missing PA code,true`,
  wholesale_trade: `ref,subject,description,expected_naira,paid_naira,reason,bank_verified\nINV-90122,Emeka Provisions,150 Bags Rice 14-Day Credit,1800000,1800000,WhatsApp OPay screenshot only,false\nINV-90125,Bola Stores,100 Crates Drinks,640000,300000,Part transfer from brother,true`,
  logistics_ports: `ref,subject,description,expected_naira,paid_naira,reason,bank_verified\nMSKU-9910442,Apapa 40ft Box,Container Deposit Refund Unpaid,1200000,0,Unclaimed deposit,true`,
  estates_facilities: `ref,subject,description,expected_naira,paid_naira,reason,bank_verified\nUNIT-A12-Q4,Dr. Segun Ojo,Q4 Service Charge & Diesel,850000,0,Unpaid arrears,true`,
  credit_mfb: `ref,subject,description,expected_naira,paid_naira,reason,bank_verified\nLN-ABJ-55102,Hauwa Bello,POS Float Loan 35 DPD,600000,250000,Part transfer Moniepoint,true`,
};

export function LiveToolsPanel({ packId, auditLogs, onDataMutated }: LiveToolsPanelProps) {
  const [tab, setTab] = useState<'whatsapp' | 'fake_alert' | 'csv' | 'logs'>('whatsapp');

  // WhatsApp simulator state
  const [waSender, setWaSender] = useState(DEFAULT_WA_PROMPTS[packId].sender);
  const [waMessage, setWaMessage] = useState(DEFAULT_WA_PROMPTS[packId].msg);
  const [waResult, setWaResult] = useState<WhatsAppSimResult | null>(null);
  const [waLoading, setWaLoading] = useState(false);

  // Fake alert state
  const [alertAmount, setAlertAmount] = useState('1950000');
  const [alertSender, setAlertSender] = useState('Chidi Nwosu');
  const [alertRef, setAlertRef] = useState('FAKE-99210');
  const [alertNote, setAlertNote] = useState('Oga release truck urgent network bad');
  const [alertResult, setAlertResult] = useState<FakeAlertResult | null>(null);
  const [alertLoading, setAlertLoading] = useState(false);

  // CSV importer state
  const [csvText, setCsvText] = useState(DEFAULT_CSV_SAMPLES[packId]);
  const [csvStatus, setCsvStatus] = useState<string | null>(null);
  const [csvLoading, setCsvLoading] = useState(false);

  // Keep sample presets synced when user switches pack
  const loadPackPresets = () => {
    setWaSender(DEFAULT_WA_PROMPTS[packId].sender);
    setWaMessage(DEFAULT_WA_PROMPTS[packId].msg);
    setCsvText(DEFAULT_CSV_SAMPLES[packId]);
    setWaResult(null);
    setAlertResult(null);
    setCsvStatus(null);
  };

  async function runWhatsAppSim(e: React.FormEvent) {
    e.preventDefault();
    setWaLoading(true);
    try {
      const res = await apiClient.simulateWhatsApp({
        packId,
        senderName: waSender,
        fromPhone: '+2348035550199',
        messageText: waMessage,
      });
      setWaResult(res);
      await onDataMutated();
    } finally {
      setWaLoading(false);
    }
  }

  async function runFakeAlertCheck(e: React.FormEvent) {
    e.preventDefault();
    setAlertLoading(true);
    try {
      const res = await apiClient.checkFakeAlert({
        packId,
        claimedAmountNaira: Number(alertAmount) || 0,
        claimedSenderName: alertSender,
        claimedReference: alertRef,
        claimedBank: 'OPay',
        minutesAgo: 40,
        channelNote: alertNote,
      });
      setAlertResult(res);
      await onDataMutated();
    } finally {
      setAlertLoading(false);
    }
  }

  async function runCsvImport(e: React.FormEvent) {
    e.preventDefault();
    setCsvLoading(true);
    setCsvStatus(null);
    try {
      const res = await apiClient.ingestCsv(packId, csvText);
      setCsvStatus(`Imported and forensically audited ${res.importedCount} new line item(s)!`);
      await onDataMutated();
    } catch (err) {
      setCsvStatus(err instanceof Error ? err.message : 'CSV import failed');
    } finally {
      setCsvLoading(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-800/80 bg-[#0b1120]">
      {/* Tab Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-4 py-2.5">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'whatsapp', label: 'WhatsApp Agent Simulator', icon: MessageSquare },
            { id: 'fake_alert', label: 'Fake-Alert Shield', icon: ShieldAlert },
            { id: 'csv', label: 'Live CSV Forensic Audit', icon: Upload },
            { id: 'logs', label: `NDPA Audit Trail (${auditLogs.length})`, icon: History },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={loadPackPresets}
          className="text-[11px] font-medium text-slate-400 hover:text-emerald-300"
        >
          Load Sample for Active Pack
        </button>
      </div>

      <div className="p-4">
        {tab === 'whatsapp' && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <form onSubmit={runWhatsAppSim} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-400">
                  Sender (Nurse / Driver / Retailer / Borrower)
                </label>
                <input
                  value={waSender}
                  onChange={(e) => setWaSender(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-400">
                  Inbound WhatsApp Message / Voice Note Transcript (English or Nigerian Pidgin)
                </label>
                <textarea
                  rows={4}
                  value={waMessage}
                  onChange={(e) => setWaMessage(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={waLoading}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
              >
                {waLoading ? 'Running Autonomous Agent...' : 'Send to WhatsApp Agent'}
              </button>
            </form>

            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-4 text-xs">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Agent Extraction & Compliance Output
              </div>
              {waResult ? (
                <div className="mt-3 space-y-2.5">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] text-emerald-300">
                      Intent: {waResult.extracted.intent}
                    </span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300">
                      {waResult.extracted.detectedLanguage}
                    </span>
                    <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-[11px] text-sky-300">
                      Engine: {waResult.extracted.source}
                    </span>
                  </div>
                  <p className="text-slate-300">{waResult.extracted.summary}</p>
                  {waResult.slaCountdown && (
                    <div className="rounded border border-amber-500/30 bg-amber-500/10 p-2 text-[11px] text-amber-200">
                      SLA Timer Started: {waResult.slaCountdown.recommendation}
                    </div>
                  )}
                  <div className="rounded border border-slate-800 bg-slate-900 p-3">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                      Auto-Dispatched WhatsApp Reply
                    </div>
                    <p className="mt-1 leading-relaxed text-slate-200">
                      {waResult.dispatchedReply}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-slate-500">
                  Submit a Pidgin or English WhatsApp message on the left to watch RecoupOS extract
                  intent, enforce NHIA/FCCPC guardrails, start SLA timers, and log to the NDPA audit
                  trail.
                </p>
              )}
            </div>
          </div>
        )}

        {tab === 'fake_alert' && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <form onSubmit={runFakeAlertCheck} className="grid grid-cols-2 gap-3">
              <div className="col-span-1">
                <label className="mb-1 block text-xs text-slate-400">Claimed Amount (₦)</label>
                <input
                  value={alertAmount}
                  onChange={(e) => setAlertAmount(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="col-span-1">
                <label className="mb-1 block text-xs text-slate-400">NIP / OPay Ref</label>
                <input
                  value={alertRef}
                  onChange={(e) => setAlertRef(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-xs text-slate-400">Sender Name on Screenshot</label>
                <input
                  value={alertSender}
                  onChange={(e) => setAlertSender(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-xs text-slate-400">WhatsApp Note</label>
                <input
                  value={alertNote}
                  onChange={(e) => setAlertNote(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="col-span-2">
                <button
                  type="submit"
                  disabled={alertLoading}
                  className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-500 disabled:opacity-50"
                >
                  {alertLoading ? 'Verifying Against Bank Feed...' : 'Verify Transfer Alert'}
                </button>
              </div>
            </form>

            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-4 text-xs">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Bank-Feed Cross-Verification Verdict
              </div>
              {alertResult ? (
                <div className="mt-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                        alertResult.verdict === 'VERIFIED_BANK_CREDIT'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : alertResult.verdict === 'PENDING_NIP_SETTLEMENT'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-red-500/20 text-red-300'
                      }`}
                    >
                      {alertResult.verdict}
                    </span>
                    <span className="font-mono text-xs text-slate-300">
                      Risk Score: {alertResult.riskScore}/100
                    </span>
                  </div>
                  <ul className="list-disc space-y-1 pl-4 text-slate-300">
                    {alertResult.flags.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                  <div className="rounded border border-slate-800 bg-slate-900 p-2.5 font-medium text-amber-200">
                    {alertResult.recommendedAction}
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-slate-500">
                  Cross-check any claimed WhatsApp transfer screenshot against verified Mono /
                  Paystack / NIP bank credits in milliseconds.
                </p>
              )}
            </div>
          </div>
        )}

        {tab === 'csv' && (
          <form onSubmit={runCsvImport} className="space-y-3">
            <div className="text-xs text-slate-400">
              Paste raw CSV lines (`ref,subject,description,expected_naira,paid_naira,reason,bank_verified`) to run live deterministic reconciliation on your own client batch:
            </div>
            <textarea
              rows={5}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-emerald-200 focus:border-emerald-500 focus:outline-none"
            />
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={csvLoading}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
              >
                {csvLoading ? 'Running Forensic Audit...' : 'Import & Reconcile Batch'}
              </button>
              {csvStatus && <span className="text-xs font-medium text-emerald-300">{csvStatus}</span>}
            </div>
          </form>
        )}

        {tab === 'logs' && (
          <div className="max-h-64 space-y-2 overflow-y-auto pr-1 text-xs">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2"
              >
                <div>
                  <span
                    className={`mr-2 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                      log.actorType === 'agent'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-sky-500/15 text-sky-300'
                    }`}
                  >
                    {log.action}
                  </span>
                  <span className="font-medium text-white">{log.actorName}</span>
                  <p className="mt-1 text-slate-400">{log.detail}</p>
                </div>
                <span className="font-mono text-[10px] text-slate-500">
                  {new Date(log.timestamp).toLocaleString('en-NG')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
