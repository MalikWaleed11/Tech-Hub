import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import { assertTransition, type OrderStatus } from "@/core/order-status";
import { db, type Tx } from "./db";
import { adminAudit, notifications, orderEvents, orders, payments } from "./db/schema";
import { paymentProvider } from "./payments";

/**
 * Everything the owner can do to an order. Each action runs in one transaction that:
 *   1. locks the order row,
 *   2. checks the status change is legal (and the database checks again),
 *   3. updates the order and its payments,
 *   4. appends to the order history and the admin audit log,
 *   5. queues any client notification.
 */

export class OrderNotFoundError extends Error {
  constructor() {
    super("Order not found.");
    this.name = "OrderNotFoundError";
  }
}

export interface Actor {
  /** GitHub login or "system". */
  id: string;
  kind: "admin" | "system";
}

type OrderRow = typeof orders.$inferSelect;

async function lockOrder(tx: Tx, orderId: string): Promise<OrderRow> {
  const [row] = await tx.select().from(orders).where(eq(orders.id, orderId)).for("update");
  if (!row || row.deletedAt) throw new OrderNotFoundError();
  return row;
}

async function moveTo(
  tx: Tx,
  order: OrderRow,
  to: OrderStatus,
  actor: Actor,
  type: string,
  detail: Record<string, unknown> = {},
) {
  assertTransition(order.status, to);
  await tx.update(orders).set({ status: to }).where(eq(orders.id, order.id));
  await tx.insert(orderEvents).values({
    orderId: order.id,
    type,
    fromStatus: order.status,
    toStatus: to,
    actor: actor.kind,
    detail,
  });
  await audit(tx, actor, type, order.id, { from: order.status, to, ...detail });
}

export async function audit(
  tx: Tx,
  actor: Actor,
  action: string,
  targetId: string | null,
  detail: Record<string, unknown> = {},
) {
  await tx
    .insert(adminAudit)
    .values({ actor: actor.id, action, targetType: targetId ? "order" : null, targetId, detail });
}

async function notifyClient(tx: Tx, orderId: string, kind: string) {
  await tx.insert(notifications).values({ orderId, kind, channel: "email_client" });
}

/** new -> approved. Creates the deposit request and returns its payment link. */
export async function approveOrder(orderId: string, actor: Actor) {
  return db().transaction(async (tx) => {
    const order = await lockOrder(tx, orderId);
    assertTransition(order.status, "approved");
    const request = await paymentProvider().createRequest({
      orderRef: order.ref,
      amountCents: order.depositCents,
      kind: "deposit",
    });
    if (order.depositCents > 0) {
      await tx.insert(payments).values({
        orderId,
        kind: "deposit",
        amountCents: order.depositCents,
        method: request.method,
        link: request.url,
        recordedBy: actor.id,
      });
    }
    await moveTo(tx, order, "approved", actor, "approved", { depositCents: order.depositCents });
    await notifyClient(tx, orderId, "order_approved");
    return { depositLink: request.url, problem: request.problem ?? null };
  });
}

/** new -> declined. */
export async function declineOrder(orderId: string, actor: Actor) {
  return db().transaction(async (tx) => {
    const order = await lockOrder(tx, orderId);
    await moveTo(tx, order, "declined", actor, "declined");
  });
}

/** Any unfinished status -> cancelled. Open payment requests are voided. */
export async function cancelOrder(orderId: string, actor: Actor) {
  return db().transaction(async (tx) => {
    const order = await lockOrder(tx, orderId);
    assertTransition(order.status, "cancelled");
    await tx
      .update(payments)
      .set({ status: "void" })
      .where(and(eq(payments.orderId, orderId), eq(payments.status, "requested")));
    await moveTo(tx, order, "cancelled", actor, "cancelled");
  });
}

async function markPaid(
  tx: Tx,
  orderId: string,
  kind: "deposit" | "final",
  actor: Actor,
  reference?: string,
) {
  const [payment] = await tx
    .select()
    .from(payments)
    .where(
      and(
        eq(payments.orderId, orderId),
        eq(payments.kind, kind),
        inArray(payments.status, ["requested", "paid"]),
      ),
    )
    .for("update");
  if (!payment) throw new Error(`There is no open ${kind} request for this order.`);
  if (payment.status === "paid") return payment;
  const [updated] = await tx
    .update(payments)
    .set({ status: "paid", paidAt: new Date(), reference: reference?.trim() || null, recordedBy: actor.id })
    .where(eq(payments.id, payment.id))
    .returning();
  return updated ?? payment;
}

