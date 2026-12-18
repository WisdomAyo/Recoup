'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2, FileSpreadsheet, UploadCloud } from 'lucide-react';
import { apiClient, type IndustryPackId, type PackAuditDto } from '@/lib/api-client';
import { formatNairaFromKobo } from '@/lib/format';

const PACK_OPTIONS: Array<{ id: IndustryPackId; label: string; sampleCsv: string }> = [
  {
    id: 'healthcare_hmo',
    label: 'Healthcare (HMO Claims & PA-Code)',
    sampleCsv: `ref,subject,description,expected_naira,paid_naira,reason,bank_verified\nHYG/2026/02101,Nnamdi Azikiwe Jr,Malaria + Typhoid Admission 2 Days,220000,115000,Tariff adjusted by claims desk,true\nHYG/2026/02108,Titi Balogun,Emergency Laparotomy Surgery,780000,0,Missing PA code,true\nAXA/LA/90412,Yusuf Garba,Pelvic Ultrasound + Lab Panel,95000,95000,Paid in full,true`,
  },
  {
    id: 'wholesale_trade',
    label: 'Wholesale & FMCG (Trade Credit & Fake Alerts)',
    sampleCsv: `ref,subject,description,expected_naira,paid_naira,reason,bank_verified\nINV-90122,Emeka Provisions,150 Bags Rice 14-Day Credit,1800000,1800000,WhatsApp OPay screenshot only,false\nINV-90125,Bola Stores,100 Crates Drinks + Deposit,640000,300000,Part transfer from brother,true`,
  },
  {
    id: 'logistics_ports',
    label: 'Logistics & Ports (Container Deposits & Detention)',
    sampleCsv: `ref,subject,description,expected_naira,paid_naira,reason,bank_verified\nMSKU-9910442,Apapa 40ft Container Deposit,Unrefunded Deposit Post-EIR,1200000,0,Pending shipping line refund,true\nDET-2026-991,Truck LSR-442-XY,3 Days Agbara Factory Detention,555000,0,Unbilled detention,true`,
  },
  {
    id: 'estates_facilities',
    label: 'Estates & Plazas (Service Charge & Vendor Audit)',
    sampleCsv: `ref,subject,description,expected_naira,paid_naira,reason,bank_verified\nUNIT-A12-Q4,Dr. Segun Ojo,Q4 Service Charge & Band A Diesel,850000,0,Overdue arrears,true\nUNIT-B07-Q4,Mrs. Funmi Cole,Q4 Estate Levy,850000,850000,Unverified WhatsApp alert,false`,
  },
  {
    id: 'credit_mfb',
    label: 'MFBs, Asset-Finance & Schools (FCCPC Ethical Recovery)',
    sampleCsv: `ref,subject,description,expected_naira,paid_naira,reason,bank_verified\nLN-ABJ-55102,Hauwa Bello,POS Float Loan 35 DPD,600000,250000,Part transfer Moniepoint,true\nSOL-26-7712,Ikenna Obi,5kVA Solar Asset Lease 48 DPD,480000,0,Overdue installment,true`,
  },
];

