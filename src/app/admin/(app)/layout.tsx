import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/shell";
import { dashboardStats } from "@/server/admin-queries";
import { requireAdmin } from "@/server/auth";

export const dynamic = "force-dynamic";

export default async function AdminAppLayout({ children }: { children: ReactNode }) {
  const actor = await requireAdmin();
  const stats = await dashboardStats();
  const attention =
    (stats.counts.new ?? 0) + (stats.counts.deposit_paid ?? 0) + (stats.counts.delivered ?? 0);
  return (
    <AdminShell
      userName={actor.name}
      badges={{
        "/admin/orders": attention,
        "/admin/leads": stats.newLeads,
        "/admin/alerts": stats.failedNotifications,
      }}
    >
      {children}
    </AdminShell>
  );
}
