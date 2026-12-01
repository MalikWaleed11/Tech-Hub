import "server-only";
import { createHmac } from "node:crypto";
import { head } from "@vercel/blob";
import { and, count, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import {
  MAX_FILES_PER_MOCKUP,
  MAX_FILES_PER_ORDER,
  MAX_UPLOAD_BYTES,
  UPLOAD_TYPES,
} from "@/core/upload-limits";
import { safeEqual } from "./crypto";
import { db } from "./db";
import { mockupRequests, orders, uploads } from "./db/schema";
import { env } from "./env";

export { MAX_FILES_PER_MOCKUP, MAX_FILES_PER_ORDER, MAX_UPLOAD_BYTES, UPLOAD_TYPES };
/** How long after sending a mockup request its files can still be attached. */
export const MOCKUP_UPLOAD_MINUTES = 30;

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

type Owner = { orderId: string } | { mockupId: string };

/** Records an uploaded file after checking with Vercel Blob that it exists, and that it's in its owner's folder. */
async function recordFile(owner: Owner, pathname: string, originalName: string | null) {
  const prefix = "orderId" in owner ? orderPrefix(owner.orderId) : mockupPrefix(owner.mockupId);
  if (!pathname.startsWith(prefix)) throw new Error("File doesn't belong here");
  const ownerMatch =
    "orderId" in owner ? eq(uploads.orderId, owner.orderId) : eq(uploads.mockupId, owner.mockupId);
  const [existing] = await db()
    .select({ id: uploads.id })
    .from(uploads)
    .where(and(ownerMatch, eq(uploads.pathname, pathname)));
  if (existing) return existing.id;
  const meta = await head(pathname);
  if (!UPLOAD_TYPES.includes(meta.contentType) || meta.size > MAX_UPLOAD_BYTES)
    throw new Error("File type or size not allowed");
  const [row] = await db()
    .insert(uploads)
    .values({
      ...owner,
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

export function recordUpload(orderId: string, pathname: string, originalName: string | null) {
  return recordFile({ orderId }, pathname, originalName);
}

/* ---------- Files sent with a free mockup request ---------- */

/** Files for a mockup request live under mockups/<request id>/, stored privately like order files. */
export function mockupPrefix(mockupId: string) {
  return `mockups/${mockupId}/`;
}

function signGrant(mockupId: string, expires: number) {
  return createHmac("sha256", env().STATUS_LINK_SECRET)
    .update(`mockup-upload:${mockupId}:${expires}`)
    .digest("base64url");
}

export type MockupUploadGrant = { id: string; expires: number; sig: string };

/**
 * Permission to attach files to a mockup request that was just sent. It is given only in the reply to the
 * request itself, is signed so it can't be forged or pointed at another request, and expires.
 */
export function mockupUploadGrant(mockupId: string, now = Date.now()): MockupUploadGrant {
  const expires = now + MOCKUP_UPLOAD_MINUTES * 60_000;
  return { id: mockupId, expires, sig: signGrant(mockupId, expires) };
}

const grantSchema = z
  .object({ id: z.uuid(), expires: z.number().int(), sig: z.string().min(1).max(100) })
  .strict();

/** Returns the mockup request id if the grant is genuine and still valid, otherwise null. */
export function verifyMockupUploadGrant(value: unknown, now = Date.now()): string | null {
  const parsed = grantSchema.safeParse(value);
  if (!parsed.success) return null;
  const { id, expires, sig } = parsed.data;
  if (expires < now || expires > now + MOCKUP_UPLOAD_MINUTES * 60_000) return null;
  return safeEqual(sig, signGrant(id, expires)) ? id : null;
}

export async function canUploadToMockup(mockupId: string): Promise<boolean> {
  const [m] = await db()
    .select({ id: mockupRequests.id })
    .from(mockupRequests)
    .where(and(eq(mockupRequests.id, mockupId), isNull(mockupRequests.deletedAt)));
  if (!m) return false;
  const [c] = await db().select({ n: count() }).from(uploads).where(eq(uploads.mockupId, mockupId));
  return (c?.n ?? 0) < MAX_FILES_PER_MOCKUP;
}

export async function recordMockupUpload(mockupId: string, pathname: string, originalName: string | null) {
  if (!(await canUploadToMockup(mockupId))) throw new Error("No more files can be added to this request");
  return recordFile({ mockupId }, pathname, originalName);
}
