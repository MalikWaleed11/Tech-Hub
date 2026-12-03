import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { EraseClient, NotesForm } from "@/components/admin/forms";
import { fmtDate, STATUS_LABEL } from "@/components/admin/labels";
import { CarePayment, CopyButton, DesignShare, OrderActions } from "@/components/admin/order-actions";
import { MessageTemplates } from "@/components/admin/templates";
import { buttonClass } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/display";
import { AlertIcon, ArrowLeftIcon, DownloadIcon, ExternalIcon, FileIcon } from "@/components/ui/icons";
import { StatusPill } from "@/components/ui/status-pill";
import { fillTemplate, TEMPLATES, type TemplateId } from "@/config/messages";
import { WEBSITE_TYPES } from "@/config/pricing";
import { SITE } from "@/config/site";
import { formatUsd } from "@/core/money";
import { getOrder } from "@/server/admin-queries";
import { statusLinkFor } from "@/server/crypto";

export const metadata = { title: "Order" };

const TEMPLATE_FOR: Record<string, TemplateId> = {
  new: "approve",
  approved: "depositReminder",
  deposit_paid: "depositThanks",
  in_progress: "delivered",
  delivered: "finalReminder",
  paid_in_full: "thanks",
  declined: "decline",
  cancelled: "decline",
};

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const data = await getOrder(id);
  if (!data) notFound();
  const { order, client, items, payments, events, files, notifications, review } = data;
  const usd = (c: number) => formatUsd(c);
  const status = statusLinkFor(order.id, client.locale);
  const deposit = payments.find((p) => p.kind === "deposit" && p.status !== "void");
  const final = payments.find((p) => p.kind === "final" && p.status !== "void");
  const typeName = WEBSITE_TYPES.find((w) => w.id === order.websiteType)?.name.en ?? order.websiteType;
  const failed = notifications.filter((n) => n.status === "failed" || n.status === "dead");

  const values = {
    name: client.name?.split(" ")[0] || (client.locale === "ar" ? "" : "there"),
    business: client.businessName,
    ref: order.ref,
    total: usd(order.totalCents),
    deposit: usd(order.depositCents),
    final: usd(order.finalCents),
    depositLink: deposit?.link ?? "[approve the order to create the deposit link]",
    finalLink: final?.link ?? "[mark delivered to create the final payment link]",
    statusLink: status,
    days: String(order.deliveryDays),
    care: order.carePlan
      ? client.locale === "ar"
        ? `خطة الرعاية (${usd(order.careMonthlyCents)} شهريًا) تبدأ من الشهر القادم.`
        : `Your care plan (${usd(order.careMonthlyCents)}/month) starts next month.`
      : "",
  };
  const templates = (Object.keys(TEMPLATES) as TemplateId[]).map((tid) => ({
    id: tid,
    label: TEMPLATES[tid].label,
    text: fillTemplate(TEMPLATES[tid][client.locale], values),
  }));

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8">
      <Link
        href="/admin/orders"
        className="inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-ink-2 hover:text-ink"
      >
        <ArrowLeftIcon size={16} /> Orders
      </Link>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="num text-3xl">{order.ref}</h1>
            <StatusPill status={order.status} label={STATUS_LABEL[order.status]} />
            {order.source === "fallback_import" ? <Badge tone="warning">Imported from fallback</Badge> : null}
            {client.erasedAt ? <Badge tone="neutral">Personal data erased</Badge> : null}
          </div>
          <p className="text-ink-2">
            {client.businessName} · {typeName} · placed {fmtDate(order.createdAt)}
          </p>
        </div>
        <div className="flex flex-col items-start sm:items-end">
          <p className="num font-display text-3xl font-light">{usd(order.totalCents)}</p>
          <p className="num text-sm text-ink-3">
            Deposit {usd(order.depositCents)} · at launch {usd(order.finalCents)}
          </p>
        </div>
      </header>

      {failed.length > 0 ? (
        <Link
          href="/admin/alerts"
          className="flex items-center gap-3 rounded-lg border border-danger/30 bg-danger-soft p-4 text-sm"
        >
          <AlertIcon size={18} className="shrink-0 text-danger" />
          {failed.length} notification(s) for this order failed to send. Open Alerts to retry.
        </Link>
      ) : null}

      <Card className="flex flex-col gap-4 p-5">
        <h2 className="text-lg">Next step</h2>
        <OrderActions orderId={order.id} status={order.status} orderRef={order.ref} />
        {!SITE.paypalMe && ["new", "in_progress"].includes(order.status) ? (
          <p className="text-sm text-warning">
            No PayPal.me username set yet, so no payment link will be created. Set it in src/config/site.ts.
          </p>
        ) : null}
      </Card>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-8">
          <Section title="Message to send">
            <MessageTemplates templates={templates} initial={TEMPLATE_FOR[order.status] ?? "approve"} />
          </Section>

          <Section title="Order">
            <ul className="flex flex-col gap-2 text-sm">
              {items.map((i) => (
                <li key={i.id} className="flex justify-between gap-4">
                  <span className={i.kind === "website" ? "font-semibold" : ""}>
                    {i.name}
                    {i.quantity > 1 ? ` × ${i.quantity}` : ""}
                  </span>
                  <span className={i.included ? "text-success" : "num"}>
                    {i.included ? "Included" : usd(i.totalCents)}
                  </span>
                </li>
              ))}
              <li className="mt-2 flex justify-between gap-4 border-t border-line pt-2 font-semibold">
                <span>Total</span>
                <span className="num">{usd(order.totalCents)}</span>
              </li>
            </ul>
            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              <Detail label="Delivery">
                {order.deliveryDays} days{order.rush ? " (rush)" : ""}
              </Detail>
              <Detail label="Care plan">
                {order.carePlan ? `${usd(order.careMonthlyCents)}/month` : "No"}
              </Detail>
              <Detail label="Client saw prices in">
                {order.displayCurrency}
                {order.fxRate ? ` @ ${order.fxRate} (${order.fxDate}, ${order.fxSource})` : ""}
              </Detail>
              <Detail label="Price list">{order.pricingVersion}</Detail>
            </dl>
            {order.notes ? (
              <div className="mt-4 rounded-md bg-band p-4 text-sm">
                <p className="mb-1 font-semibold">Client notes</p>
                <p className="whitespace-pre-wrap">{order.notes}</p>
              </div>
            ) : null}
          </Section>

          <Section title="Payments">
            {payments.length === 0 ? (
              <p className="text-sm text-ink-3">
                No payment requests yet. Approving the order creates the deposit request.
              </p>
            ) : (
              <ul className="flex flex-col divide-y divide-line text-sm">
                {payments.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                    <span className="w-16 font-semibold capitalize">{p.kind}</span>
                    <span className="num">{usd(p.amountCents)}</span>
                    <Badge
                      tone={
                        p.status === "paid" ? "success" : p.status === "requested" ? "warning" : "neutral"
                      }
                    >
                      {p.status}
                    </Badge>
                    <span className="flex-1 text-ink-3">
                      {p.paidAt ? `paid ${fmtDate(p.paidAt)}` : p.period ? p.period.slice(0, 7) : ""}
                      {p.reference ? ` · ${p.reference}` : ""}
                    </span>
                    {p.link && p.status === "requested" ? (
                      <CopyButton text={p.link} label="Copy link" />
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
            {order.carePlan && order.status === "paid_in_full" ? (
              <div className="mt-4 border-t border-line pt-4">
                <CarePayment orderId={order.id} />
              </div>
            ) : null}
            <Link
              href={`/admin/orders/${order.id}/invoice`}
              className={buttonClass({ variant: "ghost", size: "sm", className: "-ms-3 mt-3 self-start" })}
            >
              <FileIcon size={16} /> Invoice and receipts
            </Link>
          </Section>

          {["deposit_paid", "in_progress", "delivered"].includes(order.status) ? (
            <Section title="First design">
              <DesignShare orderId={order.id} current={order.designUrl} />
              {order.designApprovedAt ? (
                <p className="mt-2 text-sm font-medium text-success">
                  Client approved it {fmtDate(order.designApprovedAt)}.
                </p>
              ) : null}
            </Section>
          ) : null}

          <Section title="History">
            <ol className="flex flex-col gap-3 text-sm">
              {events.map((e) => (
                <li key={e.id} className="flex gap-3">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-line-strong" />
                  <span className="flex-1">
                    <b className="font-semibold">{e.type.replace(/_/g, " ")}</b>
                    {e.fromStatus && e.toStatus
                      ? ` (${STATUS_LABEL[e.fromStatus]} → ${STATUS_LABEL[e.toStatus]})`
                      : ""}
                    <span className="text-ink-3"> · {e.actor}</span>
                  </span>
                  <time className="shrink-0 text-ink-3">{fmtDate(e.createdAt)}</time>
                </li>
              ))}
            </ol>
          </Section>
        </div>

        <div className="flex min-w-0 flex-col gap-8">
          <Section title="Client">
            <dl className="flex flex-col gap-2 text-sm">
              <Detail label="Business">{client.businessName}</Detail>
              {client.name ? <Detail label="Name">{client.name}</Detail> : null}
              <Detail label={`Reply on ${client.channel}`}>
                <span dir="ltr" className="font-semibold">
                  {client.contact}
                </span>
              </Detail>
              {client.email && client.channel !== "email" ? (
                <Detail label="Email">{client.email}</Detail>
              ) : null}
              <Detail label="Language">{client.locale === "ar" ? "Arabic" : "English"}</Detail>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <CopyButton text={client.contact} label="Copy contact" />
              {client.channel === "whatsapp" ? (
                <a
                  href={`https://wa.me/${client.contact.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass({ variant: "secondary", size: "sm" })}
                >
                  Open WhatsApp <ExternalIcon size={14} />
                </a>
              ) : null}
              {client.channel === "email" || client.email ? (
                <a
                  href={`mailto:${client.channel === "email" ? client.contact : client.email}?subject=${encodeURIComponent(`Your order ${order.ref}`)}`}
                  className={buttonClass({ variant: "secondary", size: "sm" })}
                >
                  Email
                </a>
              ) : null}
            </div>
          </Section>

          <Section title="Status page">
            <p className="break-all rounded-md bg-sunken p-3 font-mono text-xs" dir="ltr">
              {status}
            </p>
            <div className="mt-3 flex gap-2">
              <CopyButton text={status} label="Copy link" />
              <a
                href={status}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClass({ variant: "ghost", size: "sm" })}
              >
                Open <ExternalIcon size={14} />
              </a>
            </div>
          </Section>

          <Section title="Files from the client">
            {files.length === 0 ? (
              <p className="text-sm text-ink-3">None yet. Clients upload from their status page.</p>
            ) : (
              <ul className="flex flex-col gap-2 text-sm">
                {files.map((f) => (
                  <li key={f.id}>
                    <a
                      href={`/admin/files/${f.id}`}
                      className="flex items-center gap-2 font-medium text-accent-text hover:underline"
                    >
                      <DownloadIcon size={15} />
                      {f.originalName ?? f.pathname.split("/").pop()}
                      <span className="text-ink-3">({Math.ceil(f.sizeBytes / 1024)} KB)</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="Notes">
            <NotesForm orderId={order.id} initial={order.adminNotes ?? ""} />
          </Section>

          {review ? (
            <Section title="Review">
              <p className="text-sm">
                {"★".repeat(review.rating)} “{review.body}”
              </p>
              <p className="mt-2 text-sm text-ink-3">
                {review.permissionToPublish ? "Allowed on the site." : "Not for publishing."}{" "}
                <Link href="/admin/reviews" className="text-accent-text">
                  Manage reviews
                </Link>
              </p>
            </Section>
          ) : null}

          <Section title="Privacy">
            <p className="mb-3 text-sm text-ink-2">
              If the client asks for their data, download it here. If they ask to be forgotten, erase it.
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href={`/admin/export?client=${client.id}`}
                className={buttonClass({ variant: "secondary", size: "sm" })}
              >
                <DownloadIcon size={15} /> Download their data
              </a>
              {!client.erasedAt ? <EraseClient clientId={client.id} business={client.businessName} /> : null}
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5">
      <h2 className="text-lg">{title}</h2>
      {children}
    </section>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col">
      <dt className="text-xs font-medium text-ink-3">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
