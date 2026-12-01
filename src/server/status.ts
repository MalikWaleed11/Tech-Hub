import "server-only";
import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "./db";
import { clients, orderEvents, orderItems, orders, payments, reviews, uploads } from "./db/schema";

/** Everything the client's status page shows. Only what the client already knows or needs. */
export async function getStatusView(orderId: string) {
  const database = db();
  const [row] = await database
    .select({ order: orders, clientName: clients.name, locale: clients.locale })
    .from(orders)
    .innerJoin(clients, eq(clients.id, orders.clientId))
    .where(eq(orders.id, orderId))
    .limit(1);
  if (!row) return null;
  const [items, pays, files, events, review] = await Promise.all([
    database
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, orderId))
      .orderBy(asc(orderItems.position)),
    database.select().from(payments).where(eq(payments.orderId, orderId)).orderBy(desc(payments.createdAt)),
    database
      .select({
        id: uploads.id,
        name: uploads.originalName,
        kind: uploads.kind,
        createdAt: uploads.createdAt,
      })
      .from(uploads)
      .where(eq(uploads.orderId, orderId))
      .orderBy(asc(uploads.createdAt)),
    database
      .select({ type: orderEvents.type, toStatus: orderEvents.toStatus, createdAt: orderEvents.createdAt })
      .from(orderEvents)
      .where(and(eq(orderEvents.orderId, orderId)))
      .orderBy(asc(orderEvents.createdAt)),
    database.select({ id: reviews.id }).from(reviews).where(eq(reviews.orderId, orderId)).limit(1),
  ]);
  return { ...row, items, payments: pays, files, events, hasReview: review.length > 0 };
}

export type StatusView = NonNullable<Awaited<ReturnType<typeof getStatusView>>>;
