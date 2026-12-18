'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, FileSpreadsheet, UploadCloud } from 'lucide-react';
import { PageFade } from '@/components/MotionPrimitives';
import { apiClient, type IndustryPackId, type PackAuditDto } from '@/lib/api-client';
import { formatNairaFromKobo } from '@/lib/format';

const PACK_OPTIONS: Array<{ id: IndustryPackId; label: string; sampleCsv: string }> = [
  {
    id: 'healthcare_hmo',
    label: 'Healthcare (HMO)',
    sampleCsv: `ref,subject,description,expected_naira,paid_naira,reason,bank_verified\nHYG/2026/02101,Nnamdi Azikiwe Jr,Malaria Admission 2 Days,220000,115000,Tariff adjusted,true\nHYG/2026/02108,Titi Balogun,Emergency Laparotomy,780000,0,Missing PA code,true\nAXA/LA/90412,Yusuf Garba,Ultrasound + Lab Panel,95000,95000,Paid in full,true`,
  },
  {
    id: 'wholesale_trade',
    label: 'Wholesale & FMCG',
    sampleCsv: `ref,subject,description,expected_naira,paid_naira,reason,bank_verified\nINV-90122,Emeka Provisions,150 Bags Rice Credit,1800000,1800000,WhatsApp OPay screenshot only,false\nINV-90125,Bola Stores,100 Crates Drinks,640000,300000,Part transfer from brother,true`,
  },
  {
    id: 'logistics_ports',
    label: 'Logistics & Ports',
    sampleCsv: `ref,subject,description,expected_naira,paid_naira,reason,bank_verified\nMSKU-9910442,Apapa 40ft Container,Unrefunded Deposit Post-EIR,1200000,0,Pending refund,true\nDET-2026-991,Truck LSR-442-XY,3 Days Agbara Detention,555000,0,Unbilled detention,true`,
  },
  {
    id: 'estates_facilities',
    label: 'Estates & Plazas',
    sampleCsv: `ref,subject,description,expected_naira,paid_naira,reason,bank_verified\nUNIT-A12-Q4,Dr. Segun Ojo,Q4 Service & Diesel Levy,850000,0,Overdue arrears,true\nUNIT-B07-Q4,Mrs. Funmi Cole,Q4 Estate Levy,850000,850000,Unverified WhatsApp alert,false`,
  },
  {
    id: 'credit_mfb',
    label: 'MFBs & Credit',
    sampleCsv: `ref,subject,description,expected_naira,paid_naira,reason,bank_verified\nLN-ABJ-55102,Hauwa Bello,POS Float 35 DPD,600000,250000,Part transfer Moniepoint,true\nSOL-26-7712,Ikenna Obi,5kVA Solar Lease 48 DPD,480000,0,Overdue installment,true`,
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
    setCsvText(await file.text());
  }

  async function handleRunAudit(e: React.FormEvent) {
    e.preventDefault();
    setRunning(true);
    setError(null);
    try {
      setResult(await apiClient.ingestCsv(packId, csvText));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Audit failed.');
    } finally {
      setRunning(false);
    }
  }

  const previewRows = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(1, 6)
    .map((line) => line.split(',').map((c) => c.trim()));

  return (
    <PageFade className="mx-auto max-w-6xl space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-500">
            Zero-Migration Onboarding
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Audit Studio</h1>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200/70 bg-white/80 p-1">
          {PACK_OPTIONS.map((opt) => {
            const active = packId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePackChange(opt.id)}
                className={`relative rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  active ? 'text-sky-700' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="audit-pack-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    className="absolute inset-0 -z-10 rounded-xl bg-sky-50 ring-1 ring-sky-200/70"
                  />
                )}
                {opt.label}
              </button>
            );
          })}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <form
          onSubmit={handleRunAudit}
          className="space-y-4 rounded-2xl border border-slate-200/70 bg-white/90 p-6 shadow-[0_2px_14px_-4px_rgba(15,23,42,0.05)] xl:col-span-3"
        >
          <label className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-sky-200 bg-sky-50/40 px-4 py-7 text-center transition hover:border-sky-400 hover:bg-sky-50/80">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-sky-500 shadow-sm transition group-hover:scale-105">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <span className="mt-2.5 text-xs font-semibold text-slate-800">
              {fileName ? `Loaded: ${fileName}` : 'Drop or select a CSV file'}
            </span>
            <span className="mt-0.5 text-[11px] text-slate-400">
              ref, subject, description, expected_naira, paid_naira, reason
            </span>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileSelect}
              className="hidden"
            />
          </label>

          <textarea
            rows={6}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 font-mono text-xs text-slate-700 focus:border-sky-300 focus:bg-white focus:outline-none"
          />

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-600">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={running}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-blue-400 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500 disabled:opacity-50"
          >
            <UploadCloud className="h-4 w-4" />
            {running ? 'Auditing...' : 'Run Forensic Audit'}
          </button>
        </form>

        <div className="space-y-4 xl:col-span-2">
          <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 shadow-[0_2px_14px_-4px_rgba(15,23,42,0.05)]">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Preview ({previewRows.length} rows)
              </h2>
            </div>
            <div className="mt-3 space-y-2">
              {previewRows.map((cols, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <div className="font-semibold text-slate-800">{cols[1]}</div>
                    <div className="font-mono text-[10px] text-sky-600">{cols[0]}</div>
                  </div>
                  <span className="tabular-nums font-bold text-slate-900">
                    ₦{Number(cols[3] || 0).toLocaleString('en-NG')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {result && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-sky-200 bg-gradient-to-br from-sky-50 to-white p-5 shadow-sm"
            >
              <div className="flex items-center gap-2 text-sky-700">
                <CheckCircle2 className="h-4 w-4" />
                <span className="text-xs font-bold">
                  {result.importedCount} row(s) reconciled
                </span>
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-xs text-slate-500">Pack Leakage</span>
                <span className="tabular-nums text-lg font-bold text-sky-600">
                  {formatNairaFromKobo(result.audit.totalRecoverableLeakageKobo)}
                </span>
              </div>
              <Link
                href={`/packs/${packId}`}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-400 px-4 py-2 text-xs font-semibold text-white hover:from-sky-500 hover:to-blue-500"
              >
                Open Ledger <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </motion.div>
          )}
        </div>
      </div>
    </PageFade>
  );
}

export default function AuditUploadPage() {
  return (
    <Suspense fallback={<div className="text-sm text-slate-400">Loading Studio...</div>}>
      <AuditUploadInner />
    </Suspense>
  );
}
