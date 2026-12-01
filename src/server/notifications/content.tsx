import "server-only";
import { desc, eq } from "drizzle-orm";
import type { ReactElement } from "react";
import { WEBSITE_TYPES } from "@/config/pricing";
import { SITE } from "@/config/site";
import { formatUsd } from "@/core/money";
import { EMAIL_COPY, fill } from "@/emails/copy";
import { EmailLayout, P, Rows } from "@/emails/layout";
import { statusLinkFor } from "../crypto";
import { db } from "../db";
import { clients, mockupRequests, orderItems, orders, payments } from "../db/schema";
import { env } from "../env";

/** Everything a message about an order might need, loaded fresh at send time. */
export async function loadOrderContext(orderId: string) {
  const database = db();
  const [row] = await database
    .select({ order: orders, client: clients })
    .from(orders)
    .innerJoin(clients, eq(clients.id, orders.clientId))
    .where(eq(orders.id, orderId))
    .limit(1);
  if (!row) return null;
  const items = await database
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId))
    .orderBy(orderItems.position);
  const pays = await database
    .select()
    .from(payments)
    .where(eq(payments.orderId, orderId))
    .orderBy(desc(payments.createdAt));
  return { ...row, items, payments: pays };
}

export type OrderContext = NonNullable<Awaited<ReturnType<typeof loadOrderContext>>>;

export interface DiscordMessage {
  content?: string;
  embeds: {
    title: string;
    url?: string;
    description?: string;
    color: number;
    fields?: { name: string; value: string; inline?: boolean }[];
    footer?: { text: string };
  }[];
}

export interface EmailMessage {
  to: string;
  subject: string;
  react: ReactElement;
  replyTo?: string;
}

const BLUE = 0x2448ff;
const GREEN = 0x17703f;
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

function adminUrl(path: string) {
  return `${env().APP_URL}/admin${path}`;
}

/* ---------- Owner alerts ---------- */

export function ownerOrderDiscord(ctx: OrderContext, kind: string): DiscordMessage {
  const { order, client, items } = ctx;
  if (kind === "design_approved") {
    return {
      embeds: [
        {
          title: `Design approved · ${order.ref}`,
          url: adminUrl(`/orders/${order.id}`),
          description: `${clip(client.businessName, 200)} approved the first design. Time to build.`,
          color: GREEN,
        },
      ],
    };
  }
  const extras = items
    .filter((i) => i.kind !== "website")
    .map(
      (i) =>
        `${i.included ? "✓" : "+"} ${i.name}${i.quantity > 1 ? ` ×${i.quantity}` : ""}${i.included ? "" : ` (${formatUsd(i.totalCents)})`}`,
    )
    .join("\n");
  const type = WEBSITE_TYPES.find((t) => t.id === order.websiteType)?.name.en ?? order.websiteType;
  return {
    embeds: [
      {
        title: `New order ${order.ref} · ${formatUsd(order.totalCents)}`,
        url: adminUrl(`/orders/${order.id}`),
        color: BLUE,
        fields: [
          { name: "Website", value: type, inline: true },
          { name: "Deposit", value: formatUsd(order.depositCents), inline: true },
          {
            name: "Delivery",
            value: `${order.deliveryDays} days${order.rush ? " (rush)" : ""}`,
            inline: true,
          },
          { name: "Extras", value: clip(extras || "None", 1000) },
          { name: "Business", value: clip(client.businessName, 200), inline: true },
          { name: `Reply on ${client.channel}`, value: clip(client.contact, 200), inline: true },
          ...(order.carePlan
            ? [{ name: "Care plan", value: `Yes, ${formatUsd(order.careMonthlyCents)}/month` }]
            : []),
          ...(order.notes ? [{ name: "Notes", value: clip(order.notes, 1000) }] : []),
        ],
        footer: { text: `Viewed in ${order.displayCurrency}. Approve or decline in the admin.` },
      },
    ],
  };
}

export function ownerOrderEmail(ctx: OrderContext, kind: string): EmailMessage {
  const d = ownerOrderDiscord(ctx, kind).embeds[0];
  if (!d) throw new Error("Order alert has no content");
  return {
    to: SITE.ownerEmail,
    subject: d.title,
    react: (
      <EmailLayout
        locale="en"
        preview={d.title}
        heading={d.title}
        action={{ label: "Open in admin", href: d.url ?? adminUrl("") }}
      >
        {d.description ? <P>{d.description}</P> : null}
        {d.fields ? <Rows rows={d.fields.map((f) => [f.name, f.value] as [string, string])} /> : null}
      </EmailLayout>
    ),
  };
}

