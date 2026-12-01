import { eq, sql } from "drizzle-orm";
import { describe, expect, test } from "vitest";
import { eraseClient, exportClient, toCsv } from "@/server/data";
import { db } from "@/server/db";
import { clients, mockupRequests, orderEvents, orders } from "@/server/db/schema";
import { runRetention } from "@/server/maintenance";
import { createMockupRequest } from "@/server/mockups";
import {
  approveOrder,
  declineOrder,
  markDelivered,
  markDepositPaid,
  markPaidInFull,
  startWork,
} from "@/server/order-actions";
import { createOrder } from "@/server/orders";
import { sampleOrder } from "../support/factories";

const me = { id: "owner", kind: "admin" as const };

async function age(table: "orders" | "mockup_requests", id: string, months: number) {
  await db().execute(
    sql.raw(`update ${table} set created_at = now() - interval '${months} months' where id = '${id}'`),
  );
}

describe("retention policy", () => {
  test("deletes declined orders and old leads after 12 months, keeps recent ones, erases old paid clients", async () => {
    const oldDeclined = await createOrder(sampleOrder());
    await declineOrder(oldDeclined.id, me);
    await age("orders", oldDeclined.id, 13);

    const recentDeclined = await createOrder(sampleOrder());
    await declineOrder(recentDeclined.id, me);

    const oldPaid = await createOrder(sampleOrder());
    for (const step of [approveOrder, markDepositPaid, startWork, markDelivered, markPaidInFull])
      await step(oldPaid.id, me);
    await age("orders", oldPaid.id, 12 * 6 + 1);

    const lead = await createMockupRequest({
      name: "",
      business: "Old lead (test)",
      businessType: "shop",
      need: "new",
      plan: "",
      currentWebsite: "",
      message: "",
      channel: "discord",
      contact: "old_lead",
      locale: "en",
    });
    await age("mockup_requests", lead.id, 13);

    const result = await runRetention();
    expect(result).toMatchObject({ deletedOrders: 1, deletedLeads: 1, erasedClients: 1 });
    expect(await db().select().from(orders).where(eq(orders.id, oldDeclined.id))).toHaveLength(0);
    expect(await db().select().from(orderEvents).where(eq(orderEvents.orderId, oldDeclined.id))).toHaveLength(
      0,
    );
    expect(await db().select().from(orders).where(eq(orders.id, recentDeclined.id))).toHaveLength(1);
    expect(await db().select().from(mockupRequests)).toHaveLength(0);

    const [paid] = await db()
      .select({ business: clients.businessName, contact: clients.contact, total: orders.totalCents })
      .from(orders)
      .innerJoin(clients, eq(clients.id, orders.clientId))
      .where(eq(orders.id, oldPaid.id));
    expect(paid).toMatchObject({ business: "Erased", contact: "erased", total: 49000 });
  });

  test("a client can get a copy of their data, then have it erased; amounts stay for the accounts", async () => {
    const { id } = await createOrder(sampleOrder());
    const [o] = await db().select().from(orders).where(eq(orders.id, id));
    const copy = await exportClient(o!.clientId);
    expect(copy?.client.businessName).toBe("Sample Café (test)");
    expect(copy?.orders).toHaveLength(1);

    await eraseClient(o!.clientId);
    const after = await exportClient(o!.clientId);
    expect(after?.client).toMatchObject({ name: null, email: null, businessName: "Erased" });
    expect(after?.orders[0]).toMatchObject({ notes: null, totalCents: 49000 });
  });

  test("CSV export escapes quotes and neutralises spreadsheet formulas", () => {
    const csv = toCsv([{ a: 'He said "hi"', b: "=HYPERLINK(evil)", c: 3 }]);
    expect(csv).toBe('a,b,c\r\n"He said ""hi""",\'=HYPERLINK(evil),3');
  });
});
