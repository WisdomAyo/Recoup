'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Lock, ShieldAlert } from 'lucide-react';
import { useAuth } from './AuthProvider';

interface AuthGuardProps {
  children: React.ReactNode;
  requiredRole?: 'OPERATOR' | 'ANY';
}

export function AuthGuard({ children, requiredRole = 'ANY' }: AuthGuardProps) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname || '/admin')}`);
    }
  }, [loading, user, router, pathname]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f9fc] p-6">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 text-xs font-medium text-slate-500 shadow-sm">
          <Lock className="h-4 w-4 animate-pulse text-sky-500" />
          Verifying secure session...
        </div>
      </div>
    );
  }

  if (requiredRole === 'OPERATOR' && user.role !== 'OPERATOR') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f9fc] p-6">
        <div className="max-w-md rounded-3xl border border-rose-200/80 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-slate-900">Operator Access Only (403)</h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            You are signed in as <strong>{user.fullName}</strong> ({user.email}) with tenant-isolated{' '}
            <strong>Client Portal</strong> permissions. Operator back-office routes are restricted.
          </p>
          <div className="mt-6 flex items-center justify-center gap-2.5">
            <Link
              href="/client"
              className="rounded-xl bg-gradient-to-r from-sky-400 to-blue-400 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:from-sky-500 hover:to-blue-500"
            >
              Go to My Client Portal
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 hover:border-sky-300"
            >
              Switch Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
