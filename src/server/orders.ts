import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { v7 as uuidv7 } from "uuid";
import { ADDONS, type AddonId, WEBSITE_TYPES, type WebsiteTypeId } from "@/config/pricing";
import { type Channel, normalizeContact, normalizeEmail } from "@/core/order-input";
import { quote, type Selection } from "@/core/pricing";
import { normalizeSelection } from "@/core/selection";
import { PRICING_VERSION, randomRef, sha256, statusTokenFor } from "./crypto";
import { db, type Tx } from "./db";
import { clients, idempotencyKeys, notifications, orderEvents, orderItems, orders } from "./db/schema";

export class OrderInputError extends Error {
  constructor(
    readonly field: string,
    message: string,
  ) {
    super(message);
    this.name = "OrderInputError";
  }
}

export class IdempotencyConflictError extends Error {
  constructor() {
    super("This idempotency key was already used for a different order.");
    this.name = "IdempotencyConflictError";
  }
}

export interface NewOrder {
  selection: Selection;
  client: { name?: string; business: string; channel: Channel; contact: string; email?: string };
  notes?: string;
  locale: "en" | "ar";
  displayCurrency: string;
  fx?: { rate: string; date: string; source: string } | null;
  source?: "web" | "fallback_import" | "admin";
}

export interface CreatedOrder {
  id: string;
  ref: string;
  statusToken: string;
  totalCents: number;
  depositCents: number;
  deliveryDays: number;
  /** False when an earlier identical request already created this order. */
  created: boolean;
}

const typeName = (id: string) => WEBSITE_TYPES.find((t) => t.id === id)?.name.en ?? id;
const addonName = (id: string) => ADDONS.find((a) => a.id === id)?.name.en ?? id;

/** Checks and cleans client details. Throws OrderInputError with the field that's wrong. */
export function cleanClient(c: NewOrder["client"]) {
  const contact = normalizeContact(c.channel, c.contact);
  if ("error" in contact) throw new OrderInputError("contact", `Invalid ${c.channel} contact.`);
  let email: string | null = null;
  if (c.channel === "email") email = contact.value;
  else if (c.email?.trim()) {
    email = normalizeEmail(c.email);
    if (!email) throw new OrderInputError("email", "Invalid email address.");
  }
  const business = c.business.trim();
  if (!business) throw new OrderInputError("business", "Business name is required.");
  return {
    name: c.name?.trim() || null,
    businessName: business,
    channel: c.channel,
    contact: contact.value,
    email,
  };
}

/**
 * Saves an order and everything that belongs to it in ONE transaction: the client, the order, a snapshot of
 * every line, the first history event and the notifications to send. Either all of it is saved or none of it.
 *
 * The total is always recomputed here from src/config/pricing.ts; nothing the browser says about money is used.
 * With an idempotency key, repeating the same request returns the same order instead of creating a duplicate.
 */
