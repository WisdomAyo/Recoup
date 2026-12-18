'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { PageFade } from '@/components/MotionPrimitives';
import { PackSelect } from '@/components/PackSelect';
import { apiClient, type IndustryPackId } from '@/lib/api-client';

function FreeAuditInner() {
  const searchParams = useSearchParams();
  const initialPack = (searchParams.get('pack') as IndustryPackId) || 'healthcare_hmo';

  const [packId, setPackId] = useState<IndustryPackId>(initialPack);
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Lagos');
  const [estimatedMonthlyVolumeM, setEstimatedMonthlyVolumeM] = useState('35');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiClient.submitAuditLead({
        packId,
        companyName,
        contactName,
        whatsappPhone,
        email,
        city,
        estimatedMonthlyVolumeM: Math.max(1, Number(estimatedMonthlyVolumeM) || 20),
        notes: notes.trim() || undefined,
      });
      setSubmittedId(res.lead.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit request.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageFade className="mx-auto max-w-2xl px-5 py-14 lg:px-8">
      <header className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-600 ring-1 ring-sky-200/70">
          <ShieldCheck className="h-3.5 w-3.5" />
          ₦0 Upfront · NDPA 2023 Protected
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
          Request Your Free 90-Day Leakage Audit
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Tell us about your business — your request goes straight into the RecoupOS Operator
          Console so we can audit your last 90 days and return your Leakage Report in 48 hours.
        </p>
      </header>

      {submittedId ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-8 rounded-3xl border border-sky-200 bg-white/95 p-8 text-center shadow-sm"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-500">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-slate-900">Audit Request Received!</h2>
          <p className="mt-1.5 text-xs text-slate-500">
            Reference <span className="font-mono text-sky-600">{submittedId}</span> is now live in
            the Operator Console.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-blue-400 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-sky-200 hover:from-sky-500 hover:to-blue-500"
            >
              View Lead in Operator Console <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href={`/client?pack=${packId}`}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:border-sky-300"
            >
              Preview Client Portal
            </Link>
          </div>
        </motion.div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-4 rounded-3xl border border-slate-200/80 bg-white/95 p-7 shadow-[0_12px_36px_-14px_rgba(56,189,248,0.18)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold text-slate-700">Industry</label>
            <PackSelect value={packId} onChange={setPackId} />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">
                Business / Hospital Name
              </label>
              <input
                required
                placeholder="e.g. Lagoon Specialist Hospital"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs text-slate-900 focus:border-sky-300 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">
                Your Name & Role
              </label>
              <input
                required
                placeholder="e.g. Dr. Adewale (CMD)"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs text-slate-900 focus:border-sky-300 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">
                WhatsApp Phone
              </label>
              <input
                required
                placeholder="+234 803 ..."
                value={whatsappPhone}
                onChange={(e) => setWhatsappPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs text-slate-900 focus:border-sky-300 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">
                Work Email
              </label>
              <input
                required
                type="email"
                placeholder="you@company.ng"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs text-slate-900 focus:border-sky-300 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">City</label>
              <input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs text-slate-900 focus:border-sky-300 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">
                Monthly Billing Volume (₦ Millions)
              </label>
              <input
                required
                type="number"
                min={1}
                value={estimatedMonthlyVolumeM}
                onChange={(e) => setEstimatedMonthlyVolumeM(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs text-slate-900 focus:border-sky-300 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-500">
              Biggest Cash Leak Right Now (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Hygeia & AXA short-paid last 3 months of surgical bills..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs text-slate-900 focus:border-sky-300 focus:bg-white focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-600">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-2xl bg-gradient-to-r from-sky-400 to-blue-400 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500 disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Free 90-Day Audit Request'}
          </button>
        </form>
      )}
    </PageFade>
  );
}

export default function FreeAuditPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-400">Loading...</div>}>
      <FreeAuditInner />
    </Suspense>
  );
}
