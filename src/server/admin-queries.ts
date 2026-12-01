import "server-only";
import { and, asc, count, desc, eq, gte, ilike, inArray, isNull, or, type SQL, sql, sum } from "drizzle-orm";
import { NEEDS_ATTENTION, type OrderStatus } from "@/core/order-status";
import { db } from "./db";
import {
  adminAudit,
  clients,
  mockupRequests,
  notifications,
  orderEvents,
  orderItems,
  orders,
  payments,
  reviews,
  uploads,
} from "./db/schema";

export type OrderFilter = "all" | "attention" | OrderStatus;
export type OrderSort = "newest" | "oldest" | "total";

export async function listOrders({
  filter = "all",
  q = "",
  sort = "newest",
}: {
  filter?: OrderFilter;
  q?: string;
  sort?: OrderSort;
}) {
  const where: SQL[] = [isNull(orders.deletedAt)];
  if (filter === "attention") where.push(inArray(orders.status, [...NEEDS_ATTENTION]));
  else if (filter !== "all") where.push(eq(orders.status, filter));
  const term = q.trim();
  if (term) {
    const like = `%${term.replace(/[%_]/g, "\\$&")}%`;
    const match = or(
      ilike(orders.ref, like),
      ilike(clients.businessName, like),
      ilike(clients.contact, like),
      ilike(clients.name, like),
      ilike(clients.email, like),
    );
    if (match) where.push(match);
  }
  const orderBy =
    sort === "oldest"
      ? asc(orders.createdAt)
      : sort === "total"
        ? desc(orders.totalCents)
        : desc(orders.createdAt);
  return db()
    .select({
      id: orders.id,
      ref: orders.ref,
      status: orders.status,
      websiteType: orders.websiteType,
      totalCents: orders.totalCents,
      depositCents: orders.depositCents,
      createdAt: orders.createdAt,
      business: clients.businessName,
      channel: clients.channel,
      contact: clients.contact,
    })
    .from(orders)
    .innerJoin(clients, eq(clients.id, orders.clientId))
    .where(and(...where))
    .orderBy(orderBy)
    .limit(200);
}

export async function statusCounts() {
  const rows = await db()
    .select({ status: orders.status, n: count() })
    .from(orders)
    .where(isNull(orders.deletedAt))
    .groupBy(orders.status);
  return Object.fromEntries(rows.map((r) => [r.status, r.n])) as Partial<Record<OrderStatus, number>>;
}

export async function getOrder(id: string) {
  const database = db();
  const [row] = await database
    .select({ order: orders, client: clients })
    .from(orders)
    .innerJoin(clients, eq(clients.id, orders.clientId))
    .where(eq(orders.id, id))
    .limit(1);
  if (!row) return null;
  const [items, pays, events, files, notes, review] = await Promise.all([
    database.select().from(orderItems).where(eq(orderItems.orderId, id)).orderBy(asc(orderItems.position)),
    database.select().from(payments).where(eq(payments.orderId, id)).orderBy(asc(payments.createdAt)),
    database
      .select()
      .from(orderEvents)
      .where(eq(orderEvents.orderId, id))
      .orderBy(desc(orderEvents.createdAt)),
    database.select().from(uploads).where(eq(uploads.orderId, id)).orderBy(asc(uploads.createdAt)),
    database
      .select()
      .from(notifications)
      .where(eq(notifications.orderId, id))
      .orderBy(asc(notifications.createdAt)),
    database.select().from(reviews).where(eq(reviews.orderId, id)).limit(1),
  ]);
  return { ...row, items, payments: pays, events, files, notifications: notes, review: review[0] ?? null };
}

export type AdminOrder = NonNullable<Awaited<ReturnType<typeof getOrder>>>;

