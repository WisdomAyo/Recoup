'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bot,
  Building2,
  Check,
  CreditCard,
  GitBranch,
  HeartPulse,
  Loader2,
  Maximize2,
  Minus,
  Move,
  Play,
  Plus,
  RotateCcw,
  Ship,
  ShoppingBag,
  X,
  Zap,
} from 'lucide-react';
import type { IndustryPackId } from '@/lib/api-client';
import { BrandLogo, type BrandKey } from './BrandLogos';

type NodeId =
  | 'trigger'
  | 'agent'
  | 'model'
  | 'memory'
  | 'tool'
  | 'branch'
  | 'actionTop'
  | 'actionBottom';

interface NodePos {
  x: number;
  y: number;
}

interface NodeGeometry {
  w: number;
  h: number;
  kind: 'trigger' | 'agent' | 'subnode' | 'branch' | 'action';
}

const NODE_GEOMETRY: Record<NodeId, NodeGeometry> = {
  trigger: { w: 108, h: 108, kind: 'trigger' },
  agent: { w: 260, h: 108, kind: 'agent' },
  model: { w: 82, h: 82, kind: 'subnode' },
  memory: { w: 82, h: 82, kind: 'subnode' },
  tool: { w: 82, h: 82, kind: 'subnode' },
  branch: { w: 108, h: 108, kind: 'branch' },
  actionTop: { w: 108, h: 108, kind: 'action' },
  actionBottom: { w: 108, h: 108, kind: 'action' },
};

const DEFAULT_POSITIONS: Record<NodeId, NodePos> = {
  trigger: { x: 52, y: 118 },
  agent: { x: 258, y: 118 },
  model: { x: 236, y: 312 },
  memory: { x: 347, y: 312 },
  tool: { x: 458, y: 312 },
  branch: { x: 616, y: 118 },
  actionTop: { x: 836, y: 40 },
  actionBottom: { x: 836, y: 204 },
};

interface WorkflowNodeMeta {
  id: NodeId;
  title: string;
  subtitle: string;
  brand?: BrandKey;
  latency: string;
  itemsLabel: string;
  parameters: Record<string, string | number | boolean>;
  inputJson: Record<string, string | number | boolean>;
  outputJson: Record<string, string | number | boolean>;
}

interface WorkflowPreset {
  id: IndustryPackId;
  label: string;
  outcomePill: string;
  accent: string;
  tabIcon: React.ReactNode;
  nodes: Record<NodeId, WorkflowNodeMeta>;
}

