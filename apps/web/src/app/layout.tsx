import type { Metadata } from 'next';
import { AuthProvider } from '@/components/AuthProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'RecoupOS — Recover Trapped Business Revenue Automatically (Nigeria)',
  description:
    'Pay ₦0 upfront. Autonomous AI revenue-recovery agents for Nigerian hospitals, wholesalers, logistics fleets, estates, and MFBs.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning className="min-h-screen text-slate-900 antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
