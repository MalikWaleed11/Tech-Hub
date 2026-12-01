import Link from "next/link";
import { RetryAlerts, TestAlert } from "@/components/admin/forms";
import { fmtDate } from "@/components/admin/labels";
import { Badge, EmptyState } from "@/components/ui/display";
import { CheckIcon } from "@/components/ui/icons";
import { listProblemNotifications } from "@/server/admin-queries";

export const metadata = { title: "Alerts" };

export default async function AlertsPage() {
  const rows = await listProblemNotifications();
  const failed = rows.filter((r) => r.n.status === "failed" || r.n.status === "dead");
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl">Alerts and emails</h1>
          <p className="text-ink-2">
            Every Discord alert and email is queued and retried automatically (after 1 min, 5 min, 30 min, 2
            h, 6 h, 24 h). Anything that still fails stays here so you never silently miss an order.
          </p>
        </div>
        <TestAlert />
      </div>
      {rows.length === 0 ? (
        <EmptyState icon={<CheckIcon />} title="Everything was delivered">
          No failed or waiting notifications.
        </EmptyState>
      ) : (
        <>
          {failed.length > 0 ? <RetryAlerts ids={failed.map((r) => r.n.id)} /> : null}
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {rows.map(({ n, ref, leadRef }) => (
              <li key={n.id} className="flex flex-col gap-1 p-4 text-sm sm:flex-row sm:items-center sm:gap-4">
                <Badge tone={n.status === "dead" ? "danger" : n.status === "failed" ? "warning" : "neutral"}>
                  {n.status}
                </Badge>
                <span className="font-medium">
                  {n.kind.replace(/_/g, " ")} via {n.channel.replace("_", " ")}
                </span>
                <span className="text-ink-2">
                  {ref && n.orderId ? (
                    <Link href={`/admin/orders/${n.orderId}`} className="text-accent-text">
                      {ref}
                    </Link>
                  ) : (
                    leadRef
                  )}
                </span>
                <span className="flex-1 truncate text-ink-3" title={n.lastError ?? ""}>
                  {n.lastError ?? ""}
                </span>
                <span className="text-ink-3">
                  {n.attempts} tries · {fmtDate(n.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
