import type { Metadata } from 'next';
import { AppShell } from '@/components/AppShell';
import './globals.css';

export const metadata: Metadata = {
  title: 'RecoupOS — Autonomous Revenue-Recovery GaaS OS (Nigeria)',
  description:
    'One horizontal revenue-recovery & leakage-control GaaS engine powering 5 Nigerian industries: Healthcare HMOs, Wholesale Trade, Logistics/Ports, Estates, and MFBs.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
