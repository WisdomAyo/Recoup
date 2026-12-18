import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'RecoupOS — Autonomous Revenue-Recovery GaaS OS (Nigeria)',
  description:
    'One horizontal revenue-recovery & leakage-control GaaS engine powering 5 Nigerian industries: Healthcare HMOs, Wholesale Trade, Logistics/Ports, Estates, and MFBs.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#070b14] text-slate-100 antialiased">{children}</body>
    </html>
  );
}
