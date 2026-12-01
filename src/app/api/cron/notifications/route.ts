import { isCronRequest } from "@/server/cron";
import { json } from "@/server/http";
import { log } from "@/server/log";
import { dispatchDue } from "@/server/notifications";

export const runtime = "nodejs";
export const maxDuration = 120;

/** Hourly: retries notifications that failed, with growing gaps between tries. */
export async function GET(req: Request) {
  if (!isCronRequest(req)) return json({ error: "unauthorized" }, 401);
  const result = await dispatchDue({ limit: 100 });
  if (result.sent || result.failed) log.info("notification retry run", result);
  return json(result);
}
