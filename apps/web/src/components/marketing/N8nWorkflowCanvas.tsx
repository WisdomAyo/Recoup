'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bot,
  Building2,
  Check,
  Cpu,
  CreditCard,
  Database,
  GitBranch,
  HeartPulse,
  Landmark,
  MessageSquare,
  Minus,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  Ship,
  ShoppingBag,
  Wrench,
} from 'lucide-react';
import type { IndustryPackId } from '@/lib/api-client';

type NodeKey = 'trigger' | 'agent' | 'model' | 'memory' | 'tool' | 'branch' | 'actionTop' | 'actionBottom';

interface WorkflowNodeSpec {
  key: NodeKey;
  title: string;
  subtitle: string;
  latency: string;
  inputJson: Record<string, string | number | boolean>;
  outputJson: Record<string, string | number | boolean>;
}

interface WorkflowPreset {
  id: IndustryPackId;
  label: string;
  color: string;
  icon: React.ReactNode;
  nodes: Record<NodeKey, WorkflowNodeSpec>;
}

const WORKFLOW_PRESETS: readonly WorkflowPreset[] = [
  {
    id: 'healthcare_hmo',
    label: 'Hospital HMO',
    color: '#38bdf8',
    icon: <HeartPulse className="h-3.5 w-3.5" />,
    nodes: {
      trigger: {
        key: 'trigger',
        title: 'HMO PDF + WhatsApp',
        subtitle: 'Remittance & Ward Trigger',
        latency: '38ms',
        inputJson: { channel: 'email + whatsapp', file: 'Hygeia_Nov_Remittance.pdf', rows: 200 },
        outputJson: { extracted_ref: 'HYG/2026/00912', billed_kobo: 65000000, paid_kobo: 0 },
      },
      agent: {
        key: 'agent',
        title: 'RecoupOS AI Agent',
        subtitle: 'Forensic Claim Auditor',
        latency: '290ms',
        inputJson: { denial_reason: 'Missing PA code on billing sheet', enrollee: 'Adeyemi Folake' },
        outputJson: { category: 'FALSE_MISSING_AUTH', pa_proof_found: 'PA-HYG-902145', confidence: 0.98 },
      },
      model: {
        key: 'model',
        title: 'Gemini 4 ZDR',
        subtitle: 'Chat Model (store: false)',
        latency: '210ms',
        inputJson: { model: 'gemini-4-hydrogen', store: false, ndpa_mode: true },
        outputJson: { structured_intent: 'FALSE_MISSING_PA_REBUTTAL', pii_retained: false },
      },
      memory: {
        key: 'memory',
        title: 'HMO Tariff Vault',
        subtitle: 'PostgreSQL + pgvector',
        latency: '12ms',
        inputJson: { contract: 'StJude_Hygeia_2026', code: 'OBS-CS-01' },
        outputJson: { agreed_tariff_kobo: 65000000, pa_code: 'PA-HYG-902145' },
      },
      tool: {
        key: 'tool',
        title: 'NHIA SLA & Bank',
        subtitle: 'Verification Tools',
        latency: '64ms',
        inputJson: { pa_requested: '08:14 WAT', sla_window_min: 60 },
        outputJson: { proof_valid: true, bank_credit_kobo: 0 },
      },
      branch: {
        key: 'branch',
        title: 'Integer Kobo IF',
        subtitle: 'Variance > ₦0 & Proof?',
        latency: '4ms',
        inputJson: { expected_kobo: 65000000, settled_kobo: 0 },
        outputJson: { variance_kobo: 65000000, route: 'TRUE -> AUTO_APPEAL' },
      },
      actionTop: {
        key: 'actionTop',
        title: 'Auto-Send PA Appeal',
        subtitle: 'Hygeia Claims + NHIA CC',
        latency: '85ms',
        inputJson: { to: 'claims.appeals@hygeiahmo.ng', proof: 'PA-HYG-902145' },
        outputJson: { status: 'APPEAL_DISPATCHED', disputed_naira: 650000 },
      },
      actionBottom: {
        key: 'actionBottom',
        title: 'Bank Credit Split',
        subtitle: '15% Fee on Verified Cash',
        latency: '52ms',
        inputJson: { recovered_kobo: 65000000, fee_bps: 1500 },
        outputJson: { client_net_naira: 552500, recoupos_fee_naira: 97500 },
      },
    },
  },
  {
    id: 'wholesale_trade',
    label: 'Wholesale Shield',
    color: '#f59e0b',
    icon: <ShoppingBag className="h-3.5 w-3.5" />,
    nodes: {
      trigger: {
        key: 'trigger',
        title: 'WhatsApp Alert Drop',
        subtitle: 'OPay Screenshot Trigger',
        latency: '29ms',
        inputJson: { sender: 'Chidi Nwosu', claimed_naira: 1950000, ref: 'FAKE-99210' },
        outputJson: { urgency_signal: true, note: 'Oga release cement truck urgent' },
      },
      agent: {
        key: 'agent',
        title: 'Fake-Alert AI Agent',
        subtitle: 'Trade Credit Guardian',
        latency: '195ms',
        inputJson: { invoice: 'INV-88509', claimed_bank: 'OPay' },
        outputJson: { verdict: 'SUSPECTED_FAKE_ALERT', risk_score: 97 },
      },
      model: {
        key: 'model',
        title: 'Gemini 4 ZDR',
        subtitle: 'Pidgin & OCR Model',
        latency: '140ms',
        inputJson: { language: 'Nigerian Pidgin + EN', store: false },
        outputJson: { extracted_ref: 'FAKE-99210', extracted_amount: 1950000 },
      },
      memory: {
        key: 'memory',
        title: 'Credit Ledger',
        subtitle: 'PostgreSQL Kobo Store',
        latency: '9ms',
        inputJson: { retailer: 'Chidi & Sons', credit_limit_naira: 5000000 },
        outputJson: { overdue_naira: 3400000, status: 'OVER_LIMIT' },
      },
      tool: {
        key: 'tool',
        title: 'Mono / NIP Feed',
        subtitle: 'Real Bank Credit Check',
        latency: '112ms',
        inputJson: { session_id: 'FAKE-99210', lookback_mins: 45 },
        outputJson: { bank_verified: false, matching_credits: 0 },
      },
      branch: {
        key: 'branch',
        title: 'Bank Verified IF',
        subtitle: 'Credit Found on NIP?',
        latency: '3ms',
        inputJson: { bank_verified: false, risk_score: 97 },
        outputJson: { route: 'FALSE -> FREEZE_DISPATCH' },
      },
      actionTop: {
        key: 'actionTop',
        title: 'Hold Truck Dispatch',
        subtitle: 'Alert Warehouse + Boss',
        latency: '44ms',
        inputJson: { action: 'FREEZE_RELEASE', goods: '450 Cases + Cement' },
        outputJson: { saved_naira: 1950000, warehouse_notified: true },
      },
      actionBottom: {
        key: 'actionBottom',
        title: 'Send Virtual Acct',
        subtitle: 'Paystack Instant Clear',
        latency: '61ms',
        inputJson: { retailer: 'Chidi Nwosu', amount_due_naira: 1950000 },
        outputJson: { virtual_acct: 'WEMA-9940128810', auto_reconcile: true },
      },
    },
  },
  {
    id: 'logistics_ports',
    label: 'Apapa Deposits',
    color: '#60a5fa',
    icon: <Ship className="h-3.5 w-3.5" />,
    nodes: {
      trigger: {
        key: 'trigger',
        title: 'Driver EIR Photo',
        subtitle: 'Empty Return Trigger',
        latency: '45ms',
        inputJson: { depot: 'Lilypond Empty Bay', boxes: '2x 40ft MSC', ref: 'MSCU-5519204' },
        outputJson: { eir_stamped: true, damage_free: true },
      },
      agent: {
        key: 'agent',
        title: 'Port Refund Agent',
        subtitle: 'Deposit & Diesel Auditor',
        latency: '260ms',
        inputJson: { shipping_line: 'MSC Nigeria', days_post_eir: 90 },
        outputJson: { recoverable_naira: 2400000, bundle_complete: true },
      },
      model: {
        key: 'model',
        title: 'Gemini 4 ZDR',
        subtitle: 'TDO / EIR Vision Model',
        latency: '185ms',
        inputJson: { doc_types: 'BL + TDO + EIR', store: false },
        outputJson: { container_numbers_verified: true, clean_return: true },
      },
      memory: {
        key: 'memory',
        title: 'Route & Deposit DB',
        subtitle: 'Diesel Benchmarks',
        latency: '11ms',
        inputJson: { route: 'Lagos-Kano 30T', norm_litres: 980 },
        outputJson: { deposit_per_box_naira: 1200000, diesel_ceiling_naira: 1029000 },
      },
      tool: {
        key: 'tool',
        title: 'Shipping Desk Mail',
        subtitle: 'Refund Tracker Tool',
        latency: '74ms',
        inputJson: { desk: 'refunds.apapa@msc.example.com' },
        outputJson: { sla_days: 7, indemnity_attached: true },
      },
      branch: {
        key: 'branch',
        title: 'Docs Verified IF',
        subtitle: 'EIR + TDO Complete?',
        latency: '3ms',
        inputJson: { eir: true, tdo: true, bl: true },
        outputJson: { route: 'TRUE -> SUBMIT_REFUND_PACK' },
      },
      actionTop: {
        key: 'actionTop',
        title: 'File Refund Dossier',
        subtitle: 'Auto-Chase Every 5d',
        latency: '92ms',
        inputJson: { claim_naira: 2400000, shipping_line: 'MSC Nigeria' },
        outputJson: { status: 'DOSSIER_SENT', ticket: 'MSC-NG-44901' },
      },
      actionBottom: {
        key: 'actionBottom',
        title: 'Confirm Refund Wire',
        subtitle: '18% Outcome Cut',
        latency: '48ms',
        inputJson: { recovered_naira: 2400000, fee_pct: 18 },
        outputJson: { client_keeps_naira: 1968000, fee_naira: 432000 },
      },
    },
  },
  {
    id: 'estates_facilities',
    label: 'Estate Audits',
    color: '#a78bfa',
    icon: <Building2 className="h-3.5 w-3.5" />,
    nodes: {
      trigger: {
        key: 'trigger',
        title: 'Quote / Levy Intake',
        subtitle: 'EXCO Email & WhatsApp',
        latency: '31ms',
        inputJson: { estate: 'Emerald Palms Lekki', vendor: 'PrimeGen', quote_naira: 920000 },
        outputJson: { asset: '500kVA Perkins Major Service', ref: 'QT-GEN-882' },
      },
      agent: {
        key: 'agent',
        title: 'Facility Audit Agent',
        subtitle: 'Benchmark & Arrears AI',
        latency: '215ms',
        inputJson: { quote_naira: 920000, area: 'Lekki Phase 1' },
        outputJson: { overbill_pct: 89, savings_naira: 435000 },
      },
      model: {
        key: 'model',
        title: 'Gemini 4 ZDR',
        subtitle: 'Quote Line Extractor',
        latency: '150ms',
        inputJson: { pdf_pages: 3, store: false },
        outputJson: { parts_inflated: true, labor_inflated: true },
      },
      memory: {
        key: 'memory',
        title: 'Cross-Estate Graph',
        subtitle: '14 Lekki Benchmarks',
        latency: '10ms',
        inputJson: { service: 'FAC-GEN-500KVA', zone: 'Lekki' },
        outputJson: { median_price_naira: 485000 },
      },
      tool: {
        key: 'tool',
        title: 'Virtual Acct + Meter',
        subtitle: 'Resident Billing Tool',
        latency: '58ms',
        inputJson: { band_a_tariff: true, diesel_split: true },
        outputJson: { collection_rate_target: '92%' },
      },
      branch: {
        key: 'branch',
        title: 'Benchmark Cap IF',
        subtitle: 'Quote > Median +15%?',
        latency: '2ms',
        inputJson: { billed_naira: 920000, cap_naira: 485000 },
        outputJson: { route: 'TRUE -> COUNTER_OFFER' },
      },
      actionTop: {
        key: 'actionTop',
        title: 'Flag Inflated Quote',
        subtitle: 'Counter at ₦485k Cap',
        latency: '66ms',
        inputJson: { vendor: 'PrimeGen', counter_offer_naira: 485000 },
        outputJson: { estate_saved_naira: 435000, exco_notified: true },
      },
      actionBottom: {
        key: 'actionBottom',
        title: 'Collect Unit Arrears',
        subtitle: '5% Arrears Fee',
        latency: '49ms',
        inputJson: { unpaid_units: 12, arrears_naira: 950000 },
        outputJson: { virtual_links_sent: 12, fake_alerts_blocked: 1 },
      },
    },
  },
  {
    id: 'credit_mfb',
    label: 'MFB Ethical NPL',
    color: '#f472b6',
    icon: <CreditCard className="h-3.5 w-3.5" />,
    nodes: {
      trigger: {
        key: 'trigger',
        title: 'Overdue Loan Event',
        subtitle: '30+ DPD Schedule',
        latency: '24ms',
        inputJson: { loan_id: 'LN-FCT-99201', borrower: 'Sadiq Abdullahi', dpd: 54 },
        outputJson: { overdue_naira: 850000, language: 'Hausa / Pidgin / EN' },
      },
      agent: {
        key: 'agent',
        title: 'Ethical Recovery AI',
        subtitle: 'Multilingual Negotiator',
        latency: '240ms',
        inputJson: { borrower: 'Sadiq Abdullahi', overdue_naira: 850000 },
        outputJson: { offer: '2-part weekly split', tone: 'Empathetic & Compliant' },
      },
      model: {
        key: 'model',
        title: 'Gemini 4 ZDR',
        subtitle: '5-Language Agent',
        latency: '165ms',
        inputJson: { languages: 'EN/Pidgin/YO/IG/HA', store: false },
        outputJson: { draft_ready: true },
      },
      memory: {
        key: 'memory',
        title: 'FCCPC Rulebook',
        subtitle: 'Hardcoded Guardrails',
        latency: '5ms',
        inputJson: { wat_window: '08:00-20:00', phonebook_shaming: false },
        outputJson: { fccpc_compliant: true, violations: 0 },
      },
      tool: {
        key: 'tool',
        title: 'Paystack Virtual',
        subtitle: 'Instant Split Account',
        latency: '71ms',
        inputJson: { loan_id: 'LN-FCT-99201' },
        outputJson: { account_ready: true, auto_reconcile: true },
      },
      branch: {
        key: 'branch',
        title: 'FCCPC Gate IF',
        subtitle: '08–20 WAT & Clean?',
        latency: '2ms',
        inputJson: { wat_hour: 11, abusive_terms: 0 },
        outputJson: { route: 'TRUE -> SEND_WHATSAPP' },
      },
      actionTop: {
        key: 'actionTop',
        title: 'Send Split Offer',
        subtitle: 'Respectful WhatsApp',
        latency: '53ms',
        inputJson: { channel: 'WhatsApp Cloud', reply_to_accept: 'YES' },
        outputJson: { delivered: true, borrower_replied: 'YES' },
      },
      actionBottom: {
        key: 'actionBottom',
        title: 'Log NPL Recovery',
        subtitle: '14% Success Fee',
        latency: '40ms',
        inputJson: { recovered_naira: 850000, fee_pct: 14 },
        outputJson: { bank_net_naira: 731000, fee_naira: 119000 },
      },
    },
  },
];

