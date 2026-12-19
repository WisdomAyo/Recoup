'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Layers, Lock, ShieldCheck, UserPlus } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { PackSelect } from '@/components/PackSelect';
import type { IndustryPackId } from '@/lib/api-client';

const QUICK_ACCOUNTS = [
  {
    label: 'Lead Operator (All 5 Packs)',
    badge: 'OPERATOR',
    email: 'admin@recoupos.ng',
    password: 'RecoupAdmin2026!',
  },
  {
    label: 'Lagos Metro Hospital (HMO)',
    badge: 'CLIENT',
    email: 'cmd@lagosmetro.ng',
    password: 'ClientPass2026!',
  },
  {
    label: 'Danladi Distributors (Wholesale)',
    badge: 'CLIENT',
    email: 'md@danladidist.ng',
    password: 'ClientPass2026!',
  },
];

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next');
  const { login, register } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('admin@recoupos.ng');
  const [password, setPassword] = useState('RecoupAdmin2026!');
  const [fullName, setFullName] = useState('');
  const [packId, setPackId] = useState<IndustryPackId>('healthcare_hmo');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const user =
        mode === 'login'
          ? await login(email, password)
          : await register({ email, password, fullName, packId });

      if (nextPath && nextPath.startsWith('/')) {
        if (user.role === 'CLIENT_OWNER' && nextPath.startsWith('/admin')) {
          router.replace('/client');
          return;
        }
        router.replace(nextPath);
        return;
      }
      router.replace(user.role === 'OPERATOR' ? '/admin' : '/client');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Please check credentials.');
    } finally {
      setBusy(false);
    }
  }

  async function handleQuickSignIn(acctEmail: string, acctPassword: string) {
    setMode('login');
    setEmail(acctEmail);
    setPassword(acctPassword);
    setError(null);
    setBusy(true);
    try {
      const user = await login(acctEmail, acctPassword);
      router.replace(user.role === 'OPERATOR' ? '/admin' : '/client');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f6f9fc] px-4 py-10">
      <div className="mb-6 flex w-full max-w-md items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-400 text-white shadow-sm shadow-sky-200">
            <Layers className="h-4 w-4" />
          </div>
          <span className="text-base font-bold tracking-tight text-slate-900">RecoupOS</span>
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-sky-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Website
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-[28px] border border-slate-200/80 bg-white/95 p-7 shadow-[0_24px_60px_-22px_rgba(14,165,233,0.18)]"
      >
        {/* Mode Tabs */}
        <div className="mb-6 grid grid-cols-2 rounded-2xl bg-slate-100/90 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`rounded-xl py-2 transition ${
              mode === 'login' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-500'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`rounded-xl py-2 transition ${
              mode === 'register' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-500'
            }`}
          >
            Client Sign Up
          </button>
        </div>

        <h1 className="text-xl font-bold tracking-tight text-slate-900">
          {mode === 'login' ? 'Access Your Recovery Vault' : 'Create Client Portal Account'}
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          {mode === 'login'
            ? 'Secured with scrypt password hashing, HttpOnly revocable sessions & strict tenant isolation.'
            : 'Get tenant-isolated access to approve recoveries and download branded PDF reports.'}
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {mode === 'register' && (
            <>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Dr. Adaora Eze"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs text-slate-900 outline-none transition focus:border-sky-400 focus:bg-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Industry Workspace
                </label>
                <PackSelect value={packId} onChange={setPackId} />
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Work Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.ng"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs text-slate-900 outline-none transition focus:border-sky-400 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Password
            </label>
            <input
              type="password"
              required
              minLength={mode === 'register' ? 8 : 6}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs text-slate-900 outline-none transition focus:border-sky-400 focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-400 to-blue-400 py-3 text-xs font-semibold text-white shadow-md shadow-sky-200 transition hover:from-sky-500 hover:to-blue-500 disabled:opacity-50"
          >
            {mode === 'login' ? (
              <>
                <Lock className="h-3.5 w-3.5" />
                {busy ? 'Signing in...' : 'Sign In Securely'}
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                <UserPlus className="h-3.5 w-3.5" />
                {busy ? 'Creating account...' : 'Create Client Account'}
              </>
            )}
          </button>
        </form>

        {/* 1-Click Role-Based Demo Access */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <div className="mb-2.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            <span>Quick Sandbox Access (PostgreSQL Seeded)</span>
            <ShieldCheck className="h-3.5 w-3.5 text-sky-500" />
          </div>
          <div className="space-y-2">
            {QUICK_ACCOUNTS.map((acct) => (
              <button
                key={acct.email}
                type="button"
                disabled={busy}
                onClick={() => void handleQuickSignIn(acct.email, acct.password)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 px-3 py-2 text-left transition hover:border-sky-300 hover:bg-sky-50/50 disabled:opacity-50"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-800">{acct.label}</div>
                  <div className="font-mono text-[10px] text-slate-400">{acct.email}</div>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                    acct.badge === 'OPERATOR'
                      ? 'bg-sky-100 text-sky-700'
                      : 'bg-slate-200/80 text-slate-600'
                  }`}
                >
                  {acct.badge}
                </span>
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading...</div>}>
      <LoginFormInner />
    </Suspense>
  );
}
