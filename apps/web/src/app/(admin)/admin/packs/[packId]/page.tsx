import { notFound } from 'next/navigation';
import { PackWorkspaceView } from '@/components/PackWorkspaceView';
import type { IndustryPackId } from '@/lib/api-client';

const VALID_PACKS: readonly IndustryPackId[] = [
  'healthcare_hmo',
  'wholesale_trade',
  'logistics_ports',
  'estates_facilities',
  'credit_mfb',
];

export default async function AdminPackDetailPage({
  params,
}: {
  params: Promise<{ packId: string }>;
}) {
  const { packId } = await params;
  if (!VALID_PACKS.includes(packId as IndustryPackId)) {
    notFound();
  }
  return <PackWorkspaceView packId={packId as IndustryPackId} />;
}
