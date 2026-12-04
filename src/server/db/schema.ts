/**
 * Database schema. Read this file to understand what is stored and why.
 *
 * Rules:
 * - Money is integer US cents (`*_cents`) plus a currency column. Never floats.
 * - Exchange rates are exact decimal strings (text), with the date and source.
 * - IDs are UUIDv7 (time-sortable). Orders also get a short human reference like TH-48213.
 * - Every table has created_at and updated_at.
 * - order_events and admin_audit are append-only (enforced by triggers in the migrations).
 * - Order status changes are checked by a trigger that mirrors src/core/order-status.ts.
 */
import { sql } from "drizzle-orm";
import {
  boolean,
  char,
  check,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { v7 as uuidv7 } from "uuid";
import { ORDER_STATUSES } from "@/core/order-status";

const id = () =>
  uuid("id")
    .primaryKey()
    .$defaultFn(() => uuidv7());
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

/* ------------------------------------------------------------------------------------------------ */
/* Enums                                                                                            */
/* ------------------------------------------------------------------------------------------------ */

export const orderStatus = pgEnum("order_status", ORDER_STATUSES);
export const contactChannel = pgEnum("contact_channel", ["discord", "whatsapp", "email"]);
export const localeEnum = pgEnum("locale", ["en", "ar"]);
export const itemKind = pgEnum("item_kind", ["website", "addon", "extra_page"]);
export const actorKind = pgEnum("actor_kind", ["client", "admin", "system"]);
export const paymentKind = pgEnum("payment_kind", ["deposit", "final", "care"]);
export const paymentMethod = pgEnum("payment_method", [
  "paypal_me",
  "paypal_checkout",
  "bank_transfer",
  "other",
]);
export const paymentStatus = pgEnum("payment_status", ["requested", "paid", "void", "refunded"]);
export const notificationChannel = pgEnum("notification_channel", ["discord", "email_owner", "email_client"]);
export const notificationStatus = pgEnum("notification_status", [
  "pending",
  "sending",
  "sent",
  "failed",
  "dead",
  "skipped",
]);
export const leadStatus = pgEnum("lead_status", ["new", "contacted", "converted", "closed"]);
export const uploadKind = pgEnum("upload_kind", ["logo", "photo", "document", "other"]);
export const orderSource = pgEnum("order_source", ["web", "fallback_import", "admin"]);

/* ------------------------------------------------------------------------------------------------ */
/* Clients and orders                                                                               */
/* ------------------------------------------------------------------------------------------------ */

export const clients = pgTable(
  "clients",
  {
    id: id(),
    name: text("name"),
    businessName: text("business_name").notNull(),
    channel: contactChannel("channel").notNull(),
    /** Discord username, WhatsApp number (E.164) or email, depending on channel. */
    contact: text("contact").notNull(),
    /** Optional email for receipts when the reply channel isn't email. */
    email: text("email"),
    locale: localeEnum("locale").notNull().default("en"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    /** Set when personal data was erased on request; the row keeps financial history only. */
    erasedAt: timestamp("erased_at", { withTimezone: true }),
  },
  (t) => [
    check("clients_business_name_len", sql`char_length(${t.businessName}) between 1 and 120`),
    check("clients_contact_len", sql`char_length(${t.contact}) between 1 and 160`),
    index("clients_business_name_idx").on(sql`lower(${t.businessName})`),
  ],
);

export const orders = pgTable(
  "orders",
  {
    id: id(),
    /**
     * Short human reference, e.g. TH-48213. Not a secret: the status link uses a separate token.
     * New orders get TH-; CS- is still accepted because the business was first called Corner Sites.
     */
    ref: text("ref").notNull(),
    /** SHA-256 of the status-link token. The token itself is derived with HMAC and never stored. */
    statusTokenHash: text("status_token_hash").notNull(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "restrict" }),
    status: orderStatus("status").notNull().default("new"),
    websiteType: text("website_type").notNull(),
    currency: char("currency", { length: 3 }).notNull().default("USD"),
    totalCents: integer("total_cents").notNull(),
    depositCents: integer("deposit_cents").notNull(),
    finalCents: integer("final_cents").notNull(),
    carePlan: boolean("care_plan").notNull().default(false),
    careMonthlyCents: integer("care_monthly_cents").notNull().default(0),
    deliveryDays: integer("delivery_days").notNull(),
    rush: boolean("rush").notNull().default(false),
    /** The currency the client was looking at, and the rate shown. Never affects what is charged. */
    displayCurrency: char("display_currency", { length: 3 }).notNull().default("USD"),
    fxRate: text("fx_rate"),
    fxDate: date("fx_date"),
    fxSource: text("fx_source"),
    /** Hash of the price config when the order was placed. */
    pricingVersion: text("pricing_version").notNull(),
    notes: text("notes"),
    adminNotes: text("admin_notes"),
    /** A link to the first design, shared with the client on the status page. */
    designUrl: text("design_url"),
    designApprovedAt: timestamp("design_approved_at", { withTimezone: true }),
    source: orderSource("source").notNull().default("web"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [
    uniqueIndex("orders_ref_key").on(t.ref),
    uniqueIndex("orders_status_token_hash_key").on(t.statusTokenHash),
    index("orders_status_created_idx").on(t.status, t.createdAt),
    index("orders_created_idx").on(t.createdAt),
    index("orders_client_idx").on(t.clientId),
    check("orders_ref_format", sql`${t.ref} ~ '^(TH|CS)-[0-9]{5}$'`),
    check("orders_currency_usd", sql`${t.currency} = 'USD'`),
    check(
      "orders_amounts_non_negative",
      sql`${t.totalCents} >= 0 and ${t.depositCents} >= 0 and ${t.finalCents} >= 0`,
    ),
    check("orders_deposit_plus_final", sql`${t.depositCents} + ${t.finalCents} = ${t.totalCents}`),
    check("orders_delivery_days_positive", sql`${t.deliveryDays} > 0`),
    check(
      "orders_care_amount",
      sql`(${t.carePlan} and ${t.careMonthlyCents} > 0) or (not ${t.carePlan} and ${t.careMonthlyCents} = 0)`,
    ),
    check("orders_fx_rate_decimal", sql`${t.fxRate} is null or ${t.fxRate} ~ '^[0-9]+(\\.[0-9]+)?$'`),
  ],
);

/** A copy of each line at order time, so later price edits never rewrite history. */
export const orderItems = pgTable(
  "order_items",
  {
    id: id(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    position: smallint("position").notNull(),
    kind: itemKind("kind").notNull(),
    code: text("code").notNull(),
    /** English name at order time. */
    name: text("name").notNull(),
    unitCents: integer("unit_cents").notNull(),
    quantity: integer("quantity").notNull(),
    included: boolean("included").notNull().default(false),
    totalCents: integer("total_cents").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("order_items_order_idx").on(t.orderId),
    check("order_items_quantity_positive", sql`${t.quantity} > 0`),
    check("order_items_unit_non_negative", sql`${t.unitCents} >= 0`),
    check(
      "order_items_total_matches",
      sql`${t.totalCents} = case when ${t.included} then 0 else ${t.unitCents} * ${t.quantity} end`,
    ),
  ],
);

/** Append-only history of everything that happened to an order. Contains no personal data. */
export const orderEvents = pgTable(
  "order_events",
  {
    id: id(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    fromStatus: orderStatus("from_status"),
    toStatus: orderStatus("to_status"),
    actor: actorKind("actor").notNull(),
    detail: jsonb("detail").$type<Record<string, unknown>>(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("order_events_order_idx").on(t.orderId, t.createdAt)],
);

export const payments = pgTable(
  "payments",
  {
    id: id(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    kind: paymentKind("kind").notNull(),
    amountCents: integer("amount_cents").notNull(),
    currency: char("currency", { length: 3 }).notNull().default("USD"),
    method: paymentMethod("method").notNull(),
    status: paymentStatus("status").notNull().default("requested"),
    /** The payment link sent to the client, if any. */
    link: text("link"),
    /** The PayPal transaction id or another reference, entered when marking it paid. */
    reference: text("reference"),
    /** For care payments: the month it covers, e.g. 2027-01-01. */
    period: date("period"),
    requestedAt: timestamp("requested_at", { withTimezone: true }).notNull().defaultNow(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    recordedBy: text("recorded_by"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("payments_order_idx").on(t.orderId),
    index("payments_paid_at_idx").on(t.paidAt),
    // At most one live deposit and one live final payment per order.
    uniqueIndex("payments_one_live_per_kind")
      .on(t.orderId, t.kind)
      .where(sql`${t.kind} in ('deposit', 'final') and ${t.status} in ('requested', 'paid')`),
    check("payments_amount_positive", sql`${t.amountCents} > 0`),
    check("payments_currency_usd", sql`${t.currency} = 'USD'`),
    check(
      "payments_paid_has_date",
      sql`(${t.status} = 'paid') = (${t.paidAt} is not null) or ${t.status} = 'refunded'`,
    ),
  ],
);

/* ------------------------------------------------------------------------------------------------ */
/* Leads, uploads, reviews                                                                          */
/* ------------------------------------------------------------------------------------------------ */

export const mockupRequests = pgTable(
  "mockup_requests",
  {
    id: id(),
    ref: text("ref").notNull(),
    name: text("name"),
    businessName: text("business_name").notNull(),
    businessType: text("business_type").notNull(),
    need: text("need").notNull(),
    planInterest: text("plan_interest"),
    currentWebsite: text("current_website"),
    message: text("message"),
    channel: contactChannel("channel").notNull(),
    contact: text("contact").notNull(),
    locale: localeEnum("locale").notNull().default("en"),
    status: leadStatus("status").notNull().default("new"),
    adminNotes: text("admin_notes"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [
    uniqueIndex("mockup_requests_ref_key").on(t.ref),
    index("mockup_requests_status_idx").on(t.status, t.createdAt),
    check("mockup_requests_ref_format", sql`${t.ref} ~ '^MR-[0-9]{5}$'`),
  ],
);

export const uploads = pgTable(
  "uploads",
  {
    id: id(),
    orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }),
    mockupId: uuid("mockup_id").references(() => mockupRequests.id, { onDelete: "cascade" }),
    kind: uploadKind("kind").notNull().default("other"),
    url: text("url").notNull(),
    pathname: text("pathname").notNull(),
    contentType: text("content_type").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    originalName: text("original_name"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("uploads_order_idx").on(t.orderId),
    index("uploads_mockup_idx").on(t.mockupId),
    check("uploads_one_owner", sql`(${t.orderId} is null) <> (${t.mockupId} is null)`),
    check("uploads_size_limit", sql`${t.sizeBytes} > 0 and ${t.sizeBytes} <= 10485760`),
  ],
);

/** Reviews from finished clients. Shown publicly only with permission AND after approval. */
export const reviews = pgTable(
  "reviews",
  {
    id: id(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    rating: smallint("rating").notNull(),
    body: text("body").notNull(),
    displayName: text("display_name").notNull(),
    businessLabel: text("business_label"),
    permissionToPublish: boolean("permission_to_publish").notNull(),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex("reviews_order_key").on(t.orderId),
    check("reviews_rating_range", sql`${t.rating} between 1 and 5`),
    check("reviews_body_len", sql`char_length(${t.body}) between 10 and 1500`),
    check("reviews_approved_needs_permission", sql`${t.approvedAt} is null or ${t.permissionToPublish}`),
  ],
);

/* ------------------------------------------------------------------------------------------------ */
/* Reliability                                                                                      */
/* ------------------------------------------------------------------------------------------------ */

/** Every alert and email goes through this table, so a failed send is retried and visible. */
export const notifications = pgTable(
  "notifications",
  {
    id: id(),
    orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }),
    mockupId: uuid("mockup_id").references(() => mockupRequests.id, { onDelete: "cascade" }),
    /** What to send, e.g. order_created, order_approved. */
    kind: text("kind").notNull(),
    channel: notificationChannel("channel").notNull(),
    status: notificationStatus("status").notNull().default("pending"),
    attempts: integer("attempts").notNull().default(0),
    nextAttemptAt: timestamp("next_attempt_at", { withTimezone: true }).notNull().defaultNow(),
    lockedUntil: timestamp("locked_until", { withTimezone: true }),
    lastError: text("last_error"),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("notifications_due_idx").on(t.status, t.nextAttemptAt),
    index("notifications_order_idx").on(t.orderId),
  ],
);

/** Makes order submission idempotent: the same key always returns the same order. */
export const idempotencyKeys = pgTable(
  "idempotency_keys",
  {
    key: text("key").primaryKey(),
    requestHash: text("request_hash").notNull(),
    orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("idempotency_keys_created_idx").on(t.createdAt)],
);

/** Fixed-window rate limit counters. Keys are salted hashes; no raw IP address is stored. */
export const rateLimits = pgTable(
  "rate_limits",
  {
    key: text("key").notNull(),
    windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
    count: integer("count").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [primaryKey({ columns: [t.key, t.windowStart] })],
);

/** Daily exchange rates, units per 1 USD. */
export const fxRates = pgTable(
  "fx_rates",
  {
    day: date("day").notNull(),
    quote: char("quote", { length: 3 }).notNull(),
    rate: text("rate").notNull(),
    source: text("source").notNull(),
    fetchedAt: timestamp("fetched_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    primaryKey({ columns: [t.day, t.quote] }),
    check("fx_rates_rate_decimal", sql`${t.rate} ~ '^[0-9]+(\\.[0-9]+)?$'`),
  ],
);

/** Append-only log of every admin action. */
export const adminAudit = pgTable(
  "admin_audit",
  {
    id: id(),
    actor: text("actor").notNull(),
    action: text("action").notNull(),
    targetType: text("target_type"),
    targetId: text("target_id"),
    detail: jsonb("detail").$type<Record<string, unknown>>(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("admin_audit_created_idx").on(t.createdAt)],
);

/* ------------------------------------------------------------------------------------------------ */
/* Admin sign-in (Better Auth)                                                                      */
/* ------------------------------------------------------------------------------------------------ */

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("session_user_idx").on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("account_user_idx").on(t.userId)],
);

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});