const WORKFLOW_PRESETS: readonly WorkflowPreset[] = [
  {
    id: 'healthcare_hmo',
    label: 'Hospital HMO',
    outcomePill: '+₦650,000 Recovered',
    accent: '#38bdf8',
    tabIcon: <HeartPulse className="h-3.5 w-3.5" />,
    nodes: {
      trigger: {
        id: 'trigger',
        title: 'HMO PDF Trigger',
        subtitle: 'Remittance + WhatsApp',
        brand: 'pdf',
        latency: '38ms',
        itemsLabel: '1 batch',
        parameters: { source: 'claims@hospital.ng', format: 'PDF + Excel', auto_parse: true },
        inputJson: { file: 'Hygeia_Nov_Remittance.pdf', total_rows: 200 },
        outputJson: { enrollee_ref: 'HYG/2026/00912', billed_kobo: 65000000, paid_kobo: 0 },
      },
      agent: {
        id: 'agent',
        title: 'RecoupOS AI Agent',
        subtitle: 'Forensic Claim Auditor',
        latency: '290ms',
        itemsLabel: '1 claim',
        parameters: { mode: 'autonomous_reconcile', hitl_threshold: 0.88, ndpa_zdr: true },
        inputJson: { denial: 'Missing PA code on sheet', patient: 'Mrs. Folake Adeyemi' },
        outputJson: { verdict: 'FALSE_MISSING_AUTH', pa_code: 'PA-HYG-902145', confidence: 0.98 },
      },
      model: {
        id: 'model',
        title: 'Gemini 4',
        subtitle: 'Chat Model',
        brand: 'gemini',
        latency: '210ms',
        itemsLabel: 'ZDR',
        parameters: { model: 'gemini-4-hydrogen', store: false, temperature: 0.0 },
        inputJson: { mime_type: 'application/pdf', ndpa_redaction: true },
        outputJson: { extracted_intent: 'FALSE_MISSING_PA', retained_on_server: false },
      },
      memory: {
        id: 'memory',
        title: 'PostgreSQL',
        subtitle: 'Tariff Memory',
        brand: 'postgres',
        latency: '11ms',
        itemsLabel: 'pgvector',
        parameters: { table: 'tariff_items + evidence_artifacts', math: 'BIGINT kobo' },
        inputJson: { contract: 'StJude_Hygeia_2026', tariff_code: 'OBS-CS-01' },
        outputJson: { agreed_kobo: 65000000, whatsapp_pa_proof: 'PA-HYG-902145' },
      },
      tool: {
        id: 'tool',
        title: 'NHIA SLA',
        subtitle: 'Proof Tool',
        brand: 'nhia',
        latency: '54ms',
        itemsLabel: '60m SLA',
        parameters: { nhia_rule: '1-Hour PA Authorization Standard' },
        inputJson: { requested_at: '08:14 WAT', issued_at: '08:42 WAT' },
        outputJson: { valid_pa_proof: true, eligible_for_appeal: true },
      },
      branch: {
        id: 'branch',
        title: 'Kobo Variance IF',
        subtitle: 'Leak > ₦0?',
        latency: '3ms',
        itemsLabel: 'true',
        parameters: { condition: 'expected_kobo - settled_kobo > 0 && has_proof' },
        inputJson: { expected_kobo: 65000000, settled_kobo: 0 },
        outputJson: { variance_kobo: 65000000, branch: 'true' },
      },
      actionTop: {
        id: 'actionTop',
        title: 'Postmark Appeal',
        subtitle: 'Hygeia + NHIA CC',
        brand: 'postmark',
        latency: '84ms',
        itemsLabel: 'sent',
        parameters: { to: 'claims.appeals@hygeiahmo.ng', attach_pa_screenshot: true },
        inputJson: { disputed_naira: 650000, proof: 'PA-HYG-902145' },
        outputJson: { email_id: 'pm_992018', sla_followup_days: 7 },
      },
      actionBottom: {
        id: 'actionBottom',
        title: 'Paystack Split',
        subtitle: '15% Fee on Credit',
        brand: 'paystack',
        latency: '49ms',
        itemsLabel: 'settled',
        parameters: { trigger: 'verified_bank_credit', outcome_fee_bps: 1500 },
        inputJson: { recovered_naira: 650000, upfront_cost: 0 },
        outputJson: { hospital_net_naira: 552500, recoupos_fee_naira: 97500 },
      },
    },
  },
  {
    id: 'wholesale_trade',
    label: 'Wholesale Shield',
    outcomePill: '₦1.95M Fake Alert Blocked',
    accent: '#f59e0b',
    tabIcon: <ShoppingBag className="h-3.5 w-3.5" />,
    nodes: {
      trigger: {
        id: 'trigger',
        title: 'WhatsApp Trigger',
        subtitle: 'Buyer OPay Alert',
        brand: 'whatsapp',
        latency: '26ms',
        itemsLabel: '1 msg',
        parameters: { webhook: '/api/v1/webhooks/whatsapp', media: 'screenshot + voice' },
        inputJson: { sender: 'Chidi Nwosu', claimed_naira: 1950000, ref: 'FAKE-99210' },
        outputJson: { invoice: 'INV-88509', urgency_flag: true },
      },
      agent: {
        id: 'agent',
        title: 'Fake-Alert Agent',
        subtitle: 'Trade Credit Shield',
        latency: '198ms',
        itemsLabel: '1 alert',
        parameters: { mode: 'bank_cross_verify', block_threshold: 80 },
        inputJson: { ref: 'FAKE-99210', claimed_bank: 'OPay', amount_naira: 1950000 },
        outputJson: { verdict: 'SUSPECTED_FAKE_ALERT', risk_score: 97 },
      },
      model: {
        id: 'model',
        title: 'Gemini 4',
        subtitle: 'Pidgin OCR',
        brand: 'gemini',
        latency: '142ms',
        itemsLabel: 'ZDR',
        parameters: { model: 'gemini-4-hydrogen', languages: 'EN + Nigerian Pidgin' },
        inputJson: { transcript: 'Oga release cement truck urgent network bad' },
        outputJson: { social_engineering_urgency: true, ref: 'FAKE-99210' },
      },
      memory: {
        id: 'memory',
        title: 'PostgreSQL',
        subtitle: 'Credit Ledger',
        brand: 'postgres',
        latency: '8ms',
        itemsLabel: 'kobo',
        parameters: { table: 'obligations + counterparties' },
        inputJson: { retailer: 'Chidi & Sons', credit_limit_naira: 5000000 },
        outputJson: { overdue_naira: 3400000, reliability_score: 41 },
      },
      tool: {
        id: 'tool',
        title: 'Mono Bank',
        subtitle: 'Live NIP Feed',
        brand: 'mono',
        latency: '108ms',
        itemsLabel: '0 hits',
        parameters: { mode: 'read_only_credit_verify', window_mins: 45 },
        inputJson: { session_id: 'FAKE-99210', amount_kobo: 195000000 },
        outputJson: { bank_verified: false, credits_found: 0 },
      },
      branch: {
        id: 'branch',
        title: 'Bank Credit IF',
        subtitle: 'Verified on NIP?',
        latency: '2ms',
        itemsLabel: 'false',
        parameters: { condition: 'mono.bank_verified === true' },
        inputJson: { bank_verified: false, risk_score: 97 },
        outputJson: { branch: 'false -> HOLD_DISPATCH' },
      },
      actionTop: {
        id: 'actionTop',
        title: 'WhatsApp Hold',
        subtitle: 'Freeze Warehouse',
        brand: 'whatsapp',
        latency: '41ms',
        itemsLabel: 'blocked',
        parameters: { notify: 'Warehouse Manager + MD', action: 'HOLD_GOODS' },
        inputJson: { invoice: 'INV-88509', saved_naira: 1950000 },
        outputJson: { truck_held: true, loss_prevented_naira: 1950000 },
      },
      actionBottom: {
        id: 'actionBottom',
        title: 'Moniepoint VA',
        subtitle: 'Send Instant Acct',
        brand: 'moniepoint',
        latency: '58ms',
        itemsLabel: 'sent',
        parameters: { generate_virtual_account: true, auto_clear_on_credit: true },
        inputJson: { retailer: 'Chidi Nwosu', due_naira: 1950000 },
        outputJson: { virtual_acct: '8109224410', status: 'AWAITING_REAL_CREDIT' },
      },
    },
  },
  {
    id: 'logistics_ports',
    label: 'Apapa Deposits',
    outcomePill: '+₦2.40M Deposit Unlocked',
    accent: '#60a5fa',
    tabIcon: <Ship className="h-3.5 w-3.5" />,
    nodes: {
      trigger: {
        id: 'trigger',
        title: 'Excel + EIR Drop',
        subtitle: 'Empty Box Returned',
        brand: 'excel',
        latency: '34ms',
        itemsLabel: '2 boxes',
        parameters: { depot: 'Lilypond / Tin Can', docs: 'BL + TDO + EIR' },
        inputJson: { container: 'MSCU-5519204', qty: '2x 40ft', deposit_naira: 2400000 },
        outputJson: { eir_stamped: true, days_unrefunded: 90 },
      },
      agent: {
        id: 'agent',
        title: 'Port Refund Agent',
        subtitle: 'Deposit & Diesel AI',
        latency: '255ms',
        itemsLabel: '1 claim',
        parameters: { check_eir_stamp: true, diesel_norm_audit: true },
        inputJson: { shipping_line: 'Maersk / MSC', deposit_kobo: 240000000 },
        outputJson: { bundle_complete: true, refundable_naira: 2400000 },
      },
      model: {
        id: 'model',
        title: 'Gemini 4',
        subtitle: 'EIR Vision',
        brand: 'gemini',
        latency: '180ms',
        itemsLabel: 'ZDR',
        parameters: { model: 'gemini-4-hydrogen', store: false },
        inputJson: { scan: 'Stamped_Empty_Return_EIR.jpg' },
        outputJson: { gate_in_verified: true, container_damage: 'NONE' },
      },
      memory: {
        id: 'memory',
        title: 'PostgreSQL',
        subtitle: 'Route Norms',
        brand: 'postgres',
        latency: '10ms',
        itemsLabel: 'rules',
        parameters: { table: 'rule_items (diesel & detention)' },
        inputJson: { route: 'Lagos-Kano 30T', norm_litres: 980 },
        outputJson: { deposit_per_box: 1200000, detention_per_day: 185000 },
      },
      tool: {
        id: 'tool',
        title: 'Maersk Desk',
        subtitle: 'Shipping Refund',
        brand: 'maersk',
        latency: '76ms',
        itemsLabel: '7d SLA',
        parameters: { desk: 'refunds.apapa@shipping.ng', indemnity_attached: true },
        inputJson: { ref: 'MSCU-5519204', eir: 'EIR-TC-260914' },
        outputJson: { ticket_opened: true, refund_status: 'IN_REVIEW' },
      },
      branch: {
        id: 'branch',
        title: 'EIR Valid IF',
        subtitle: 'Clean Return?',
        latency: '2ms',
        itemsLabel: 'true',
        parameters: { condition: 'eir_stamped && zero_damage' },
        inputJson: { eir_stamped: true, zero_damage: true },
        outputJson: { branch: 'true -> DISPATCH_REFUND_DOSSIER' },
      },
      actionTop: {
        id: 'actionTop',
        title: 'Postmark Dossier',
        subtitle: 'Auto-Chase Every 5d',
        brand: 'postmark',
        latency: '89ms',
        itemsLabel: 'filed',
        parameters: { followup_cadence_days: 5, attach_pdf_bundle: true },
        inputJson: { claim_naira: 2400000, boxes: 2 },
        outputJson: { dossier_sent: true, sla_deadline: '7 business days' },
      },
      actionBottom: {
        id: 'actionBottom',
        title: 'GTBank Credit',
        subtitle: '18% Success Fee',
        brand: 'gtbank',
        latency: '44ms',
        itemsLabel: 'wired',
        parameters: { verify_wire_via_mono: true, fee_bps: 1800 },
        inputJson: { refund_landed_naira: 2400000 },
        outputJson: { client_net_naira: 1968000, recoupos_fee_naira: 432000 },
      },
    },
  },
  {
    id: 'estates_facilities',
    label: 'Estate Audits',
    outcomePill: '₦435k Vendor Inflation Cut',
    accent: '#a78bfa',
    tabIcon: <Building2 className="h-3.5 w-3.5" />,
    nodes: {
      trigger: {
        id: 'trigger',
        title: 'Vendor Quote PDF',
        subtitle: '500kVA Gen Service',
        brand: 'pdf',
        latency: '31ms',
        itemsLabel: '1 quote',
        parameters: { estate: 'Emerald Palms Lekki', category: 'FAC-GEN-500KVA' },
        inputJson: { vendor: 'PrimeGen', quoted_naira: 920000 },
        outputJson: { line_items: 8, asset: '500kVA Perkins' },
      },
      agent: {
        id: 'agent',
        title: 'Facility Audit AI',
        subtitle: 'Benchmark & Arrears',
        latency: '215ms',
        itemsLabel: '1 flag',
        parameters: { cross_estate_benchmark: true, max_variance_pct: 15 },
        inputJson: { quote_naira: 920000, lekki_median_naira: 485000 },
        outputJson: { verdict: 'VENDOR_OVERBILLING', savings_naira: 435000 },
      },
      model: {
        id: 'model',
        title: 'Gemini 4',
        subtitle: 'Quote Parser',
        brand: 'gemini',
        latency: '148ms',
        itemsLabel: 'ZDR',
        parameters: { model: 'gemini-4-hydrogen', store: false },
        inputJson: { file: 'PrimeGen_Quote_882.pdf' },
        outputJson: { filters_markup_pct: 92, oil_markup_pct: 84 },
      },
      memory: {
        id: 'memory',
        title: 'PostgreSQL',
        subtitle: '14 Estate Rates',
        brand: 'postgres',
        latency: '9ms',
        itemsLabel: 'median',
        parameters: { zone: 'Lekki Phase 1 / VI / Ikoyi' },
        inputJson: { service_code: 'FAC-GEN-500KVA' },
        outputJson: { median_kobo: 48500000, sample_estates: 14 },
      },
      tool: {
        id: 'tool',
        title: 'Paystack VA',
        subtitle: 'Unit Collections',
        brand: 'paystack',
        latency: '52ms',
        itemsLabel: '92% rate',
        parameters: { auto_issue_receipt: true, band_a_split: true },
        inputJson: { active_units: 64 },
        outputJson: { arrears_collected_pct: 92 },
      },
      branch: {
        id: 'branch',
        title: 'Price Cap IF',
        subtitle: 'Quote > +15%?',
        latency: '2ms',
        itemsLabel: 'true',
        parameters: { condition: 'quoted_kobo > median_kobo * 1.15' },
        inputJson: { quoted: 920000, cap: 485000 },
        outputJson: { branch: 'true -> REJECT_AND_COUNTER' },
      },
      actionTop: {
        id: 'actionTop',
        title: 'WhatsApp EXCO',
        subtitle: 'Counter at ₦485k',
        brand: 'whatsapp',
        latency: '39ms',
        itemsLabel: 'saved',
        parameters: { notify_exco: true, send_vendor_counter: true },
        inputJson: { counter_naira: 485000 },
        outputJson: { estate_saved_naira: 435000, status: 'EXCO_APPROVED' },
      },
      actionBottom: {
        id: 'actionBottom',
        title: 'NIBSS Settle',
        subtitle: '5% Savings Cut',
        brand: 'nibss',
        latency: '46ms',
        itemsLabel: 'logged',
        parameters: { fee_bps: 500 },
        inputJson: { recovered_plus_saved_naira: 1385000 },
        outputJson: { recoupos_fee_naira: 69250 },
      },
    },
  },
  {
    id: 'credit_mfb',
    label: 'MFB Ethical NPL',
    outcomePill: '100% FCCPC Safe · +₦850k',
    accent: '#f472b6',
    tabIcon: <CreditCard className="h-3.5 w-3.5" />,
    nodes: {
      trigger: {
        id: 'trigger',
        title: 'NPL Schedule',
        subtitle: '30+ DPD Trigger',
        brand: 'excel',
        latency: '22ms',
        itemsLabel: '1 loan',
        parameters: { dpd_min: 30, portfolio: 'SME + Solar PayGo' },
        inputJson: { loan_id: 'LN-FCT-99201', borrower: 'Sadiq Abdullahi', dpd: 54 },
        outputJson: { overdue_naira: 850000 },
      },
      agent: {
        id: 'agent',
        title: 'Ethical NPL Agent',
        subtitle: '5-Lang Negotiator',
        latency: '232ms',
        itemsLabel: '1 plan',
        parameters: { languages: 'EN/Pidgin/YO/IG/HA', tone: 'empathetic' },
        inputJson: { borrower: 'Sadiq Abdullahi', overdue_naira: 850000 },
        outputJson: { split_plan: '2x weekly ₦425k', compliant: true },
      },
      model: {
        id: 'model',
        title: 'Gemini 4',
        subtitle: 'Multilingual AI',
        brand: 'gemini',
        latency: '160ms',
        itemsLabel: 'ZDR',
        parameters: { model: 'gemini-4-hydrogen', store: false },
        inputJson: { language: 'Nigerian English / Hausa' },
        outputJson: { message_drafted: true },
      },
      memory: {
        id: 'memory',
        title: 'PostgreSQL',
        subtitle: 'Loan Mandate',
        brand: 'postgres',
        latency: '7ms',
        itemsLabel: 'GSI',
        parameters: { table: 'obligations + evidence_artifacts' },
        inputJson: { loan_id: 'LN-FCT-99201' },
        outputJson: { gsi_mandate: 'GSI-FCT-99201', prior_payments: 3 },
      },
      tool: {
        id: 'tool',
        title: 'FCCPC Guard',
        subtitle: '08–20 WAT Gate',
        brand: 'fccpc',
        latency: '4ms',
        itemsLabel: '0 flags',
        parameters: { allowed_wat_hours: '08:00-20:00', block_contact_shaming: true },
        inputJson: { wat_hour: 11, abusive_terms: 0 },
        outputJson: { fccpc_allowed: true, cbn_safe: true },
      },
      branch: {
        id: 'branch',
        title: 'FCCPC Safe IF',
        subtitle: '08–20 WAT & Clean?',
        latency: '2ms',
        itemsLabel: 'true',
        parameters: { condition: 'fccpc.allowed === true' },
        inputJson: { violations: 0, wat_hour: 11 },
        outputJson: { branch: 'true -> SEND_WHATSAPP' },
      },
      actionTop: {
        id: 'actionTop',
        title: 'WhatsApp Plan',
        subtitle: '2-Part Split Offer',
        brand: 'whatsapp',
        latency: '51ms',
        itemsLabel: 'accepted',
        parameters: { reply_keyword: 'YES', virtual_account_attached: true },
        inputJson: { borrower: 'Sadiq Abdullahi', installment_naira: 425000 },
        outputJson: { delivered: true, borrower_accepted: true },
      },
      actionBottom: {
        id: 'actionBottom',
        title: 'OPay / Paystack',
        subtitle: '14% Success Fee',
        brand: 'opay',
        latency: '43ms',
        itemsLabel: 'cleared',
        parameters: { fee_bps: 1400, auto_update_credit_score: true },
        inputJson: { recovered_naira: 850000 },
        outputJson: { mfb_net_naira: 731000, recoupos_fee_naira: 119000 },
      },
    },
  },
];

