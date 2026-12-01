import { type HandleUploadBody, handleUpload } from "@vercel/blob/client";
import { json } from "@/server/http";
import { log } from "@/server/log";
import { findOrderIdByStatusToken } from "@/server/orders";
import {
  canUpload,
  MAX_UPLOAD_BYTES,
  orderPrefix,
  recordUpload,
  UPLOAD_TYPES,
  uploadsEnabled,
} from "@/server/uploads";

export const runtime = "nodejs";

/** Issues a short-lived, single-file upload token for the client's own order folder. */
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  if (!uploadsEnabled()) return json({ error: "uploads_off" }, 503);
  const orderId = await findOrderIdByStatusToken((await params).token);
  if (!orderId) return json({ error: "not_found" }, 404);
  const body = (await req.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (!pathname.startsWith(orderPrefix(orderId)) || !(await canUpload(orderId))) {
          throw new Error("Uploads aren't allowed for this order right now");
        }
        return {
          allowedContentTypes: UPLOAD_TYPES,
          maximumSizeInBytes: MAX_UPLOAD_BYTES,
          addRandomSuffix: true,
          validUntil: Date.now() + 10 * 60 * 1000,
          tokenPayload: JSON.stringify({ orderId }),
        };
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        const id = JSON.parse(tokenPayload ?? "{}").orderId as string | undefined;
        if (id)
          await recordUpload(id, blob.pathname, null).catch((err) => log.error("upload record failed", err));
      },
    });
    return json(result);
  } catch (err) {
    return json({ error: "upload", message: err instanceof Error ? err.message : "Upload failed" }, 400);
  }
}
