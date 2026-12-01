import Link from "next/link";
import { fmtDay, STATUS_LABEL } from "@/components/admin/labels";
import { EmptyState } from "@/components/ui/display";
import { SearchIcon } from "@/components/ui/icons";
import { StatusPill } from "@/components/ui/status-pill";
import { WEBSITE_TYPES } from "@/config/pricing";
import { formatUsd } from "@/core/money";
import { isOrderStatus } from "@/core/order-status";
import { cn } from "@/lib/cn";
import { listOrders, type OrderFilter, type OrderSort, statusCounts } from "@/server/admin-queries";

export const metadata = { title: "Orders" };

const FILTERS: { id: OrderFilter; label: string }[] = [
  { id: "attention", label: "Needs me" },
  { id: "all", label: "All" },
  { id: "new", label: "New" },
  { id: "approved", label: "Approved" },
  { id: "deposit_paid", label: "Deposit paid" },
  { id: "in_progress", label: "In progress" },
  { id: "delivered", label: "Delivered" },
  { id: "paid_in_full", label: "Done" },
  { id: "declined", label: "Declined" },
  { id: "cancelled", label: "Cancelled" },
];

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const filter: OrderFilter =
    sp.filter === "attention" || sp.filter === "all" || isOrderStatus(sp.filter)
      ? (sp.filter as OrderFilter)
      : "attention";
  const sort: OrderSort = sp.sort === "oldest" || sp.sort === "total" ? sp.sort : "newest";
  const q = (sp.q ?? "").slice(0, 100);
  const [orders, counts] = await Promise.all([listOrders({ filter, q, sort }), statusCounts()]);
  const attention = (counts.new ?? 0) + (counts.deposit_paid ?? 0) + (counts.delivered ?? 0);
  const total = Object.values(counts).reduce((a, b) => a + (b ?? 0), 0);
  const href = (patch: Record<string, string>) => {
    const p = new URLSearchParams({ filter, sort, ...(q ? { q } : {}), ...patch });
    return `/admin/orders?${p}`;
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <h1 className="text-3xl">Orders</h1>

      <nav aria-label="Filter by status" className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none]">
        <ul className="flex gap-1.5">
          {FILTERS.map((f) => {
            const n =
              f.id === "attention"
                ? attention
                : f.id === "all"
                  ? total
                  : (counts[f.id as keyof typeof counts] ?? 0);
            return (
              <li key={f.id}>
                <Link
                  href={href({ filter: f.id })}
                  aria-current={filter === f.id ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-md border px-3 text-sm font-medium",
                    filter === f.id
                      ? "border-ink bg-ink text-bg"
                      : "border-line bg-surface text-ink-2 hover:border-line-strong",
                  )}
                >
                  {f.label}
                  <span className="num text-xs opacity-70">{n}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <form method="get" className="flex flex-col gap-3 sm:flex-row">
        <input type="hidden" name="filter" value={filter} />
        <label className="relative flex-1">
          <span className="sr-only">Search orders</span>
          <SearchIcon
            size={18}
            className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-ink-3"
          />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search by ref, business, name, contact or email"
            className="min-h-12 w-full rounded-md border border-line-strong bg-surface ps-10 pe-3 text-base"
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-ink-2">Sort</span>
          <select
            name="sort"
            defaultValue={sort}
            className="min-h-12 rounded-md border border-line-strong bg-surface px-3 text-base"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="total">Highest total</option>
          </select>
        </label>
        <button type="submit" className="min-h-12 rounded-md bg-ink px-5 font-semibold text-bg">
          Search
        </button>
      </form>

      {orders.length === 0 ? (
        <EmptyState icon={<SearchIcon />} title={q ? "No orders match your search" : "No orders here"}>
          {q ? "Try a shorter search, or check the All filter." : "Orders with this status will appear here."}
        </EmptyState>
      ) : (
        <div className="overflow-hidden rounded-lg border border-line bg-surface">
          <table className="w-full text-sm">
            <caption className="sr-only">Orders</caption>
            <thead className="hidden border-b border-line bg-band text-start text-xs font-semibold uppercase tracking-wide text-ink-3 md:table-header-group">
              <tr>
                <th scope="col" className="px-4 py-3 text-start">
                  Ref
                </th>
                <th scope="col" className="px-4 py-3 text-start">
                  Business
                </th>
                <th scope="col" className="px-4 py-3 text-start">
                  Website
                </th>
                <th scope="col" className="px-4 py-3 text-start">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 text-end">
                  Total
                </th>
                <th scope="col" className="px-4 py-3 text-end">
                  Placed
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr
                  key={o.id}
                  className="relative flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 hover:bg-ink/[0.03] md:table-row md:p-0"
                >
                  <td className="num font-semibold md:px-4 md:py-3">
                    <Link href={`/admin/orders/${o.id}`} className="after:absolute after:inset-0">
                      {o.ref}
                    </Link>
                  </td>
                  <td className="min-w-0 flex-1 truncate md:max-w-56 md:px-4 md:py-3">{o.business}</td>
                  <td className="hidden text-ink-2 md:table-cell md:px-4 md:py-3">
                    {WEBSITE_TYPES.find((w) => w.id === o.websiteType)?.name.en ?? o.websiteType}
                  </td>
                  <td className="md:px-4 md:py-3">
                    <StatusPill status={o.status} label={STATUS_LABEL[o.status]} />
                  </td>
                  <td className="num w-full text-ink-2 md:w-auto md:px-4 md:py-3 md:text-end md:font-medium md:text-ink">
                    {formatUsd(o.totalCents)}
                    <span className="ms-2 text-ink-3 md:hidden">· {fmtDay(o.createdAt)}</span>
                  </td>
                  <td className="hidden text-end text-ink-3 md:table-cell md:px-4 md:py-3">
                    {fmtDay(o.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