function AuditUploadInner() {
  const searchParams = useSearchParams();
  const initialPack = (searchParams.get('pack') as IndustryPackId) || 'healthcare_hmo';
  const validInitial = PACK_OPTIONS.some((p) => p.id === initialPack)
    ? initialPack
    : 'healthcare_hmo';

  const [packId, setPackId] = useState<IndustryPackId>(validInitial);
  const [csvText, setCsvText] = useState(
    PACK_OPTIONS.find((p) => p.id === validInitial)?.sampleCsv ?? '',
  );
  const [fileName, setFileName] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ importedCount: number; audit: PackAuditDto } | null>(null);

  function handlePackChange(nextId: IndustryPackId) {
    setPackId(nextId);
    const preset = PACK_OPTIONS.find((p) => p.id === nextId);
    if (preset) setCsvText(preset.sampleCsv);
    setFileName(null);
    setResult(null);
    setError(null);
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const text = await file.text();
    setCsvText(text);
  }

  async function handleRunAudit(e: React.FormEvent) {
    e.preventDefault();
    setRunning(true);
    setError(null);
    try {
      const res = await apiClient.ingestCsv(packId, csvText);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run forensic audit.');
    } finally {
      setRunning(false);
    }
  }

  const previewRows = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(1, 7)
    .map((line) => line.split(',').map((c) => c.trim()));

  return (
    <div className="space-y-6">
      <header className="border-b border-slate-200 pb-5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
          Zero-EMR-Migration Onboarding Wedge
        </span>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Forensic Batch Audit Upload Studio
        </h1>
        <p className="mt-1 max-w-2xl text-xs text-slate-500">
          Upload any client&apos;s raw CSV export (submitted claims, invoices, remittances, or
          arrears) to run deterministic integer-kobo variance classification and quantify
          recoverable Naira leakage immediately.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <form
          onSubmit={handleRunAudit}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-3"
        >
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              1. Target Nigerian Industry Pack
            </label>
            <select
              value={packId}
              onChange={(e) => handlePackChange(e.target.value as IndustryPackId)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {PACK_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              2. Upload `.csv` File (or edit rows directly below)
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-blue-300 bg-blue-50/40 px-4 py-6 text-center transition hover:border-blue-500 hover:bg-blue-50">
              <FileSpreadsheet className="h-7 w-7 text-blue-600" />
              <span className="mt-2 text-xs font-semibold text-slate-800">
                {fileName ? `Loaded: ${fileName}` : 'Click to choose a CSV file from your computer'}
              </span>
              <span className="mt-1 text-[11px] text-slate-500">
                Columns: ref, subject, description, expected_naira, paid_naira, reason, bank_verified
              </span>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              3. Raw Batch Rows
            </label>
            <textarea
              rows={7}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={running}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-50"
          >
            <UploadCloud className="h-4 w-4" />
            {running ? 'Running Deterministic Kobo Reconciler...' : 'Run Forensic Leakage Audit'}
          </button>
        </form>

        {/* Preview & Live Result */}
        <div className="space-y-4 xl:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900">Parsed Input Preview</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Showing first {previewRows.length} row(s) queued for integer-kobo audit.
            </p>
            <div className="mt-3 space-y-2">
              {previewRows.map((cols, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-blue-700">{cols[0]}</span>
                    <span className="tabular-nums font-bold text-slate-900">
                      ₦{Number(cols[3] || 0).toLocaleString('en-NG')}
                    </span>
                  </div>
                  <div className="mt-0.5 font-medium text-slate-800">{cols[1]}</div>
                  <div className="text-[11px] text-slate-500">{cols[2]}</div>
                </div>
              ))}
            </div>
          </div>

          {result && (
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-5 shadow-sm">
              <div className="flex items-center gap-2 text-blue-800">
                <CheckCircle2 className="h-5 w-5 text-blue-600" />
                <h3 className="text-sm font-bold">
                  Audited {result.importedCount} New Obligation(s)
                </h3>
              </div>
              <div className="mt-3 space-y-1.5 text-xs text-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-500">Updated Pack Trapped Leakage:</span>
                  <span className="tabular-nums font-bold text-amber-700">
                    {formatNairaFromKobo(result.audit.totalRecoverableLeakageKobo)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Updated Projected GaaS Fee:</span>
                  <span className="tabular-nums font-bold text-blue-700">
                    {formatNairaFromKobo(result.audit.estimatedCommissionKobo)}
                  </span>
                </div>
              </div>
              <Link
                href={`/packs/${packId}`}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Inspect Updated Reconciliation Ledger <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AuditUploadPage() {
  return (
    <Suspense fallback={<div className="text-sm text-slate-500">Loading Audit Studio...</div>}>
      <AuditUploadInner />
    </Suspense>
  );
}