const EXECUTION_ORDER: readonly NodeKey[] = [
  'trigger',
  'agent',
  'model',
  'memory',
  'tool',
  'branch',
  'actionTop',
  'actionBottom',
];

/**
 * n8n.io-Style Interactive Dot-Grid AI Workflow Canvas:
 * - Tabbed 5-industry workflow switcher
 * - Connected Trigger -> AI Agent (with 3 hanging Model/Memory/Tool sub-nodes) -> IF Branch -> Dual Action Nodes
 * - Real sequential "Execute Workflow" wave animation
 * - Clickable nodes opening a live JSON Input/Output Inspector
 * - Canvas zoom controls
 */
export function N8nWorkflowCanvas() {
  const [presetIdx, setPresetIdx] = useState(0);
  const [selectedNode, setSelectedNode] = useState<NodeKey>('agent');
  const [executingStep, setExecutingStep] = useState<number>(EXECUTION_ORDER.length);
  const [isRunning, setIsRunning] = useState(false);
  const [zoom, setZoom] = useState(100);

  const preset = WORKFLOW_PRESETS[presetIdx];
  const inspected = preset.nodes[selectedNode];

  function handleRunWorkflow() {
    if (isRunning) return;
    setIsRunning(true);
    setExecutingStep(0);

    EXECUTION_ORDER.forEach((_, idx) => {
      setTimeout(() => {
        setExecutingStep(idx + 1);
        setSelectedNode(EXECUTION_ORDER[idx]);
        if (idx === EXECUTION_ORDER.length - 1) {
          setIsRunning(false);
        }
      }, (idx + 1) * 280);
    });
  }

  function isNodeDone(key: NodeKey): boolean {
    return EXECUTION_ORDER.indexOf(key) < executingStep;
  }

  function isNodeActiveNow(key: NodeKey): boolean {
    return isRunning && EXECUTION_ORDER[executingStep - 1] === key;
  }

  function nodeRingClass(key: NodeKey): string {
    if (selectedNode === key) {
      return 'border-sky-400 bg-white ring-4 ring-sky-100 shadow-[0_12px_28px_-10px_rgba(14,165,233,0.35)]';
    }
    if (isNodeActiveNow(key)) {
      return 'border-sky-400 bg-sky-50/70 ring-4 ring-sky-200/70';
    }
    return 'border-slate-200/90 bg-white/95 hover:border-sky-300 hover:shadow-md';
  }

  return (
    <div
      id="workflow-canvas"
      className="scroll-mt-24 overflow-hidden rounded-[30px] border border-slate-200/85 bg-white/95 shadow-[0_28px_70px_-26px_rgba(14,165,233,0.28)]"
    >
      {/* n8n-Style Top Toolbar: Industry Tabs + Zoom + Execute Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/75 bg-slate-50/75 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-1">
          {WORKFLOW_PRESETS.map((wf, idx) => {
            const active = idx === presetIdx;
            return (
              <button
                key={wf.id}
                type="button"
                onClick={() => {
                  setPresetIdx(idx);
                  setSelectedNode('agent');
                  setExecutingStep(EXECUTION_ORDER.length);
                }}
                className={`relative inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition ${
                  active ? 'text-sky-700' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="n8n-workflow-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className="absolute inset-0 -z-10 rounded-xl bg-white shadow-sm ring-1 ring-sky-200/80"
                  />
                )}
                <span style={{ color: wf.color }}>{wf.icon}</span>
                {wf.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {/* Zoom Controls */}
          <div className="hidden items-center rounded-xl border border-slate-200 bg-white px-1 py-0.5 text-[11px] text-slate-500 sm:inline-flex">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(85, z - 5))}
              className="rounded-lg p-1 hover:bg-slate-100"
              aria-label="Zoom out"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="w-10 text-center font-mono text-[10px] font-semibold">{zoom}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(108, z + 5))}
              className="rounded-lg p-1 hover:bg-slate-100"
              aria-label="Zoom in"
            >
              <Plus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(100)}
              className="rounded-lg p-1 hover:bg-slate-100"
              aria-label="Reset zoom"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleRunWorkflow}
            disabled={isRunning}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-400 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500 active:scale-95 disabled:opacity-60"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            {isRunning ? 'Executing Nodes...' : 'Execute Workflow'}
          </button>
        </div>
      </div>

      {/* Interactive Dot-Grid Node-Graph Canvas */}
      <div
        className="relative overflow-x-auto px-5 py-8 sm:px-8"
        style={{
          backgroundColor: '#f8fbff',
          backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        <div
          style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
          className="mx-auto min-w-[820px] max-w-[960px] transition-transform duration-200"
        >
          {/* Main Horizontal Workflow Track */}
          <div className="relative grid grid-cols-12 items-center gap-4">
            {/* SVG Connecting Bezier Wires Behind Nodes */}
            <svg
              viewBox="0 0 960 220"
              className="pointer-events-none absolute inset-0 h-full w-full"
              fill="none"
            >
              {/* Trigger -> AI Agent */}
              <path d="M 195 72 L 265 72" stroke="#bae6fd" strokeWidth="2.5" />
              <motion.path
                d="M 195 72 L 265 72"
                stroke="#0ea5e9"
                strokeWidth="2.5"
                strokeDasharray="10 26"
                animate={{ strokeDashoffset: [36, 0] }}
                transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
              />

              {/* AI Agent -> IF Branch */}
              <path d="M 495 72 L 560 72" stroke="#bae6fd" strokeWidth="2.5" />
              <motion.path
                d="M 495 72 L 560 72"
                stroke="#0ea5e9"
                strokeWidth="2.5"
                strokeDasharray="10 26"
                animate={{ strokeDashoffset: [36, 0] }}
                transition={{ duration: 1.1, repeat: Infinity, ease: 'linear', delay: 0.2 }}
              />

              {/* IF Branch -> Top Action (TRUE) */}
              <path d="M 700 62 C 735 62, 735 34, 770 34" stroke="#bae6fd" strokeWidth="2.5" />
              <motion.path
                d="M 700 62 C 735 62, 735 34, 770 34"
                stroke="#0ea5e9"
                strokeWidth="2.5"
                strokeDasharray="12 36"
                animate={{ strokeDashoffset: [48, 0] }}
                transition={{ duration: 1.3, repeat: Infinity, ease: 'linear', delay: 0.4 }}
              />

              {/* IF Branch -> Bottom Action (SETTLE) */}
              <path d="M 700 84 C 735 84, 735 128, 770 128" stroke="#bae6fd" strokeWidth="2.5" />
              <motion.path
                d="M 700 84 C 735 84, 735 128, 770 128"
                stroke="#38bdf8"
                strokeWidth="2.5"
                strokeDasharray="12 36"
                animate={{ strokeDashoffset: [48, 0] }}
                transition={{ duration: 1.3, repeat: Infinity, ease: 'linear', delay: 0.55 }}
              />

              {/* Dashed Vertical Stems to 3 Hanging Sub-Nodes under AI Agent */}
              <path d="M 325 112 L 325 158" stroke="#7dd3fc" strokeWidth="2" strokeDasharray="4 4" />
              <path d="M 380 112 L 380 158" stroke="#7dd3fc" strokeWidth="2" strokeDasharray="4 4" />
              <path d="M 435 112 L 435 158" stroke="#7dd3fc" strokeWidth="2" strokeDasharray="4 4" />
            </svg>

            {/* NODE 1: TRIGGER (col-span-3) */}
            <div className="relative z-10 col-span-3 self-start pt-4">
              <button
                type="button"
                onClick={() => setSelectedNode('trigger')}
                className={`relative w-full rounded-2xl border p-3.5 text-left transition ${nodeRingClass('trigger')}`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-500">
                    <MessageSquare className="h-4 w-4" />
                  </span>
                  {isNodeDone('trigger') && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-sky-50 px-2 py-0.5 font-mono text-[9px] font-bold text-sky-600">
                      <Check className="h-2.5 w-2.5" /> {preset.nodes.trigger.latency}
                    </span>
                  )}
                </div>
                <div className="mt-2.5 text-xs font-bold text-slate-900">
                  {preset.nodes.trigger.title}
                </div>
                <div className="text-[10px] text-slate-400">{preset.nodes.trigger.subtitle}</div>
                <span className="absolute -right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-sky-400 bg-white" />
              </button>
            </div>

            {/* NODE 2: AI AGENT CORE + 3 ATTACHED SUB-NODES (col-span-4) */}
            <div className="relative z-10 col-span-4 space-y-6 pt-4">
              <button
                type="button"
                onClick={() => setSelectedNode('agent')}
                className={`relative w-full rounded-2xl border p-4 text-left transition ${nodeRingClass('agent')}`}
              >
                <span className="absolute -left-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-sky-400 bg-white" />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-400 text-white shadow-sm shadow-sky-200">
                      <Bot className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        {preset.nodes.agent.title}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {preset.nodes.agent.subtitle}
                      </div>
                    </div>
                  </div>
                  {isNodeDone('agent') && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-sky-50 px-2 py-0.5 font-mono text-[9px] font-bold text-sky-600">
                      <Check className="h-2.5 w-2.5" /> {preset.nodes.agent.latency}
                    </span>
                  )}
                </div>
                <span className="absolute -right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-sky-400 bg-white" />
              </button>

              {/* 3 Iconic n8n Bottom Sub-Nodes (Model / Memory / Tool) */}
              <div className="grid grid-cols-3 gap-2 pt-2">
                {(
                  [
                    { key: 'model' as const, role: 'Model', icon: Cpu },
                    { key: 'memory' as const, role: 'Memory', icon: Database },
                    { key: 'tool' as const, role: 'Tool', icon: Wrench },
                  ] as const
                ).map((sub) => {
                  const SubIcon = sub.icon;
                  const spec = preset.nodes[sub.key];
                  return (
                    <button
                      key={sub.key}
                      type="button"
                      onClick={() => setSelectedNode(sub.key)}
                      className={`flex flex-col items-center rounded-2xl border px-2 py-2.5 text-center transition ${nodeRingClass(sub.key)}`}
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-50 text-sky-600 ring-1 ring-sky-200/70">
                        <SubIcon className="h-3.5 w-3.5" />
                      </span>
                      <span className="mt-1.5 text-[10px] font-bold leading-tight text-slate-800">
                        {spec.title}
                      </span>
                      <span className="text-[9px] font-medium text-slate-400">{sub.role}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* NODE 3: DETERMINISTIC IF BRANCH (col-span-2) */}
            <div className="relative z-10 col-span-2 self-start pt-4">
              <button
                type="button"
                onClick={() => setSelectedNode('branch')}
                className={`relative w-full rounded-2xl border p-3.5 text-left transition ${nodeRingClass('branch')}`}
              >
                <span className="absolute -left-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-sky-400 bg-white" />
                <div className="flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-500">
                    <GitBranch className="h-4 w-4" />
                  </span>
                  {isNodeDone('branch') && (
                    <span className="font-mono text-[9px] font-bold text-sky-600">
                      {preset.nodes.branch.latency}
                    </span>
                  )}
                </div>
                <div className="mt-2 text-xs font-bold text-slate-900">
                  {preset.nodes.branch.title}
                </div>
                <div className="text-[10px] text-slate-400">{preset.nodes.branch.subtitle}</div>
              </button>
            </div>

            {/* NODE 4 & 5: DUAL OUTPUT ACTION NODES (col-span-3) */}
            <div className="relative z-10 col-span-3 space-y-3 self-start">
              <button
                type="button"
                onClick={() => setSelectedNode('actionTop')}
                className={`relative w-full rounded-2xl border p-3 text-left transition ${nodeRingClass('actionTop')}`}
              >
                <span className="absolute -left-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-sky-400 bg-white" />
                <div className="flex items-center justify-between">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
                    <ShieldAlert className="h-3.5 w-3.5" />
                  </span>
                  {isNodeDone('actionTop') && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-sky-50 px-2 py-0.5 font-mono text-[9px] font-bold text-sky-600">
                      <Check className="h-2.5 w-2.5" /> Done
                    </span>
                  )}
                </div>
                <div className="mt-2 text-xs font-bold text-slate-900">
                  {preset.nodes.actionTop.title}
                </div>
                <div className="text-[10px] text-slate-400">{preset.nodes.actionTop.subtitle}</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedNode('actionBottom')}
                className={`relative w-full rounded-2xl border p-3 text-left transition ${nodeRingClass('actionBottom')}`}
              >
                <span className="absolute -left-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-sky-400 bg-white" />
                <div className="flex items-center justify-between">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                    <Landmark className="h-3.5 w-3.5" />
                  </span>
                  {isNodeDone('actionBottom') && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-sky-50 px-2 py-0.5 font-mono text-[9px] font-bold text-sky-600">
                      <Check className="h-2.5 w-2.5" /> Settled
                    </span>
                  )}
                </div>
                <div className="mt-2 text-xs font-bold text-slate-900">
                  {preset.nodes.actionBottom.title}
                </div>
                <div className="text-[10px] text-slate-400">
                  {preset.nodes.actionBottom.subtitle}
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* n8n-Style Clickable Node Execution Inspector Drawer (Live JSON Input -> Output) */}
      <div className="border-t border-slate-200/80 bg-white px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-sky-50 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-sky-700 ring-1 ring-sky-200/70">
              Node Inspector
            </span>
            <span className="text-xs font-bold text-slate-900">{inspected.title}</span>
            <span className="text-[11px] text-slate-400">· Click any node above to inspect</span>
          </div>
          <span className="font-mono text-[11px] font-semibold text-sky-600">
            Execution: {inspected.latency}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${preset.id}-${selectedNode}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="grid grid-cols-1 gap-3 md:grid-cols-2"
          >
            <div className="rounded-xl border border-slate-100 bg-slate-50/90 p-3">
              <div className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                INPUT PAYLOAD
              </div>
              <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-700">
                {JSON.stringify(inspected.inputJson, null, 2)}
              </pre>
            </div>
            <div className="rounded-xl border border-sky-100 bg-sky-50/40 p-3">
              <div className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-600">
                OUTPUT PAYLOAD (VERIFIED)
              </div>
              <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-800">
                {JSON.stringify(inspected.outputJson, null, 2)}
              </pre>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
