import { isCronRequest } from "@/server/cron";
import { json } from "@/server/http";
import { log } from "@/server/log";
import { dispatchDue } from "@/server/notifications";

export const runtime = "nodejs";
export const maxDuration = 120;

/**
 * Retries notifications that failed, with growing gaps between tries. Runs once a day, because Vercel's free
 * Hobby plan only allows daily jobs. On Pro, set the schedule in vercel.json to "17 * * * *" to retry hourly.
 */
export async function GET(req: Request) {
  if (!isCronRequest(req)) return json({ error: "unauthorized" }, 401);
  const result = await dispatchDue({ limit: 100 });
  if (result.sent || result.failed) log.info("notification retry run", result);
  return json(result);
}
