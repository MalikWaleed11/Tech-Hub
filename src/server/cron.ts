import "server-only";
import { safeEqual } from "./crypto";
import { env } from "./env";

/** Vercel sends "Authorization: Bearer <CRON_SECRET>" to scheduled jobs. Anything else is refused. */
export function isCronRequest(req: Request): boolean {
  const header = req.headers.get("authorization") ?? "";
  return safeEqual(header, `Bearer ${env().CRON_SECRET}`);
}
