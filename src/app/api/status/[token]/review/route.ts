import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/server/db";
import { orders, reviews } from "@/server/db/schema";
import { fieldErrors, json, readJson } from "@/server/http";
import { findOrderIdByStatusToken, isUniqueViolation } from "@/server/orders";

export const runtime = "nodejs";

const schema = z
  .object({
    rating: z.number().int().min(1).max(5),
    body: z.string().trim().min(10).max(1500),
    displayName: z.string().trim().min(1).max(80),
    businessLabel: z.string().trim().max(120).default(""),
    permission: z.boolean(),
  })
  .strict();

/** A finished client leaves a review. It's only ever shown publicly with permission and after your approval. */
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const orderId = await findOrderIdByStatusToken((await params).token);
  if (!orderId) return json({ error: "not_found" }, 404);
  const [o] = await db().select({ status: orders.status }).from(orders).where(eq(orders.id, orderId));
  if (o?.status !== "paid_in_full" && o?.status !== "delivered") return json({ error: "validation" }, 400);
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return json({ error: "validation", fields: fieldErrors(parsed.error) }, 400);
  try {
    await db()
      .insert(reviews)
      .values({
        orderId,
        rating: parsed.data.rating,
        body: parsed.data.body,
        displayName: parsed.data.displayName,
        businessLabel: parsed.data.businessLabel || null,
        permissionToPublish: parsed.data.permission,
      });
    return json({ ok: true }, 201);
  } catch (err) {
    if (isUniqueViolation(err)) return json({ error: "duplicate" }, 409);
    throw err;
  }
}
