import "server-only";
import { sql } from "drizzle-orm";
import { hashIp } from "./crypto";
import { db } from "./db";

/**
 * Fixed-window rate limit stored in Postgres (no extra service). Keys are salted hashes of the IP address.
 * Returns true when the request is allowed. If the database is unreachable it allows the request: losing
 * a real order is worse than letting a little spam through, and spam is also stopped by Turnstile.
 */
export async function allowRequest(
  ip: string,
  scope: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> {
  const key = hashIp(ip, scope);
  const windowStart = new Date(Math.floor(Date.now() / (windowSeconds * 1000)) * windowSeconds * 1000);
  try {
    const rows = await db().execute<{ count: number }>(sql`
      insert into rate_limits (key, window_start, count) values (${key}, ${windowStart.toISOString()}, 1)
      on conflict (key, window_start) do update set count = rate_limits.count + 1, updated_at = now()
      returning count`);
    const count = Number(rows.rows[0]?.count ?? 0);
    return count <= limit;
  } catch {
    return true;
  }
}

/** The visitor's IP as reported by Vercel's edge (never trusted for anything but rate limiting). */
export function clientIp(headers: Headers): string {
  return (
    headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}
