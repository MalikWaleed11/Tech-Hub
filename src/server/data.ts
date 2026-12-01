import "server-only";
import { del } from "@vercel/blob";
import { eq, inArray, sql } from "drizzle-orm";
import { db } from "./db";
import {
  adminAudit,
  clients,
  fxRates,
  mockupRequests,
  notifications,
  orderEvents,
  orderItems,
  orders,
  payments,
  reviews,
  uploads,
} from "./db/schema";
import { env } from "./env";
import { eraseClientTx } from "./maintenance";

/** Every business table, for the one-click "Download all my data" in the admin. */
export async function exportAll() {
  const database = db();
  const [c, o, i, e, p, m, u, r, n, f, a] = await Promise.all([
    database.select().from(clients),
    database.select().from(orders),
    database.select().from(orderItems),
    database.select().from(orderEvents),
    database.select().from(payments),
    database.select().from(mockupRequests),
    database.select().from(uploads),
    database.select().from(reviews),
    database.select().from(notifications),
    database.select().from(fxRates),
    database.select().from(adminAudit),
  ]);
  return {
    exportedAt: new Date().toISOString(),
    clients: c,
    orders: o,
    orderItems: i,
    orderEvents: e,
    payments: p,
    mockupRequests: m,
    uploads: u,
    reviews: r,
    notifications: n,
    fxRates: f,
    adminAudit: a,
  };
}

/** Everything held about one client, for a data access request. */
export async function exportClient(clientId: string) {
  const database = db();
  const [client] = await database.select().from(clients).where(eq(clients.id, clientId));
  if (!client) return null;
  const clientOrders = await database.select().from(orders).where(eq(orders.clientId, clientId));
  const ids = clientOrders.map((o) => o.id);
  const none = ids.length === 0;
  const [items, pays, files, revs] = await Promise.all([
    none ? [] : database.select().from(orderItems).where(inArray(orderItems.orderId, ids)),
    none ? [] : database.select().from(payments).where(inArray(payments.orderId, ids)),
    none ? [] : database.select().from(uploads).where(inArray(uploads.orderId, ids)),
    none ? [] : database.select().from(reviews).where(inArray(reviews.orderId, ids)),
  ]);
  return {
    exportedAt: new Date().toISOString(),
    client,
    orders: clientOrders,
    items,
    payments: pays,
    files,
    reviews: revs,
  };
}

/**
 * Erases one client's personal data on request: details replaced with placeholders, their files deleted from
 * storage, their reviews removed. Order amounts and payments stay, because you need them for your records.
 */
export async function eraseClient(clientId: string) {
  const database = db();
  const clientOrders = await database
    .select({ id: orders.id })
    .from(orders)
    .where(eq(orders.clientId, clientId));
  const ids = clientOrders.map((o) => o.id);
  const files = ids.length ? await database.select().from(uploads).where(inArray(uploads.orderId, ids)) : [];
  if (files.length && env().BLOB_READ_WRITE_TOKEN) await del(files.map((f) => f.url));
  await database.transaction(async (tx) => {
    await tx.execute(sql`set local app.allow_history_delete = 'on'`);
    if (ids.length) {
      await tx.delete(uploads).where(inArray(uploads.orderId, ids));
      await tx.delete(reviews).where(inArray(reviews.orderId, ids));
    }
    await eraseClientTx(tx, clientId);
  });
  return { orders: ids.length, files: files.length };
}

/** Turns rows into CSV (RFC 4180), for spreadsheets. */
export function toCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "";
  const cols = Object.keys(rows[0] as object);
  const cell = (v: unknown) => {
    const s =
      v instanceof Date
        ? v.toISOString()
        : v === null || v === undefined
          ? ""
          : typeof v === "object"
            ? JSON.stringify(v)
            : String(v);
    // Neutralise spreadsheet formulas so a client's text can't run in Excel.
    const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
    return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  return [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\r\n");
}
