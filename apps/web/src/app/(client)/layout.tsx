import Link from 'next/link';
import { ArrowLeft, Layers } from 'lucide-react';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3.5 lg:px-8">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-400 text-white shadow-sm shadow-sky-200">
                <Layers className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold text-slate-900">RecoupOS</span>
            </Link>
            <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[10px] font-semibold text-sky-600 ring-1 ring-sky-200/70">
              Client Portal
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <Link
              href="/"
              className="inline-flex items-center gap-1 font-medium text-slate-500 hover:text-sky-600"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Website
            </Link>
            <Link
              href="/admin"
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:border-sky-300 hover:text-sky-600"
            >
              Switch to Operator View
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8 lg:px-8">{children}</main>
    </div>
  );
}
