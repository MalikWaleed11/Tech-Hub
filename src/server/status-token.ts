/**
 * Status-link tokens, kept free of "server-only" and of the env loader so the deploy-time migration script
 * can use them too. Server code only: never import this from a client component.
 */
import { createHash, createHmac } from "node:crypto";
import type { Pool } from "pg";

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

/**
 * The secret part of a client's status link. Derived from the order id with HMAC, so it never needs storing:
 * the database keeps only its SHA-256 hash for lookups, and the admin can always regenerate the link.
 * 32 base64url characters = 192 bits, impossible to guess.
 */
export function deriveStatusToken(secret: string, orderId: string): string {
  return createHmac("sha256", secret).update(`status:${orderId}`).digest("base64url").slice(0, 32);
}

/**
 * After STATUS_LINK_SECRET changes, stored hashes still match the old links. This re-issues every live
 * order's link under the current secret: old links stop working, and the links the admin shows work.
 * Does nothing when the secret hasn't changed. Returns how many links were re-issued.
 */
export async function reissueStatusLinks(pool: Pool, secret: string): Promise<number> {
  const { rows } = await pool.query<{ id: string; status_token_hash: string }>(
    "select id, status_token_hash from orders where deleted_at is null",
  );
  let changed = 0;
  for (const row of rows) {
    const hash = sha256(deriveStatusToken(secret, row.id));
    if (hash === row.status_token_hash) continue;
    await pool.query("update orders set status_token_hash = $1 where id = $2", [hash, row.id]);
    changed += 1;
  }
  return changed;
}
