import { ImportFallback } from "@/components/admin/forms";
import { fmtDate } from "@/components/admin/labels";
import { buttonClass } from "@/components/ui/button";
import { DownloadIcon } from "@/components/ui/icons";
import { SITE } from "@/config/site";
import { listAudit } from "@/server/admin-queries";

export const metadata = { title: "Data" };

const TABLES = ["orders", "clients", "payments", "orderItems", "mockupRequests", "reviews"];

export default async function DataPage() {
  const audit = await listAudit(50);
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-10">
      <h1 className="text-3xl">Your data</h1>

      <section className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5">
        <h2 className="text-lg">Download everything</h2>
        <p className="text-sm text-ink-2">
          A full copy of your business data. Keep it somewhere safe; it contains clients' details.
        </p>
        <div className="flex flex-wrap gap-2">
          <a href="/admin/export?format=json" className={buttonClass({ size: "sm" })}>
            <DownloadIcon size={15} /> All data (JSON)
          </a>
          {TABLES.map((t) => (
            <a
              key={t}
              href={`/admin/export?format=csv&table=${t}`}
              className={buttonClass({ variant: "secondary", size: "sm" })}
            >
              {t} (CSV)
            </a>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5">
        <h2 className="text-lg">Import an order that arrived while the database was down</h2>
        <ImportFallback />
      </section>

      <section className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-5 text-sm">
        <h2 className="text-lg">Retention (automatic, daily)</h2>
        <ul className="list-disc ps-5 text-ink-2">
          <li>Declined and cancelled orders are deleted after {SITE.retention.closedOrdersMonths} months.</li>
          <li>Free mockup requests are deleted after {SITE.retention.mockupLeadsMonths} months.</li>
          <li>
            Completed orders keep their amounts, but clients' personal details are erased after{" "}
            {SITE.retention.paidOrdersYears} years.
          </li>
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg">Admin activity</h2>
        <ul className="divide-y divide-line rounded-lg border border-line bg-surface text-sm">
          {audit.map((a) => (
            <li key={a.id} className="flex flex-wrap gap-x-4 gap-y-1 px-4 py-2.5">
              <span className="font-medium">{a.action.replace(/_/g, " ")}</span>
              <span className="text-ink-2">{a.targetType ? `${a.targetType}` : ""}</span>
              <span className="flex-1 text-ink-3">{a.actor}</span>
              <time className="text-ink-3">{fmtDate(a.createdAt)}</time>
            </li>
          ))}
          {audit.length === 0 ? (
            <li className="px-4 py-6 text-center text-ink-3">No admin actions yet.</li>
          ) : null}
        </ul>
      </section>
    </div>
  );
}