const EXEC_SEQUENCE: readonly NodeId[] = [
  'trigger',
  'agent',
  'model',
  'memory',
  'tool',
  'branch',
  'actionTop',
  'actionBottom',
];

function cubicHorizontalPath(x1: number, y1: number, x2: number, y2: number): string {
  const dx = Math.max(46, Math.abs(x2 - x1) * 0.48);
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

function cubicVerticalPath(x1: number, y1: number, x2: number, y2: number): string {
  const dy = Math.max(36, Math.abs(y2 - y1) * 0.55);
  return `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2}`;
}

export function N8nWorkflowCanvas() {
  const [presetIdx, setPresetIdx] = useState(0);
  const [positions, setPositions] = useState<Record<NodeId, NodePos>>(DEFAULT_POSITIONS);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);

  const [selectedNode, setSelectedNode] = useState<NodeId | null>(null);
  const [inspectorTab, setInspectorTab] = useState<'output' | 'input' | 'params'>('output');
  const [completedCount, setCompletedCount] = useState(EXEC_SEQUENCE.length);
  const [runningNode, setRunningNode] = useState<NodeId | null>(null);
  const [runCounter, setRunCounter] = useState(1);

  const timersRef = useRef<number[]>([]);
  const dragRef = useRef<{
    type: 'node' | 'pan';
    nodeId?: NodeId;
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  const preset = WORKFLOW_PRESETS[presetIdx];

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  function clearTimers() {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }

  function handleRunWorkflow() {
    clearTimers();
    setCompletedCount(0);
    setRunCounter((c) => c + 1);

    EXEC_SEQUENCE.forEach((nodeId, idx) => {
      const startTimer = window.setTimeout(() => {
        setRunningNode(nodeId);
      }, idx * 320);

      const finishTimer = window.setTimeout(() => {
        setCompletedCount(idx + 1);
        if (idx === EXEC_SEQUENCE.length - 1) {
          setRunningNode(null);
        }
      }, idx * 320 + 270);

      timersRef.current.push(startTimer, finishTimer);
    });
  }

  function handleResetView() {
    setPositions(DEFAULT_POSITIONS);
    setPan({ x: 0, y: 0 });
    setZoom(1);
  }

  function handleNodePointerDown(e: React.PointerEvent, nodeId: NodeId) {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      type: 'node',
      nodeId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: positions[nodeId].x,
      originY: positions[nodeId].y,
      moved: false,
    };
  }

  function handleCanvasPointerDown(e: React.PointerEvent) {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      type: 'pan',
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: pan.x,
      originY: pan.y,
      moved: false,
    };
  }

  function handlePointerMove(e: React.PointerEvent) {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.startClientX;
    const dy = e.clientY - drag.startClientY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      drag.moved = true;
    }

    if (drag.type === 'node' && drag.nodeId) {
      const id = drag.nodeId;
      setPositions((prev) => ({
        ...prev,
        [id]: {
          x: Math.round(drag.originX + dx / zoom),
          y: Math.round(drag.originY + dy / zoom),
        },
      }));
    } else if (drag.type === 'pan') {
      setPan({
        x: Math.round(drag.originX + dx),
        y: Math.round(drag.originY + dy),
      });
    }
  }

  function handlePointerUp() {
    const drag = dragRef.current;
    if (drag && drag.type === 'node' && drag.nodeId && !drag.moved) {
      setSelectedNode((prev) => (prev === drag.nodeId ? null : drag.nodeId!));
    }
    dragRef.current = null;
  }

  function isDone(id: NodeId): boolean {
    return EXEC_SEQUENCE.indexOf(id) < completedCount;
  }

  // Live dynamic anchor calculations for all wires!
  const pTrig = positions.trigger;
  const pAgent = positions.agent;
  const pModel = positions.model;
  const pMem = positions.memory;
  const pTool = positions.tool;
  const pBranch = positions.branch;
  const pTop = positions.actionTop;
  const pBot = positions.actionBottom;

  const mainWires = [
    {
      id: 'w-trig-agent',
      from: 'trigger' as NodeId,
      x1: pTrig.x + NODE_GEOMETRY.trigger.w,
      y1: pTrig.y + NODE_GEOMETRY.trigger.h / 2,
      x2: pAgent.x,
      y2: pAgent.y + NODE_GEOMETRY.agent.h / 2,
      badge: '1 item',
      label: '',
    },
    {
      id: 'w-agent-branch',
      from: 'agent' as NodeId,
      x1: pAgent.x + NODE_GEOMETRY.agent.w,
      y1: pAgent.y + NODE_GEOMETRY.agent.h / 2,
      x2: pBranch.x,
      y2: pBranch.y + NODE_GEOMETRY.branch.h / 2,
      badge: '1 item',
      label: '',
    },
    {
      id: 'w-branch-top',
      from: 'branch' as NodeId,
      x1: pBranch.x + NODE_GEOMETRY.branch.w,
      y1: pBranch.y + 34,
      x2: pTop.x,
      y2: pTop.y + NODE_GEOMETRY.actionTop.h / 2,
      badge: 'true',
      label: 'true',
    },
    {
      id: 'w-branch-bot',
      from: 'branch' as NodeId,
      x1: pBranch.x + NODE_GEOMETRY.branch.w,
      y1: pBranch.y + 74,
      x2: pBot.x,
      y2: pBot.y + NODE_GEOMETRY.actionBottom.h / 2,
      badge: 'settle',
      label: 'settle',
    },
  ];

  const subWires = [
    {
      id: 'w-sub-model',
      target: 'model' as NodeId,
      portLabel: 'Chat Model*',
      x1: pAgent.x + 48,
      y1: pAgent.y + NODE_GEOMETRY.agent.h,
      x2: pModel.x + NODE_GEOMETRY.model.w / 2,
      y2: pModel.y,
    },
    {
      id: 'w-sub-mem',
      target: 'memory' as NodeId,
      portLabel: 'Memory',
      x1: pAgent.x + 130,
      y1: pAgent.y + NODE_GEOMETRY.agent.h,
      x2: pMem.x + NODE_GEOMETRY.memory.w / 2,
      y2: pMem.y,
    },
    {
      id: 'w-sub-tool',
      target: 'tool' as NodeId,
      portLabel: 'Tool',
      x1: pAgent.x + 212,
      y1: pAgent.y + NODE_GEOMETRY.agent.h,
      x2: pTool.x + NODE_GEOMETRY.tool.w / 2,
      y2: pTool.y,
    },
  ];

  const inspectedMeta = selectedNode ? preset.nodes[selectedNode] : null;

  return (
    <div
      id="workflow-canvas"
      className="scroll-mt-24 overflow-hidden rounded-[30px] border border-slate-200/90 bg-white shadow-[0_30px_80px_-28px_rgba(14,165,233,0.32)]"
    >
      {/* n8n Top Studio Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-1">
          {WORKFLOW_PRESETS.map((wf, idx) => {
            const active = idx === presetIdx;
            return (
              <button
                key={wf.id}
                type="button"
                onClick={() => {
                  clearTimers();
                  setPresetIdx(idx);
                  setRunningNode(null);
                  setCompletedCount(EXEC_SEQUENCE.length);
                  setSelectedNode(null);
                }}
                className={`relative inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition ${
                  active ? 'text-sky-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="n8n-real-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className="absolute inset-0 -z-10 rounded-xl bg-sky-50 ring-1 ring-sky-200/80"
                  />
                )}
                <span style={{ color: wf.accent }}>{wf.tabIcon}</span>
                {wf.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden rounded-full bg-sky-50 px-3 py-1 text-[11px] font-bold text-sky-700 ring-1 ring-sky-200/70 sm:inline-block">
            {preset.outcomePill}
          </span>
          <button
            type="button"
            onClick={handleRunWorkflow}
            disabled={runningNode !== null}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-400 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500 active:scale-95 disabled:opacity-65"
          >
            {runningNode ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current" />
            )}
            {runningNode ? 'Running...' : 'Test Workflow'}
          </button>
        </div>
      </div>

      {/* Interactive Pan/Zoom/Drag Dot-Grid Canvas */}
      <div
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="relative h-[470px] w-full cursor-grab select-none overflow-hidden active:cursor-grabbing"
        style={{
          backgroundColor: '#f8fbff',
          backgroundImage: 'radial-gradient(#cbd5e1 1.15px, transparent 1.15px)',
          backgroundSize: `${22 * zoom}px ${22 * zoom}px`,
          backgroundPosition: `${pan.x}px ${pan.y}px`,
        }}
      >
        {/* Transformed Infinite Canvas Layer */}
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0',
          }}
          className="relative h-[470px] w-[1060px]"
        >
          {/* Dynamic SVG Bezier Wire Layer */}
          <svg
            width="1060"
            height="470"
            className="pointer-events-none absolute inset-0 overflow-visible"
            fill="none"
          >
            {/* Main Horizontal Wires */}
            {mainWires.map((wire) => {
              const d = cubicHorizontalPath(wire.x1, wire.y1, wire.x2, wire.y2);
              const done = isDone(wire.from);
              const mx = (wire.x1 + wire.x2) / 2;
              const my = (wire.y1 + wire.y2) / 2;

              return (
                <g key={wire.id}>
                  <path
                    d={d}
                    stroke={done ? '#38bdf8' : '#cbd5e1'}
                    strokeWidth={done ? 2.5 : 2}
                    strokeLinecap="round"
                  />
                  {done && (
                    <motion.path
                      key={`${wire.id}-${runCounter}`}
                      d={d}
                      stroke="#0284c7"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray="12 120"
                      animate={{ strokeDashoffset: [132, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    />
                  )}
                  {/* Authentic n8n Wire Midpoint Pill ("1 item" / "true") */}
                  <g transform={`translate(${mx}, ${my})`}>
                    <rect
                      x="-23"
                      y="-10"
                      width="46"
                      height="20"
                      rx="10"
                      fill={done ? '#f0f9ff' : '#ffffff'}
                      stroke={done ? '#7dd3fc' : '#cbd5e1'}
                      strokeWidth="1"
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="700"
                      fill={done ? '#0369a1' : '#64748b'}
                      fontFamily="ui-monospace, SFMono-Regular, monospace"
                    >
                      {wire.badge}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Dashed Curved Vertical Stems to Circular Sub-Nodes */}
            {subWires.map((sub) => {
              const d = cubicVerticalPath(sub.x1, sub.y1, sub.x2, sub.y2);
              const done = isDone(sub.target);
              return (
                <g key={sub.id}>
                  <path
                    d={d}
                    stroke={done ? '#38bdf8' : '#cbd5e1'}
                    strokeWidth="2"
                    strokeDasharray="5 5"
                  />
                  {done && (
                    <motion.path
                      d={d}
                      stroke="#0ea5e9"
                      strokeWidth="2.4"
                      strokeDasharray="8 60"
                      animate={{ strokeDashoffset: [68, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* RENDER ALL 8 DRAGGABLE N8N NODES */}
          {(Object.keys(NODE_GEOMETRY) as NodeId[]).map((nodeId) => {
            const geo = NODE_GEOMETRY[nodeId];
            const pos = positions[nodeId];
            const meta = preset.nodes[nodeId];
            const done = isDone(nodeId);
            const activeRunning = runningNode === nodeId;
            const isSelected = selectedNode === nodeId;

            // 1. Wide AI Agent Node (Exact n8n horizontal card with 3 labeled bottom diamond ports)
            if (geo.kind === 'agent') {
              return (
                <div
                  key={nodeId}
                  onPointerDown={(e) => handleNodePointerDown(e, nodeId)}
                  style={{ left: pos.x, top: pos.y, width: geo.w, height: geo.h }}
                  className={`absolute z-10 flex cursor-grab flex-col justify-between rounded-2xl border bg-white px-4 py-3.5 transition-shadow active:cursor-grabbing ${
                    isSelected
                      ? 'border-sky-400 ring-4 ring-sky-100 shadow-lg'
                      : activeRunning
                        ? 'border-sky-400 ring-4 ring-sky-200/80 shadow-md'
                        : 'border-slate-200/90 shadow-sm hover:border-sky-300 hover:shadow-md'
                  }`}
                >
                  {/* Input & Output circular ports */}
                  <span className="absolute -left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-sky-400 bg-white" />
                  <span className="absolute -right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-sky-400 bg-white" />

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-400 text-white shadow-sm shadow-sky-200">
                        <Bot className="h-5 w-5" />
                      </span>
                      <div>
                        <div className="text-xs font-bold text-slate-900">{meta.title}</div>
                        <div className="text-[10px] text-slate-400">{meta.subtitle}</div>
                      </div>
                    </div>

                    {activeRunning ? (
                      <Loader2 className="h-4 w-4 animate-spin text-sky-500" />
                    ) : done ? (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    ) : null}
                  </div>

                  {/* n8n Bottom Sub-Node Port Labels & Rotated Diamonds */}
                  <div className="flex items-center justify-between px-1 pt-2 text-[9px] font-semibold text-slate-400">
                    <span>Chat Model*</span>
                    <span>Memory</span>
                    <span>Tool</span>
                  </div>
                  <span className="absolute -bottom-1.5 left-[42px] h-3 w-3 rotate-45 border-2 border-sky-400 bg-white" />
                  <span className="absolute -bottom-1.5 left-[124px] h-3 w-3 rotate-45 border-2 border-sky-400 bg-white" />
                  <span className="absolute -bottom-1.5 left-[206px] h-3 w-3 rotate-45 border-2 border-sky-400 bg-white" />
                </div>
              );
            }

            // 2. Circular Hanging Sub-Nodes (Gemini / PostgreSQL / Mono / NHIA / Maersk / FCCPC)
            if (geo.kind === 'subnode') {
              return (
                <div
                  key={nodeId}
                  onPointerDown={(e) => handleNodePointerDown(e, nodeId)}
                  style={{ left: pos.x, top: pos.y, width: geo.w }}
                  className="absolute z-10 flex cursor-grab flex-col items-center active:cursor-grabbing"
                >
                  <div
                    style={{ width: geo.w, height: geo.h }}
                    className={`relative flex items-center justify-center rounded-full border bg-white transition-shadow ${
                      isSelected
                        ? 'border-sky-400 ring-4 ring-sky-100 shadow-lg'
                        : activeRunning
                          ? 'border-sky-400 ring-4 ring-sky-200/80'
                          : 'border-slate-200/90 shadow-sm hover:border-sky-300 hover:shadow-md'
                    }`}
                  >
                    <span className="absolute -top-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-2 border-sky-400 bg-white" />
                    {meta.brand && <BrandLogo brand={meta.brand} className="h-10 w-10" />}
                    {activeRunning ? (
                      <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-white shadow">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-500" />
                      </span>
                    ) : done ? (
                      <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white ring-2 ring-white">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-1.5 text-center">
                    <div className="text-[11px] font-bold leading-tight text-slate-800">
                      {meta.title}
                    </div>
                    <div className="text-[9px] text-slate-400">{meta.subtitle}</div>
                  </div>
                </div>
              );
            }

            // 3. Trigger (Rounded-left pill-square), IF Branch, and Action Square Nodes
            const isTrigger = geo.kind === 'trigger';
            const isBranch = geo.kind === 'branch';

            return (
              <div
                key={nodeId}
                onPointerDown={(e) => handleNodePointerDown(e, nodeId)}
                style={{ left: pos.x, top: pos.y, width: geo.w }}
                className="absolute z-10 flex cursor-grab flex-col items-center active:cursor-grabbing"
              >
                <div
                  style={{ width: geo.w, height: geo.h }}
                  className={`relative flex items-center justify-center border bg-white transition-shadow ${
                    isTrigger ? 'rounded-l-[36px] rounded-r-2xl' : 'rounded-2xl'
                  } ${
                    isSelected
                      ? 'border-sky-400 ring-4 ring-sky-100 shadow-lg'
                      : activeRunning
                        ? 'border-sky-400 ring-4 ring-sky-200/80 shadow-md'
                        : 'border-slate-200/90 shadow-sm hover:border-sky-300 hover:shadow-md'
                  }`}
                >
                  {/* Trigger Lightning Badge */}
                  {isTrigger && (
                    <span className="absolute -left-2.5 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-white shadow-sm ring-2 ring-white">
                      <Zap className="h-3 w-3 fill-current" />
                    </span>
                  )}

                  {/* Left Input Port (all except trigger) */}
                  {!isTrigger && (
                    <span className="absolute -left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-sky-400 bg-white" />
                  )}

                  {/* Right Output Port(s) */}
                  {isTrigger && (
                    <span className="absolute -right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-sky-400 bg-white" />
                  )}
                  {isBranch && (
                    <>
                      <span className="absolute -right-2 top-[28px] h-3.5 w-3.5 rounded-full border-2 border-sky-400 bg-white" />
                      <span className="absolute -right-2 top-[68px] h-3.5 w-3.5 rounded-full border-2 border-sky-400 bg-white" />
                    </>
                  )}

                  {/* Authentic Brand Logo or Branch Icon */}
                  {meta.brand ? (
                    <BrandLogo brand={meta.brand} className="h-12 w-12" />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                      <GitBranch className="h-6 w-6" />
                    </div>
                  )}

                  {/* Execution Badge */}
                  {activeRunning ? (
                    <span className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow ring-1 ring-sky-200">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-500" />
                    </span>
                  ) : done ? (
                    <span className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm ring-2 ring-white">
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </span>
                  ) : null}
                </div>

                <div className="mt-2 w-32 text-center">
                  <div className="text-xs font-bold leading-tight text-slate-800">{meta.title}</div>
                  <div className="mt-0.5 text-[10px] text-slate-400">{meta.subtitle}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom-Left Floating n8n Canvas Controls HUD */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute bottom-4 left-4 z-20 flex items-center gap-1 rounded-2xl border border-slate-200/80 bg-white/95 p-1 shadow-md backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.1).toFixed(2))))}
            className="rounded-xl p-1.5 text-slate-600 transition hover:bg-sky-50 hover:text-sky-600"
            title="Zoom out"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="w-11 text-center font-mono text-[10px] font-bold text-slate-600">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
            className="rounded-xl p-1.5 text-slate-600 transition hover:bg-sky-50 hover:text-sky-600"
            title="Zoom in"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <span className="mx-0.5 h-4 w-px bg-slate-200" />
          <button
            type="button"
            onClick={handleResetView}
            className="inline-flex items-center gap-1 rounded-xl px-2 py-1.5 text-[10px] font-semibold text-slate-600 transition hover:bg-sky-50 hover:text-sky-600"
            title="Fit & reset node layout"
          >
            <Maximize2 className="h-3 w-3" />
            Fit
          </button>
          <button
            type="button"
            onClick={handleResetView}
            className="rounded-xl p-1.5 text-slate-500 transition hover:bg-sky-50 hover:text-sky-600"
            title="Reset node positions"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Bottom-Right Subtle Interactive Hint Pill */}
        <div className="pointer-events-none absolute bottom-4 right-4 z-20 hidden items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/90 px-3 py-1.5 text-[10px] font-medium text-slate-500 shadow-sm backdrop-blur-md md:inline-flex">
          <Move className="h-3 w-3 text-sky-500" />
          Drag any node · Drag grid to pan · Click node to inspect JSON
        </div>

        {/* Slide-Out Right-Side n8n Node Inspector Drawer (Opens on Node Click) */}
        <AnimatePresence>
          {inspectedMeta && (
            <motion.aside
              onPointerDown={(e) => e.stopPropagation()}
              initial={{ x: '100%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={{ type: 'spring', stiffness: 340, damping: 32 }}
              className="absolute bottom-3 right-3 top-3 z-30 flex w-[340px] max-w-[92%] flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  {inspectedMeta.brand ? (
                    <BrandLogo brand={inspectedMeta.brand} className="h-7 w-7" />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
                      <Bot className="h-4 w-4" />
                    </span>
                  )}
                  <div>
                    <div className="text-xs font-bold text-slate-900">{inspectedMeta.title}</div>
                    <div className="font-mono text-[10px] text-sky-600">
                      Executed in {inspectedMeta.latency}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedNode(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Inspector Tabs */}
              <div className="flex gap-1 border-b border-slate-100 bg-slate-50/70 p-1.5">
                {(
                  [
                    { id: 'output', label: 'Output JSON' },
                    { id: 'input', label: 'Input JSON' },
                    { id: 'params', label: 'Parameters' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setInspectorTab(t.id)}
                    className={`flex-1 rounded-lg py-1.5 text-[11px] font-semibold transition ${
                      inspectorTab === t.id
                        ? 'bg-white text-sky-700 shadow-sm ring-1 ring-sky-200/80'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Live JSON Payload Body */}
              <div className="flex-1 overflow-auto bg-slate-50/50 p-4">
                <pre className="whitespace-pre-wrap rounded-xl border border-slate-200/70 bg-white p-3.5 font-mono text-[11px] leading-relaxed text-slate-800">
                  {JSON.stringify(
                    inspectorTab === 'output'
                      ? inspectedMeta.outputJson
                      : inspectorTab === 'input'
                        ? inspectedMeta.inputJson
                        : inspectedMeta.parameters,
                    null,
                    2,
                  )}
                </pre>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
