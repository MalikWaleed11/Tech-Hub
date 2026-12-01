import { z } from "zod";
import { json, readJson } from "@/server/http";
import { log } from "@/server/log";
import { findOrderIdByStatusToken } from "@/server/orders";
import { recordUpload, uploadsEnabled } from "@/server/uploads";

export const runtime = "nodejs";

const schema = z
  .object({ pathname: z.string().min(1).max(400), name: z.string().max(200).optional() })
  .strict();

/** Called by the browser after an upload finishes, so the file shows on the status page straight away. */
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  if (!uploadsEnabled()) return json({ error: "uploads_off" }, 503);
  const orderId = await findOrderIdByStatusToken((await params).token);
  if (!orderId) return json({ error: "not_found" }, 404);
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return json({ error: "validation" }, 400);
  try {
    await recordUpload(orderId, parsed.data.pathname, parsed.data.name ?? null);
    return json({ ok: true });
  } catch (err) {
    log.warn("upload confirm rejected", { orderId, reason: err instanceof Error ? err.message : "unknown" });
    return json({ error: "validation" }, 400);
  }
}
