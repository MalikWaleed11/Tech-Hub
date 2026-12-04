import { eq, sql } from "drizzle-orm";
import { describe, expect, test } from "vitest";
import { canTransition, ORDER_STATUSES, type OrderStatus } from "@/core/order-status";
import { db } from "@/server/db";
import { adminAudit, orderEvents, orderItems, orders, payments } from "@/server/db/schema";
import { createOrder } from "@/server/orders";
import { expectDbError, sampleOrder } from "../support/factories";

/** Forces an order into a status, bypassing the trigger, to test transitions out of it. */
async function forceStatus(id: string, status: OrderStatus) {
  await db().transaction(async (tx) => {
    await tx.execute(sql`alter table orders disable trigger orders_rules`);
    await tx.update(orders).set({ status }).where(eq(orders.id, id));
    await tx.execute(sql`alter table orders enable trigger orders_rules`);
  });
}

async function tryChange(id: string, to: OrderStatus): Promise<boolean> {
  try {
    await db().update(orders).set({ status: to }).where(eq(orders.id, id));
    return true;
  } catch {
    return false;
  }
}

describe("database integrity rules", () => {
  test("the status trigger allows exactly the transitions in src/core/order-status.ts", async () => {
    const { id } = await createOrder(sampleOrder());
    const mismatches: string[] = [];
    for (const from of ORDER_STATUSES) {
      for (const to of ORDER_STATUSES) {
        if (from === to) continue;
        await forceStatus(id, from);
        const allowedByDb = await tryChange(id, to);
        if (allowedByDb !== canTransition(from, to)) mismatches.push(`${from} -> ${to} (db: ${allowedByDb})`);
      }
    }
    expect(mismatches).toEqual([]);
  });

  test("orders must start as new", async () => {
    const { id } = await createOrder(sampleOrder());
    const [row] = await db().select().from(orders).where(eq(orders.id, id));
    const copy = {
      ...row!,
      id: "0193b6d0-0000-7000-8000-000000000001",
      ref: "CS-00001",
      statusTokenHash: "x",
    };
    await expectDbError(
      db()
        .insert(orders)
        .values({ ...copy, status: "approved" }),
      /must start with status "new"/,
    );
  });

  test("references are TH- or the older CS-, with five digits, and nothing else", async () => {
    const { id } = await createOrder(sampleOrder());
    const [row] = await db().select().from(orders).where(eq(orders.id, id));
    const insertWithRef = (ref: string, n: number) =>
      db()
        .insert(orders)
        .values({ ...row!, id: `0193b6d0-0000-7000-8000-00000000010${n}`, ref, statusTokenHash: `ref-${n}` });
    await insertWithRef("TH-00003", 1);
    await insertWithRef("CS-00003", 2);
    await expectDbError(insertWithRef("XX-00003", 3), /orders_ref_format/);
    await expectDbError(insertWithRef("TH-0003", 4), /orders_ref_format/);
  });

  test("amounts can never be edited after the order is placed", async () => {
    const { id } = await createOrder(sampleOrder());
    await expectDbError(
      db().update(orders).set({ totalCents: 1, depositCents: 1, finalCents: 0 }).where(eq(orders.id, id)),
      /cannot be changed/,
    );
  });

  test("deposit plus final must equal the total", async () => {
    const { id } = await createOrder(sampleOrder());
    const [row] = await db().select().from(orders).where(eq(orders.id, id));
    const copy = {
      ...row!,
      id: "0193b6d0-0000-7000-8000-000000000002",
      ref: "CS-00002",
      statusTokenHash: "y",
    };
    await expectDbError(
      db()
        .insert(orders)
        .values({ ...copy, depositCents: 1 }),
      /orders_deposit_plus_final/,
    );
  });

  test("history, line items and the admin audit log are append-only", async () => {
    const { id } = await createOrder(sampleOrder());
    await expectDbError(
      db().update(orderEvents).set({ type: "edited" }).where(eq(orderEvents.orderId, id)),
      /append-only/,
    );
    await expectDbError(db().delete(orderEvents).where(eq(orderEvents.orderId, id)), /append-only/);
    await expectDbError(
      db().update(orderItems).set({ name: "x" }).where(eq(orderItems.orderId, id)),
      /append-only/,
    );
    await db().insert(adminAudit).values({ actor: "test", action: "test" });
    await expectDbError(db().delete(adminAudit), /append-only/);
  });

  test("deleting history is possible only with the explicit retention flag", async () => {
    const { id } = await createOrder(sampleOrder());
    await db().transaction(async (tx) => {
      await tx.execute(sql`set local app.allow_history_delete = 'on'`);
      await tx.delete(orders).where(eq(orders.id, id));
    });
    expect(await db().select().from(orderEvents).where(eq(orderEvents.orderId, id))).toHaveLength(0);
  });

  test("only one live deposit per order", async () => {
    const { id } = await createOrder(sampleOrder());
    await db()
      .insert(payments)
      .values({ orderId: id, kind: "deposit", amountCents: 100, method: "paypal_me" });
    await expectDbError(
      db().insert(payments).values({ orderId: id, kind: "deposit", amountCents: 100, method: "paypal_me" }),
      /payments_one_live_per_kind/,
    );
    // A voided one doesn't count.
    await db().update(payments).set({ status: "void" }).where(eq(payments.orderId, id));
    await db()
      .insert(payments)
      .values({ orderId: id, kind: "deposit", amountCents: 100, method: "paypal_me" });
  });

  test("a paid payment must have a paid date", async () => {
    const { id } = await createOrder(sampleOrder());
    await expect(
      db()
        .insert(payments)
        .values({ orderId: id, kind: "deposit", amountCents: 100, method: "paypal_me", status: "paid" }),
    ).rejects.toThrow();
  });
});
