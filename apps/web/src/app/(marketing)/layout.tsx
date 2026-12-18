import Link from 'next/link';
import { MarketingNavbar } from '@/components/MarketingNavbar';

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <MarketingNavbar />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-slate-200/70 bg-white/70 py-10 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 text-xs text-slate-400 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800">RecoupOS</span>
            <span>· Built for Nigerian Businesses · NDPA 2023 Compliant</span>
          </div>
          <div className="flex flex-wrap gap-5">
            <Link href="/how-it-works" className="hover:text-sky-600">
              How It Works
            </Link>
            <Link href="/industries" className="hover:text-sky-600">
              Industries
            </Link>
            <Link href="/pricing" className="hover:text-sky-600">
              Pricing
            </Link>
            <Link href="/client" className="hover:text-sky-600">
              Client Portal
            </Link>
            <Link href="/admin" className="hover:text-sky-600">
              Operator Console
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
