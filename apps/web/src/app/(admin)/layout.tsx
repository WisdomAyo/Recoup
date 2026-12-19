import { AppShell } from '@/components/AppShell';
import { AuthGuard } from '@/components/AuthGuard';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard requiredRole="OPERATOR">
      <AppShell>{children}</AppShell>
    </AuthGuard>
  );
}