/** approved -> deposit_paid, after you see the deposit arrive in PayPal. */
export async function markDepositPaid(orderId: string, actor: Actor, reference?: string) {
  return db().transaction(async (tx) => {
    const order = await lockOrder(tx, orderId);
    assertTransition(order.status, "deposit_paid");
    const payment = await markPaid(tx, orderId, "deposit", actor, reference);
    await moveTo(tx, order, "deposit_paid", actor, "deposit_paid", { amountCents: payment.amountCents });
    await notifyClient(tx, orderId, "deposit_received");
  });
}

/** deposit_paid -> in_progress. */
export async function startWork(orderId: string, actor: Actor) {
  return db().transaction(async (tx) => {
    const order = await lockOrder(tx, orderId);
    await moveTo(tx, order, "in_progress", actor, "started");
  });
}

/** in_progress -> delivered. Creates the final payment request. */
export async function markDelivered(orderId: string, actor: Actor) {
  return db().transaction(async (tx) => {
    const order = await lockOrder(tx, orderId);
    assertTransition(order.status, "delivered");
    const request = await paymentProvider().createRequest({
      orderRef: order.ref,
      amountCents: order.finalCents,
      kind: "final",
    });
    if (order.finalCents > 0) {
      await tx.insert(payments).values({
        orderId,
        kind: "final",
        amountCents: order.finalCents,
        method: request.method,
        link: request.url,
        recordedBy: actor.id,
      });
    }
    await moveTo(tx, order, "delivered", actor, "delivered", { finalCents: order.finalCents });
    await notifyClient(tx, orderId, "order_delivered");
    return { finalLink: request.url, problem: request.problem ?? null };
  });
}

/** delivered -> paid_in_full, after the final payment arrives. */
export async function markPaidInFull(orderId: string, actor: Actor, reference?: string) {
  return db().transaction(async (tx) => {
    const order = await lockOrder(tx, orderId);
    assertTransition(order.status, "paid_in_full");
    if (order.finalCents > 0) await markPaid(tx, orderId, "final", actor, reference);
    await moveTo(tx, order, "paid_in_full", actor, "paid_in_full");
    await notifyClient(tx, orderId, "thank_you");
  });
}

/** Records one month of the care plan as paid. */
export async function recordCarePayment(orderId: string, actor: Actor, period: string, reference?: string) {
  return db().transaction(async (tx) => {
    const order = await lockOrder(tx, orderId);
    if (!order.carePlan) throw new Error("This order has no care plan.");
    if (!/^\d{4}-\d{2}$/.test(period)) throw new Error("Period must look like 2027-01.");
    await tx.insert(payments).values({
      orderId,
      kind: "care",
      amountCents: order.careMonthlyCents,
      method: "paypal_me",
      status: "paid",
      paidAt: new Date(),
      reference: reference?.trim() || null,
      period: `${period}-01`,
      recordedBy: actor.id,
    });
    await tx.insert(orderEvents).values({
      orderId,
      type: "care_paid",
      actor: actor.kind,
      detail: { period, amountCents: order.careMonthlyCents },
    });
    await audit(tx, actor, "care_paid", orderId, { period });
  });
}

/** Saves your private notes on an order. Never shown to the client. */
export async function saveAdminNotes(orderId: string, actor: Actor, notes: string) {
  return db().transaction(async (tx) => {
    await lockOrder(tx, orderId);
    await tx
      .update(orders)
      .set({ adminNotes: notes.trim().slice(0, 5000) || null })
      .where(eq(orders.id, orderId));
    await audit(tx, actor, "notes_saved", orderId);
  });
}

/** Shares a link to the first design on the client's status page. */
export async function shareDesign(orderId: string, actor: Actor, url: string) {
  const parsed = new URL(url);
  if (parsed.protocol !== "https:") throw new Error("Design link must start with https://");
  return db().transaction(async (tx) => {
    await lockOrder(tx, orderId);
    await tx
      .update(orders)
      .set({ designUrl: parsed.toString(), designApprovedAt: null })
      .where(eq(orders.id, orderId));
    await tx.insert(orderEvents).values({ orderId, type: "design_shared", actor: actor.kind });
    await audit(tx, actor, "design_shared", orderId);
    await notifyClient(tx, orderId, "design_ready");
  });
}

/** The client approves the first design from their status page. */
export async function approveDesign(orderId: string) {
  return db().transaction(async (tx) => {
    const order = await lockOrder(tx, orderId);
    if (!order.designUrl) throw new Error("There is no design to approve yet.");
    if (order.designApprovedAt) return;
    await tx.update(orders).set({ designApprovedAt: sql`now()` }).where(eq(orders.id, orderId));
    await tx.insert(orderEvents).values({ orderId, type: "design_approved", actor: "client" });
    await tx.insert(notifications).values([
      { orderId, kind: "design_approved", channel: "discord" },
      { orderId, kind: "design_approved", channel: "email_owner" },
    ]);
  });
}
