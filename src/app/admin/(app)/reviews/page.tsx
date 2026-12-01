import Link from "next/link";
import { ReviewToggle } from "@/components/admin/forms";
import { fmtDate } from "@/components/admin/labels";
import { Badge, EmptyState } from "@/components/ui/display";
import { MessageIcon } from "@/components/ui/icons";
import { listReviews } from "@/server/admin-queries";

export const metadata = { title: "Reviews" };

export default async function ReviewsPage() {
  const rows = await listReviews();
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div>
        <h1 className="text-3xl">Reviews</h1>
        <p className="text-ink-2">
          Clients can leave a review on their status page once their site is delivered. A review appears on
          your site only if they gave permission AND you show it here.
        </p>
      </div>
      {rows.length === 0 ? (
        <EmptyState icon={<MessageIcon />} title="No reviews yet">
          The “What clients say” section stays hidden on your site until you show at least one real review.
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map(({ review: r, ref, business }) => (
            <li key={r.id} className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-semibold text-accent-text">{"★".repeat(r.rating)}</span>
                <span className="font-semibold">{r.displayName}</span>
                {r.businessLabel ? <span className="text-ink-2">· {r.businessLabel}</span> : null}
                {r.approvedAt ? <Badge tone="success">On the site</Badge> : <Badge>Hidden</Badge>}
              </div>
              <blockquote className="text-lg">“{r.body}”</blockquote>
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-ink-3">
                <span>
                  {business} ·{" "}
                  <Link href={`/admin/orders/${r.orderId}`} className="text-accent-text">
                    {ref}
                  </Link>{" "}
                  · {fmtDate(r.createdAt)}
                </span>
                <ReviewToggle
                  reviewId={r.id}
                  approved={Boolean(r.approvedAt)}
                  allowed={r.permissionToPublish}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
