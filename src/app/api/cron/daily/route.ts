import { revalidateTag } from "next/cache";
import { isCronRequest } from "@/server/cron";
import { json } from "@/server/http";
import { log } from "@/server/log";
import { refreshRates, runRetention } from "@/server/maintenance";

export const runtime = "nodejs";
export const maxDuration = 120;

/** Daily: refresh exchange rates, then apply the data retention policy. */
export async function GET(req: Request) {
  if (!isCronRequest(req)) return json({ error: "unauthorized" }, 401);
  const out: Record<string, unknown> = {};
  try {
    out.rates = await refreshRates();
    revalidateTag("fx", "max");
  } catch (err) {
    log.error("daily rates failed", err);
    out.rates = "failed";
  }
  try {
    out.retention = await runRetention();
  } catch (err) {
    log.error("daily retention failed", err);
    out.retention = "failed";
  }
  return json(out);
}
