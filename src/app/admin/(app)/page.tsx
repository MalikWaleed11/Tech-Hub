import Link from "next/link";
import { fmtDay, STATUS_LABEL } from "@/components/admin/labels";
import { buttonClass } from "@/components/ui/button";
import { Card, EmptyState } from "@/components/ui/display";
import { AlertIcon, ArrowRightIcon, CardIcon } from "@/components/ui/icons";
import { StatusPill } from "@/components/ui/status-pill";
import { SITE } from "@/config/site";
import { formatUsd } from "@/core/money";
import type { OrderStatus } from "@/core/order-status";
import { dashboardStats, listOrders } from "@/server/admin-queries";

export const metadata = { title: "Dashboard" };

const PIPELINE: OrderStatus[] = ["new", "approved", "deposit_paid", "in_progress", "delivered"];

export default async function Dashboard() {
  const [s, attention] = await Promise.all([dashboardStats(), listOrders({ filter: "attention" })]);
  const tiles = [
    {
      label: "Needs you",
      value: String(attention.length),
      note: "new, deposit paid or delivered",
      href: "/admin/orders?filter=attention",
    },
    {
      label: "Outstanding payments",
      value: formatUsd(s.outstandingCents),
      note: `${s.outstandingCount} payment link(s) unpaid`,
      href: "/admin/orders?filter=approved",
    },
    {
      label: "Paid this month",
      value: formatUsd(s.revenueThisMonthCents),
      note: "deposits, final and care payments",
    },
    {
      label: "Average order",
      value: formatUsd(s.averageOrderCents),
      note: `across ${s.wonOrders} won order(s)`,
    },
  ];
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10">
      <h1 className="text-3xl">Dashboard</h1>

      {!SITE.paypalMe ? (
        <p
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning-soft p-4 text-sm"
        >
          <AlertIcon size={18} className="mt-0.5 shrink-0 text-warning" />
          <span>
            <b>Add your PayPal.me username</b> in <code>src/config/site.ts</code> (<code>paypalMe</code>).
            Until then, approving an order can't create a payment link.
          </span>
        </p>
      ) : null}
      {s.failedNotifications > 0 ? (
        <Link
          href="/admin/alerts"
          className="flex items-center gap-3 rounded-lg border border-danger/30 bg-danger-soft p-4 text-sm font-medium"
        >
          <AlertIcon size={18} className="shrink-0 text-danger" />
          <span className="flex-1">
            {s.failedNotifications} alert(s) or email(s) failed to send. You might be missing an order
            notification.
          </span>
          <ArrowRightIcon size={16} />
        </Link>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {tiles.map((t) => {
          const inner = (
            <>
              <p className="text-sm font-medium text-ink-2">{t.label}</p>
              <p className="num font-display text-2xl font-light sm:text-3xl">{t.value}</p>
              <p className="text-xs text-ink-3">{t.note}</p>
            </>
          );
          return t.href ? (
            <Link
              key={t.label}
              href={t.href}
              className="flex flex-col gap-1.5 rounded-lg border border-line bg-surface p-4 shadow-1 transition hover:border-line-strong sm:p-5"
            >
              {inner}
            </Link>
          ) : (
            <Card key={t.label} className="flex flex-col gap-1.5 p-4 sm:p-5">
              {inner}
            </Card>
          );
        })}
      </div>

      <section aria-labelledby="pipe-title" className="flex flex-col gap-4">
        <h2 id="pipe-title" className="text-xl">
          Pipeline
        </h2>
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {PIPELINE.map((st) => (
            <li key={st}>
              <Link
                href={`/admin/orders?filter=${st}`}
                className="flex flex-col gap-1 rounded-lg border border-line bg-surface p-4 hover:border-line-strong"
              >
                <span className="num font-display text-2xl font-light">{s.counts[st] ?? 0}</span>
                <span className="text-sm text-ink-2">{STATUS_LABEL[st]}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="att-title" className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 id="att-title" className="text-xl">
            Needs you
          </h2>
          <Link href="/admin/orders" className="text-sm font-semibold text-accent-text">
            All orders
          </Link>
        </div>
        {attention.length === 0 ? (
          <EmptyState icon={<CardIcon />} title="Nothing waiting on you">
            New orders, paid deposits and delivered sites waiting for final payment show up here.
          </EmptyState>
        ) : (
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {attention.slice(0, 8).map((o) => (
              <li key={o.id}>
                <Link
                  href={`/admin/orders/${o.id}`}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-ink/[0.03]"
                >
                  <span className="num w-20 font-semibold">{o.ref}</span>
                  <span className="min-w-0 flex-1 truncate">{o.business}</span>
                  <StatusPill status={o.status} label={STATUS_LABEL[o.status]} />
                  <span className="num w-20 text-end font-medium">{formatUsd(o.totalCents)}</span>
                  <span className="w-16 text-end text-sm text-ink-3">{fmtDay(o.createdAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Link href="/admin/orders" className={buttonClass({ variant: "secondary", className: "self-start" })}>
          Open orders
        </Link>
      </section>
    </div>
  );
}
