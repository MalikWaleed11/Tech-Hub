import "server-only";
import { and, eq, inArray, lt, notExists, sql } from "drizzle-orm";
import { CURRENCIES } from "@/config/currencies";
import { SITE } from "@/config/site";
import { db } from "./db";
import { clients, fxRates, idempotencyKeys, mockupRequests, orders, rateLimits } from "./db/schema";
import { fetchLiveRates } from "./fx";
import { log } from "./log";

/**
 * Retention policy (also described on the privacy page):
 *   - declined and cancelled orders: deleted 12 months after they were placed
 *   - free mockup requests: deleted 12 months after they arrived
 *   - completed orders: personal details erased after 6 years (amounts kept for your records)
 *   - spam-protection counters: 2 days; idempotency keys: 7 days
 */
export async function runRetention(now = new Date()) {
  const months = (n: number) => new Date(now.getFullYear(), now.getMonth() - n, now.getDate());
  const closedBefore = months(SITE.retention.closedOrdersMonths);
  const leadsBefore = months(SITE.retention.mockupLeadsMonths);
  const paidBefore = months(SITE.retention.paidOrdersYears * 12);

  return db().transaction(async (tx) => {
    // The history tables are append-only; this flag allows deletion inside this transaction only.
    await tx.execute(sql`set local app.allow_history_delete = 'on'`);

    const deletedOrders = await tx
      .delete(orders)
      .where(and(inArray(orders.status, ["declined", "cancelled"]), lt(orders.createdAt, closedBefore)))
      .returning({ id: orders.id });

    const deletedLeads = await tx
      .delete(mockupRequests)
      .where(lt(mockupRequests.createdAt, leadsBefore))
      .returning({ id: mockupRequests.id });

    // Clients with no orders left have nothing to keep.
    const deletedClients = await tx
      .delete(clients)
      .where(notExists(tx.select({ one: sql`1` }).from(orders).where(eq(orders.clientId, clients.id))))
      .returning({ id: clients.id });

    const oldPaid = await tx
      .select({ clientId: orders.clientId })
      .from(orders)
      .where(and(eq(orders.status, "paid_in_full"), lt(orders.createdAt, paidBefore)));
    let erased = 0;
    for (const { clientId } of oldPaid) erased += await eraseClientTx(tx, clientId);

    await tx.delete(rateLimits).where(lt(rateLimits.windowStart, new Date(now.getTime() - 2 * 86_400_000)));
    await tx
      .delete(idempotencyKeys)
      .where(lt(idempotencyKeys.createdAt, new Date(now.getTime() - 7 * 86_400_000)));

    const result = {
      deletedOrders: deletedOrders.length,
      deletedLeads: deletedLeads.length,
      deletedClients: deletedClients.length,
      erasedClients: erased,
    };
    log.info("retention run", result);
    return result;
  });
}

type Tx = Parameters<Parameters<ReturnType<typeof db>["transaction"]>[0]>[0];

/** Replaces a client's personal details with placeholders. Amounts and history stay for your accounts. */
export async function eraseClientTx(tx: Tx, clientId: string): Promise<number> {
  const updated = await tx
    .update(clients)
    .set({ name: null, businessName: "Erased", contact: "erased", email: null, erasedAt: new Date() })
    .where(and(eq(clients.id, clientId), sql`${clients.erasedAt} is null`))
    .returning({ id: clients.id });
  if (updated.length === 0) return 0;
  await tx
    .update(orders)
    .set({ notes: null, adminNotes: null, designUrl: null })
    .where(eq(orders.clientId, clientId));
  return 1;
}

/** Fetches today's exchange rates and keeps them (history, and the record of what clients were shown). */
export async function refreshRates() {
  const live = await fetchLiveRates();
  if (!live) {
    log.warn("exchange rates unavailable, keeping fallback");
    return { stored: 0, source: "fallback" };
  }
  const rows = CURRENCIES.map((c) => ({
    day: live.date,
    quote: c.code,
    rate: live.rates[c.code],
    source: live.source,
  }));
  await db()
    .insert(fxRates)
    .values(rows)
    .onConflictDoUpdate({
      target: [fxRates.day, fxRates.quote],
      set: { rate: sql`excluded.rate`, source: sql`excluded.source`, fetchedAt: sql`now()` },
    });
  return { stored: rows.length, source: live.source };
}
