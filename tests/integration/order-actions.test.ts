import { eq } from "drizzle-orm";
import { describe, expect, test } from "vitest";
import { IllegalTransitionError } from "@/core/order-status";
import { db } from "@/server/db";
import { adminAudit, notifications, orderEvents, orders, payments } from "@/server/db/schema";
import {
  approveDesign,
  approveOrder,
  cancelOrder,
  declineOrder,
  markDelivered,
  markDepositPaid,
  markPaidInFull,
  recordCarePayment,
  shareDesign,
  startWork,
} from "@/server/order-actions";
import { createOrder } from "@/server/orders";
import { sampleOrder } from "../support/factories";

const me = { id: "owner", kind: "admin" as const };
const statusOf = async (id: string) => (await db().select().from(orders).where(eq(orders.id, id)))[0]?.status;

describe("order actions", () => {
  test("the full happy path records payments, history and audit entries", async () => {
    const { id, depositCents, totalCents } = await createOrder(
      sampleOrder({ selection: { type: "landing", addons: ["logo"], extraPages: 0, carePlan: true } }),
    );
    const approval = await approveOrder(id, me);
    // No PayPal.me username configured yet: no link, and a clear explanation instead.
    expect(approval.depositLink).toBeNull();
    expect(approval.problem).toMatch(/PayPal\.me username/);

    await markDepositPaid(id, me, "PAYPAL-TXN-1");
    await startWork(id, me);
    await markDelivered(id, me);
    await markPaidInFull(id, me, "PAYPAL-TXN-2");
    await recordCarePayment(id, me, "2027-01");
    expect(await statusOf(id)).toBe("paid_in_full");

    const pays = await db().select().from(payments).where(eq(payments.orderId, id));
    expect(pays.map((p) => [p.kind, p.status, p.amountCents])).toEqual([
      ["deposit", "paid", depositCents],
      ["final", "paid", totalCents - depositCents],
      ["care", "paid", 2000],
    ]);
    const events = await db().select().from(orderEvents).where(eq(orderEvents.orderId, id));
    expect(events.map((e) => e.type)).toEqual([
      "created",
      "approved",
      "deposit_paid",
      "started",
      "delivered",
      "paid_in_full",
      "care_paid",
    ]);
    expect((await db().select().from(adminAudit)).length).toBe(6);
    const clientEmails = await db()
      .select()
      .from(notifications)
      .where(eq(notifications.channel, "email_client"));
    expect(clientEmails.map((n) => n.kind)).toEqual([
      "order_received",
      "order_approved",
      "deposit_received",
      "order_delivered",
      "thank_you",
    ]);
  });

  test("illegal actions are refused and change nothing", async () => {
    const { id } = await createOrder(sampleOrder());
    await expect(markDepositPaid(id, me)).rejects.toThrow(IllegalTransitionError);
    await expect(markPaidInFull(id, me)).rejects.toThrow(IllegalTransitionError);
    await declineOrder(id, me);
    await expect(approveOrder(id, me)).rejects.toThrow(IllegalTransitionError);
    expect(await statusOf(id)).toBe("declined");
    expect(await db().select().from(payments)).toHaveLength(0);
  });

  test("cancelling voids open payment requests", async () => {
    const { id } = await createOrder(sampleOrder());
    await approveOrder(id, me);
    await cancelOrder(id, me);
    const [p] = await db().select().from(payments).where(eq(payments.orderId, id));
    expect(p?.status).toBe("void");
  });

  test("two people clicking 'mark deposit paid' at once record one payment", async () => {
    const { id } = await createOrder(sampleOrder());
    await approveOrder(id, me);
    const results = await Promise.allSettled([markDepositPaid(id, me), markDepositPaid(id, me)]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await statusOf(id)).toBe("deposit_paid");
  });

  test("design sharing and client approval", async () => {
    const { id } = await createOrder(sampleOrder());
    await expect(approveDesign(id)).rejects.toThrow(/no design/);
    await expect(shareDesign(id, me, "http://insecure.example")).rejects.toThrow(/https/);
    await shareDesign(id, me, "https://example.com/design");
    await approveDesign(id);
    await approveDesign(id); // second click is harmless
    const [row] = await db().select().from(orders).where(eq(orders.id, id));
    expect(row?.designApprovedAt).toBeInstanceOf(Date);
  });
});
