import { redirect } from 'next/navigation';
import { requireRole } from '../../lib/auth-server';
import { dashboardFor } from '../../lib/edge-safe';

export default async function DashboardRedirect() {
  const user = await requireRole(['contractor', 'labor', 'admin']);
  redirect(dashboardFor(user.role));
}