/** Numbers for the dashboard. Money is US cents. */
export async function dashboardStats(now = new Date()) {
  const database = db();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const [[revenue], [outstanding], [paidOrders], counts, [failures], [leads]] = await Promise.all([
    database
      .select({ cents: sum(payments.amountCents).mapWith(Number) })
      .from(payments)
      .where(and(eq(payments.status, "paid"), gte(payments.paidAt, monthStart))),
    database
      .select({ cents: sum(payments.amountCents).mapWith(Number), n: count() })
      .from(payments)
      .innerJoin(orders, eq(orders.id, payments.orderId))
      .where(and(eq(payments.status, "requested"), inArray(orders.status, ["approved", "delivered"]))),
    database
      .select({ avg: sql<number>`coalesce(avg(${orders.totalCents}), 0)`.mapWith(Number), n: count() })
      .from(orders)
      .where(inArray(orders.status, ["deposit_paid", "in_progress", "delivered", "paid_in_full"])),
    statusCounts(),
    database
      .select({ n: count() })
      .from(notifications)
      .where(inArray(notifications.status, ["failed", "dead"])),
    database
      .select({ n: count() })
      .from(mockupRequests)
      .where(and(eq(mockupRequests.status, "new"), isNull(mockupRequests.deletedAt))),
  ]);
  return {
    revenueThisMonthCents: revenue?.cents ?? 0,
    outstandingCents: outstanding?.cents ?? 0,
    outstandingCount: outstanding?.n ?? 0,
    averageOrderCents: Math.round(paidOrders?.avg ?? 0),
    wonOrders: paidOrders?.n ?? 0,
    counts,
    failedNotifications: failures?.n ?? 0,
    newLeads: leads?.n ?? 0,
  };
}

export async function listLeads() {
  const leads = await db()
    .select()
    .from(mockupRequests)
    .where(isNull(mockupRequests.deletedAt))
    .orderBy(desc(mockupRequests.createdAt))
    .limit(200);
  const ids = leads.map((l) => l.id);
  const files = ids.length
    ? await db()
        .select({
          id: uploads.id,
          mockupId: uploads.mockupId,
          originalName: uploads.originalName,
          pathname: uploads.pathname,
          sizeBytes: uploads.sizeBytes,
        })
        .from(uploads)
        .where(inArray(uploads.mockupId, ids))
        .orderBy(uploads.createdAt)
    : [];
  return leads.map((l) => ({ ...l, files: files.filter((f) => f.mockupId === l.id) }));
}

export async function listReviews() {
  return db()
    .select({ review: reviews, ref: orders.ref, business: clients.businessName })
    .from(reviews)
    .innerJoin(orders, eq(orders.id, reviews.orderId))
    .innerJoin(clients, eq(clients.id, orders.clientId))
    .orderBy(desc(reviews.createdAt));
}

export async function listProblemNotifications() {
  return db()
    .select({ n: notifications, ref: orders.ref, leadRef: mockupRequests.ref })
    .from(notifications)
    .leftJoin(orders, eq(orders.id, notifications.orderId))
    .leftJoin(mockupRequests, eq(mockupRequests.id, notifications.mockupId))
    .where(inArray(notifications.status, ["failed", "dead", "pending", "sending"]))
    .orderBy(desc(notifications.createdAt))
    .limit(100);
}

export async function listAudit(limit = 100) {
  return db().select().from(adminAudit).orderBy(desc(adminAudit.createdAt)).limit(limit);
}

/** Quick search for the command palette. */
export async function quickSearch(q: string) {
  const term = q.trim();
  if (term.length < 2) return [];
  const like = `%${term.replace(/[%_]/g, "\\$&")}%`;
  return db()
    .select({ id: orders.id, ref: orders.ref, business: clients.businessName, status: orders.status })
    .from(orders)
    .innerJoin(clients, eq(clients.id, orders.clientId))
    .where(
      and(
        isNull(orders.deletedAt),
        or(ilike(orders.ref, like), ilike(clients.businessName, like), ilike(clients.contact, like)),
      ),
    )
    .orderBy(desc(orders.createdAt))
    .limit(8);
}
