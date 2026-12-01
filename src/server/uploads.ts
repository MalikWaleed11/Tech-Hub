import "server-only";
import { head } from "@vercel/blob";
import { and, count, eq } from "drizzle-orm";
import { db } from "./db";
import { orders, uploads } from "./db/schema";
import { env } from "./env";

export const UPLOAD_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "application/pdf",
];
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const MAX_FILES_PER_ORDER = 30;

export function uploadsEnabled(): boolean {
  return Boolean(env().BLOB_READ_WRITE_TOKEN);
}

/** Files for an order live under orders/<order id>/, stored privately: only the admin can open them. */
export function orderPrefix(orderId: string) {
  return `orders/${orderId}/`;
}

export async function canUpload(orderId: string): Promise<boolean> {
  const [o] = await db()
    .select({ status: orders.status, deletedAt: orders.deletedAt })
    .from(orders)
    .where(eq(orders.id, orderId));
  if (!o || o.deletedAt || ["declined", "cancelled", "paid_in_full"].includes(o.status)) return false;
  const [c] = await db().select({ n: count() }).from(uploads).where(eq(uploads.orderId, orderId));
  return (c?.n ?? 0) < MAX_FILES_PER_ORDER;
}

/** Records an uploaded file after checking with Vercel Blob that it exists and belongs to this order. */
export async function recordUpload(orderId: string, pathname: string, originalName: string | null) {
  if (!pathname.startsWith(orderPrefix(orderId))) throw new Error("File doesn't belong to this order");
  const [existing] = await db()
    .select({ id: uploads.id })
    .from(uploads)
    .where(and(eq(uploads.orderId, orderId), eq(uploads.pathname, pathname)));
  if (existing) return existing.id;
  const meta = await head(pathname);
  if (!UPLOAD_TYPES.includes(meta.contentType) || meta.size > MAX_UPLOAD_BYTES)
    throw new Error("File type or size not allowed");
  const [row] = await db()
    .insert(uploads)
    .values({
      orderId,
      url: meta.url,
      pathname,
      contentType: meta.contentType,
      sizeBytes: meta.size,
      originalName: originalName?.slice(0, 200) ?? null,
      kind: meta.contentType === "application/pdf" ? "document" : "photo",
    })
    .returning({ id: uploads.id });
  return row?.id;
}
