import { z } from "zod";
import { json, readJson } from "@/server/http";
import { log } from "@/server/log";
import { recordMockupUpload, uploadsEnabled, verifyMockupUploadGrant } from "@/server/uploads";

export const runtime = "nodejs";

const schema = z
  .object({
    grant: z.unknown(),
    pathname: z.string().min(1).max(400),
    name: z.string().max(200).optional(),
  })
  .strict();

/** Called by the browser after each file finishes uploading, so it shows on the lead in the admin straight away. */
export async function POST(req: Request) {
  if (!uploadsEnabled()) return json({ error: "uploads_off" }, 503);
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return json({ error: "validation" }, 400);
  const mockupId = verifyMockupUploadGrant(parsed.data.grant);
  if (!mockupId) return json({ error: "forbidden" }, 403);
  try {
    await recordMockupUpload(mockupId, parsed.data.pathname, parsed.data.name ?? null);
    return json({ ok: true });
  } catch (err) {
    log.warn("mockup upload confirm rejected", {
      mockupId,
      reason: err instanceof Error ? err.message : "unknown",
    });
    return json({ error: "validation" }, 400);
  }
}
