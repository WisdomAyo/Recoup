'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { PageFade } from '@/components/MotionPrimitives';
import {
  apiClient,
  type IndustryPackId,
  type PackAuditDto,
  type UploadedAuditFileResult,
} from '@/lib/api-client';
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

function AdminAuditUploadInner() {
  const searchParams = useSearchParams();
  const initialPack = (searchParams.get('pack') as IndustryPackId) || 'healthcare_hmo';
  const validInitial = PACK_OPTIONS.some((p) => p.id === initialPack)
    ? initialPack
    : 'healthcare_hmo';

  const [packId, setPackId] = useState<IndustryPackId>(validInitial);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [csvText, setCsvText] = useState(
    PACK_OPTIONS.find((p) => p.id === validInitial)?.sampleCsv ?? '',
  );
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileResult, setFileResult] = useState<UploadedAuditFileResult | null>(null);
  const [csvResult, setCsvResult] = useState<{ importedCount: number; audit: PackAuditDto } | null>(
    null,
  );

  function handlePackChange(nextId: IndustryPackId) {
    setPackId(nextId);
    const preset = PACK_OPTIONS.find((p) => p.id === nextId);
    if (preset) setCsvText(preset.sampleCsv);
    setSelectedFile(null);
    setFileResult(null);
    setCsvResult(null);
    setError(null);
  }

  function handleFileChosen(file: File | undefined) {
    if (!file) return;
    setSelectedFile(file);
    setFileResult(null);
    setCsvResult(null);
    setError(null);
  }

  async function handleFileUploadSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedFile) return;
    setRunning(true);
    setError(null);
    setCsvResult(null);
    try {
      const res = await apiClient.uploadAuditFile(packId, selectedFile);
      setFileResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'File extraction failed.');
    } finally {
      setRunning(false);
    }
  }

  async function handleCsvSubmit(e: React.FormEvent) {
    e.preventDefault();
    setRunning(true);
    setError(null);
    setFileResult(null);
    try {
      setCsvResult(await apiClient.ingestCsv(packId, csvText));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'CSV audit failed.');
    } finally {
      setRunning(false);
    }
  }

  const latestAudit = fileResult?.audit ?? csvResult?.audit ?? null;
  const latestCount = fileResult?.importedCount ?? csvResult?.importedCount ?? 0;

  return (
    <PageFade className="mx-auto max-w-6xl space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-500">
            <Sparkles className="h-3.5 w-3.5" />
            Excel (.xlsx) · CSV · Gemini 4 PDF/Image Extraction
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
        {/* LEFT: Real File Dropzone (.xlsx / .pdf / .png / .csv) */}
        <div className="space-y-5 xl:col-span-3">
          <form
            onSubmit={handleFileUploadSubmit}
            className="space-y-4 rounded-2xl border border-slate-200/70 bg-white/90 p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-semibold text-slate-900">
                Upload Real Client File (.xlsx, .pdf, Image, .csv)
              </div>
              <a
                href={apiClient.getSampleXlsxUrl(packId)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 px-3 py-1.5 text-[11px] font-semibold text-sky-700 ring-1 ring-sky-200/70 transition hover:bg-sky-100"
              >
                <Download className="h-3.5 w-3.5" />
                Download Sample .xlsx
              </a>
            </div>

            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFileChosen(e.dataTransfer.files?.[0]);
              }}
              className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-9 text-center transition ${
                isDragging
                  ? 'border-sky-400 bg-sky-50'
                  : 'border-sky-200 bg-sky-50/40 hover:border-sky-400 hover:bg-sky-50/80'
              }`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-sky-500 shadow-sm transition group-hover:scale-105">
                {selectedFile && /\.pdf$/i.test(selectedFile.name) ? (
                  <FileText className="h-6 w-6" />
                ) : (
                  <FileSpreadsheet className="h-6 w-6" />
                )}
              </div>
              <span className="mt-3 text-xs font-semibold text-slate-800">
                {selectedFile
                  ? `${selectedFile.name} (${(selectedFile.size / 1024).toFixed(1)} KB)`
                  : 'Drag & drop an Excel workbook, HMO Remittance PDF, or scanned sheet'}
              </span>
              <span className="mt-1 text-[11px] text-slate-400">
                Supports .xlsx, .xls, .csv (SheetJS) & .pdf, .png, .jpg (Gemini 4 Hydrogen ZDR)
              </span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv,.pdf,image/png,image/jpeg,image/webp"
                onChange={(e) => handleFileChosen(e.target.files?.[0])}
                className="hidden"
              />
            </label>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={running || !selectedFile}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-blue-400 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500 disabled:opacity-45"
            >
              <UploadCloud className="h-4 w-4" />
              {running ? 'Extracting & Reconciling...' : 'Extract & Run Forensic Audit'}
            </button>
          </form>

          {/* Quick Paste CSV Fallback */}
          <form
            onSubmit={handleCsvSubmit}
            className="space-y-3 rounded-2xl border border-slate-200/70 bg-white/85 p-5 shadow-sm"
          >
            <div className="text-xs font-semibold text-slate-700">Or Quick-Paste CSV Rows</div>
            <textarea
              rows={4}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3 font-mono text-xs text-slate-700 focus:border-sky-300 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={running}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-sky-300 hover:text-sky-600 disabled:opacity-50"
            >
              Audit Pasted CSV
            </button>
          </form>
        </div>

        {/* RIGHT: Live Extraction Output & Branded PDF Download */}
        <div className="space-y-4 xl:col-span-2">
          {latestAudit ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4 rounded-2xl border border-sky-200 bg-gradient-to-br from-sky-50/90 to-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sky-700">
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="text-xs font-bold">{latestCount} row(s) reconciled</span>
                </div>
                {fileResult && (
                  <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-sky-600 ring-1 ring-sky-200">
                    {fileResult.extraction.extractor}
                  </span>
                )}
              </div>

              <div className="space-y-1.5 rounded-xl bg-white p-3.5 text-xs ring-1 ring-sky-100">
                <div className="flex justify-between">
                  <span className="text-slate-500">Updated Pack Leakage</span>
                  <span className="tabular-nums font-bold text-sky-600">
                    {formatNairaFromKobo(latestAudit.totalRecoverableLeakageKobo)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Projected GaaS Fee</span>
                  <span className="tabular-nums font-bold text-slate-900">
                    {formatNairaFromKobo(latestAudit.estimatedCommissionKobo)}
                  </span>
                </div>
              </div>

              {fileResult && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Extracted Rows ({fileResult.extraction.rows.length})
                  </div>
                  {fileResult.extraction.rows.slice(0, 5).map((r, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-white px-3 py-2 text-[11px]"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-slate-800">{r.subject}</div>
                        <div className="font-mono text-[10px] text-sky-600">{r.ref}</div>
                      </div>
                      <span className="tabular-nums font-bold text-slate-900">
                        ₦{r.expectedNaira.toLocaleString('en-NG')}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col gap-2">
                <a
                  href={apiClient.getExecutivePdfUrl(packId)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-blue-400 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-sky-200 hover:from-sky-500 hover:to-blue-500"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download Branded PDF Report
                </a>
                <Link
                  href={`/admin/packs/${packId}`}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-sky-300 hover:text-sky-600"
                >
                  Inspect Full Ledger <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>
          ) : (
            <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 text-xs text-slate-500 shadow-sm">
              <div className="font-semibold text-slate-800">How Real File Extraction Works</div>
              <ul className="mt-3 space-y-2 text-[11px] leading-relaxed">
                <li>
                  • <strong>Excel / CSV:</strong> Auto-maps messy Nigerian headers (Enrollee ID,
                  Patient, Billed, Paid, PA Code, Remarks) deterministically.
                </li>
                <li>
                  • <strong>PDF / Scans:</strong> Sends document to <strong>Gemini 4 Hydrogen</strong>{' '}
                  in zero-retention mode (`store: false`) to extract lines verbatim.
                </li>
                <li>
                  • <strong>Math Safety:</strong> LLMs never compute money — RecoupOS runs all
                  variance & fee math in integer kobo.
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </PageFade>
  );
}

export default function AdminAuditUploadPage() {
  return (
    <Suspense fallback={<div className="text-sm text-slate-400">Loading Studio...</div>}>
      <AdminAuditUploadInner />
    </Suspense>
  );
}
