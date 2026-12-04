import { eq } from "drizzle-orm";
import { describe, expect, test } from "vitest";
import { sha256, statusTokenFor } from "@/server/crypto";
import { db } from "@/server/db";
import { clients, notifications, orderEvents, orderItems, orders } from "@/server/db/schema";
import {
  createOrder,
  findOrderIdByStatusToken,
  IdempotencyConflictError,
  OrderInputError,
} from "@/server/orders";
import { sampleOrder } from "../support/factories";

describe("createOrder", () => {
  test("saves the order, a snapshot of every line, the first event and the notifications together", async () => {
    const created = await createOrder(sampleOrder());
    expect(created.ref).toMatch(/^TH-\d{5}$/);
    expect(created.totalCents).toBe(40000 + 5000 + 4000);
    expect(created.depositCents).toBe(24500);

    const [order] = await db().select().from(orders).where(eq(orders.id, created.id));
    expect(order).toMatchObject({ status: "new", totalCents: 49000, displayCurrency: "SAR", fxRate: "3.75" });
    expect(order?.statusTokenHash).toBe(sha256(created.statusToken));

    const items = await db().select().from(orderItems).where(eq(orderItems.orderId, created.id));
    expect(items.map((i) => [i.code, i.totalCents, i.included])).toEqual([
      ["business", 40000, false],
      ["copy", 5000, false],
      ["seo", 0, true],
      ["extra_page", 4000, false],
    ]);
    const events = await db().select().from(orderEvents).where(eq(orderEvents.orderId, created.id));
    expect(events).toHaveLength(1);
    const notes = await db().select().from(notifications).where(eq(notifications.orderId, created.id));
    expect(notes.map((n) => n.channel).sort()).toEqual(["discord", "email_client", "email_owner"]);
  });

  test("cleans contact details forgivingly", async () => {
    const created = await createOrder(
      sampleOrder({ client: { business: " Bakery ", channel: "whatsapp", contact: "00966 50-123 4567" } }),
    );
    const [row] = await db()
      .select({ contact: clients.contact, business: clients.businessName })
      .from(orders)
      .innerJoin(clients, eq(clients.id, orders.clientId))
      .where(eq(orders.id, created.id));
    expect(row).toEqual({ contact: "+966501234567", business: "Bakery" });
  });

  test("rejects invalid contact details and unknown types without saving anything", async () => {
    await expect(
      createOrder(sampleOrder({ client: { business: "X", channel: "email", contact: "not-an-email" } })),
    ).rejects.toThrow(OrderInputError);
    await expect(
      createOrder(
        sampleOrder({
          selection: { type: "spaceship" as never, addons: [], extraPages: 0, carePlan: false },
        }),
      ),
    ).rejects.toThrow();
    expect(await db().select().from(orders)).toHaveLength(0);
    expect(await db().select().from(clients)).toHaveLength(0);
  });

  test("the same idempotency key never creates a duplicate, even when requests race", async () => {
    const key = { key: "key-123", requestHash: "hash-a" };
    const [a, b, c] = await Promise.all([
      createOrder(sampleOrder(), key),
      createOrder(sampleOrder(), key),
      createOrder(sampleOrder(), key),
    ]);
    expect(new Set([a.id, b.id, c.id]).size).toBe(1);
    expect([a, b, c].filter((r) => r.created)).toHaveLength(1);
    expect(await db().select().from(orders)).toHaveLength(1);
  });

  test("reusing a key for a different order is refused", async () => {
    await createOrder(sampleOrder(), { key: "key-x", requestHash: "one" });
    await expect(createOrder(sampleOrder(), { key: "key-x", requestHash: "two" })).rejects.toThrow(
      IdempotencyConflictError,
    );
  });

  test("status links find the order; anything else finds nothing", async () => {
    const created = await createOrder(sampleOrder());
    expect(await findOrderIdByStatusToken(statusTokenFor(created.id))).toBe(created.id);
    expect(await findOrderIdByStatusToken("A".repeat(32))).toBeNull();
    expect(await findOrderIdByStatusToken("short")).toBeNull();
  });
});