export async function createOrder(
  input: NewOrder,
  idempotency?: { key: string; requestHash: string },
): Promise<CreatedOrder> {
  const selection = normalizeSelection(input.selection);
  const q = quote(selection); // throws PricingError for unknown types/add-ons
  const client = cleanClient(input.client);

  const database = db();

  if (idempotency) {
    const existing = await findByIdempotencyKey(idempotency.key, idempotency.requestHash);
    if (existing) return existing;
  }

  try {
    return await database.transaction(async (tx) => {
      const [clientRow] = await tx
        .insert(clients)
        .values({ ...client, locale: input.locale })
        .returning({ id: clients.id });
      if (!clientRow) throw new Error("Client insert returned nothing");

      const orderId = uuidv7();
      const ref = await uniqueRef(tx);
      const statusToken = statusTokenFor(orderId);

      await tx.insert(orders).values({
        id: orderId,
        ref,
        statusTokenHash: sha256(statusToken),
        clientId: clientRow.id,
        websiteType: q.type.id,
        totalCents: q.totalCents,
        depositCents: q.depositCents,
        finalCents: q.finalCents,
        carePlan: q.carePlan,
        careMonthlyCents: q.careMonthlyCents,
        deliveryDays: q.deliveryDays,
        rush: q.rush,
        displayCurrency: input.displayCurrency,
        fxRate: input.fx?.rate ?? null,
        fxDate: input.fx?.date ?? null,
        fxSource: input.fx?.source ?? null,
        pricingVersion: PRICING_VERSION,
        notes: input.notes?.trim() || null,
        source: input.source ?? "web",
      });

      await tx.insert(orderItems).values(
        q.lines.map((l, i) => ({
          orderId,
          position: i,
          kind: l.kind,
          code: l.code,
          name:
            l.kind === "website" ? typeName(l.code) : l.kind === "addon" ? addonName(l.code) : "Extra page",
          unitCents: l.unitCents,
          quantity: l.quantity,
          included: l.included,
          totalCents: l.totalCents,
        })),
      );

      await tx.insert(orderEvents).values({
        orderId,
        type: "created",
        toStatus: "new",
        actor: input.source === "admin" ? "admin" : "client",
        detail: { source: input.source ?? "web", pricingVersion: PRICING_VERSION },
      });

      // Save first, notify second: these rows are picked up right after the commit and retried until sent.
      const notes: (typeof notifications.$inferInsert)[] = [
        { orderId, kind: "order_created", channel: "discord" },
        { orderId, kind: "order_created", channel: "email_owner" },
      ];
      if (client.email) notes.push({ orderId, kind: "order_received", channel: "email_client" });
      await tx.insert(notifications).values(notes);

      if (idempotency) {
        await tx
          .insert(idempotencyKeys)
          .values({ key: idempotency.key, requestHash: idempotency.requestHash, orderId });
      }

      return {
        id: orderId,
        ref,
        statusToken,
        totalCents: q.totalCents,
        depositCents: q.depositCents,
        deliveryDays: q.deliveryDays,
        created: true,
      };
    });
  } catch (err) {
    // Two identical requests raced each other: the loser returns the winner's order.
    if (idempotency && isUniqueViolation(err, "idempotency_keys_pkey")) {
      const existing = await findByIdempotencyKey(idempotency.key, idempotency.requestHash);
      if (existing) return existing;
    }
    throw err;
  }
}

async function findByIdempotencyKey(key: string, requestHash: string): Promise<CreatedOrder | null> {
  const [row] = await db()
    .select({
      requestHash: idempotencyKeys.requestHash,
      id: orders.id,
      ref: orders.ref,
      totalCents: orders.totalCents,
      depositCents: orders.depositCents,
      deliveryDays: orders.deliveryDays,
    })
    .from(idempotencyKeys)
    .innerJoin(orders, eq(orders.id, idempotencyKeys.orderId))
    .where(eq(idempotencyKeys.key, key))
    .limit(1);
  if (!row) return null;
  if (row.requestHash !== requestHash) throw new IdempotencyConflictError();
  return {
    id: row.id,
    ref: row.ref,
    statusToken: statusTokenFor(row.id),
    totalCents: row.totalCents,
    depositCents: row.depositCents,
    deliveryDays: row.deliveryDays,
    created: false,
  };
}

async function uniqueRef(tx: Tx): Promise<string> {
  for (let i = 0; i < 20; i++) {
    const ref = randomRef("TH");
    const [taken] = await tx.select({ id: orders.id }).from(orders).where(eq(orders.ref, ref)).limit(1);
    if (!taken) return ref;
  }
  throw new Error("Could not find a free order reference");
}

export function isUniqueViolation(err: unknown, constraint?: string): boolean {
  const e = (err as { cause?: unknown })?.cause ?? err;
  const code = (e as { code?: string })?.code;
  const name = (e as { constraint?: string })?.constraint;
  return code === "23505" && (!constraint || name === constraint);
}

/** Finds an order from the secret in a status link. Deleted orders are not found. */
export async function findOrderIdByStatusToken(token: string): Promise<string | null> {
  if (!/^[A-Za-z0-9_-]{32}$/.test(token)) return null;
  const [row] = await db()
    .select({ id: orders.id })
    .from(orders)
    .where(and(eq(orders.statusTokenHash, sha256(token)), isNull(orders.deletedAt)))
    .limit(1);
  return row?.id ?? null;
}

export type { AddonId, WebsiteTypeId };