export async function ownerMockupMessages(
  mockupId: string,
): Promise<{ discord: DiscordMessage; email: EmailMessage } | null> {
  const [m] = await db().select().from(mockupRequests).where(eq(mockupRequests.id, mockupId)).limit(1);
  if (!m) return null;
  const title = `Free mockup request ${m.ref}`;
  const fields = [
    { name: "Business", value: clip(m.businessName, 200), inline: true },
    { name: "Type", value: m.businessType, inline: true },
    { name: "Need", value: m.need, inline: true },
    { name: `Reply on ${m.channel}`, value: clip(m.contact, 200), inline: true },
    ...(m.planInterest ? [{ name: "Interested in", value: m.planInterest, inline: true }] : []),
    ...(m.currentWebsite ? [{ name: "Current site", value: clip(m.currentWebsite, 300) }] : []),
    ...(m.message ? [{ name: "Message", value: clip(m.message, 1000) }] : []),
  ];
  const url = adminUrl(`/leads`);
  return {
    discord: { embeds: [{ title, url, color: 0x8a5300, fields }] },
    email: {
      to: SITE.ownerEmail,
      subject: title,
      react: (
        <EmailLayout locale="en" preview={title} heading={title} action={{ label: "Open leads", href: url }}>
          <Rows rows={fields.map((f) => [f.name, f.value] as [string, string])} />
        </EmailLayout>
      ),
    },
  };
}

/* ---------- Client emails ---------- */

export function clientEmail(ctx: OrderContext, kind: string): EmailMessage | null {
  const { order, client } = ctx;
  if (!client.email || client.erasedAt) return null;
  const locale = client.locale;
  const c = EMAIL_COPY[locale];
  const usd = (cents: number) => formatUsd(cents, locale);
  const status = statusLinkFor(order.id, locale);
  const statusAction: { label: string; href: string } = { label: c.status, href: status };
  const deposit = ctx.payments.find((p) => p.kind === "deposit" && p.status === "requested");
  const final = ctx.payments.find((p) => p.kind === "final" && p.status === "requested");
  const type = WEBSITE_TYPES.find((t) => t.id === order.websiteType)?.name[locale] ?? order.websiteType;
  const rows: [string, string][] = [
    [c.ref, order.ref],
    [c.website, type],
    [c.total, usd(order.totalCents)],
    [c.deposit, usd(order.depositCents)],
    [c.final, usd(order.finalCents)],
    [c.delivery, fill(c.days, { days: order.deliveryDays })],
  ];
  const v = {
    ref: order.ref,
    hours: SITE.reply.hours,
    deposit: usd(order.depositCents),
    final: usd(order.finalCents),
  };
  const make = (
    subject: string,
    heading: string,
    body: ReactElement,
    action = statusAction,
  ): EmailMessage => ({
    to: client.email as string,
    subject: fill(subject, v),
    replyTo: SITE.contact.email,
    react: (
      <EmailLayout locale={locale} preview={fill(subject, v)} heading={heading} action={action}>
        {body}
      </EmailLayout>
    ),
  });

  switch (kind) {
    case "order_received":
      return make(
        c.receivedSubject,
        c.receivedHeading,
        <>
          <P>{fill(c.receivedBody, v)}</P>
          <Rows rows={rows} />
        </>,
      );
    case "order_approved":
      return make(
        c.approvedSubject,
        c.approvedHeading,
        <>
          <P>{deposit?.link ? fill(c.approvedBody, v) : fill(c.approvedNoLink, v)}</P>
          <Rows rows={rows} />
        </>,
        deposit?.link
          ? { label: fill(c.pay, { amount: usd(deposit.amountCents) }), href: deposit.link }
          : statusAction,
      );
    case "deposit_received":
      return make(c.depositSubject, c.depositHeading, <P>{c.depositBody}</P>);
    case "design_ready":
      return make(c.designSubject, c.designHeading, <P>{c.designBody}</P>);
    case "order_delivered":
      return make(
        c.deliveredSubject,
        c.deliveredHeading,
        <P>{fill(c.deliveredBody, v)}</P>,
        final?.link
          ? { label: fill(c.pay, { amount: usd(final.amountCents) }), href: final.link }
          : statusAction,
      );
    case "thank_you":
      return make(c.thanksSubject, c.thanksHeading, <P>{c.thanksBody}</P>);
    default:
      return null;
  }
}
