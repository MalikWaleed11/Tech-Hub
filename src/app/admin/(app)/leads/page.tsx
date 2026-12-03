import { LeadStatus } from "@/components/admin/forms";
import { fmtDate } from "@/components/admin/labels";
import { EmptyState } from "@/components/ui/display";
import { DownloadIcon, UserIcon } from "@/components/ui/icons";
import { listLeads } from "@/server/admin-queries";

export const metadata = { title: "Leads" };

export default async function LeadsPage() {
  const leads = await listLeads();
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <div>
        <h1 className="text-3xl">Free mockup requests</h1>
        <p className="text-ink-2">People who asked for a free homepage mockup. Mark them as you go.</p>
      </div>
      {leads.length === 0 ? (
        <EmptyState icon={<UserIcon />} title="No requests yet">
          Requests from the “Get a free mockup” form show up here, and you get a Discord alert for each one.
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {leads.map((l) => (
            <li
              key={l.id}
              className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="flex flex-col gap-1 text-sm">
                <p className="font-display text-lg font-light">
                  {l.businessName} <span className="num text-sm font-normal text-ink-3">{l.ref}</span>
                </p>
                <p className="text-ink-2">
                  {l.businessType} ·{" "}
                  {l.need === "new" ? "new website" : l.need === "redesign" ? "redesign" : "not sure"}
                  {l.planInterest ? ` · interested in ${l.planInterest}` : ""} ·{" "}
                  {l.locale === "ar" ? "Arabic" : "English"}
                </p>
                <p>
                  {l.name ? `${l.name} · ` : ""}
                  {l.channel}: <b dir="ltr">{l.contact}</b>
                </p>
                {l.currentWebsite ? (
                  <a
                    href={l.currentWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent-text underline"
                  >
                    {l.currentWebsite}
                  </a>
                ) : null}
                {l.message ? (
                  <p className="mt-1 whitespace-pre-wrap rounded-md bg-band p-3">{l.message}</p>
                ) : null}
                {l.files.length ? (
                  <ul className="mt-1 flex flex-col gap-1" aria-label="Files sent with this request">
                    {l.files.map((f) => (
                      <li key={f.id}>
                        <a
                          href={`/admin/files/${f.id}`}
                          className="inline-flex min-h-9 items-center gap-2 font-medium text-accent-text hover:underline"
                        >
                          <DownloadIcon size={15} />
                          <span dir="auto">{f.originalName ?? f.pathname.split("/").pop()}</span>
                          <span className="text-ink-3">({Math.ceil(f.sizeBytes / 1024)} KB)</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <p className="text-xs text-ink-3">{fmtDate(l.createdAt)}</p>
              </div>
              <LeadStatus leadId={l.id} status={l.status} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
