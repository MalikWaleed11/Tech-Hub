import { type HandleUploadBody, handleUpload } from "@vercel/blob/client";
import { json } from "@/server/http";
import { log } from "@/server/log";
import {
  canUploadToMockup,
  MAX_UPLOAD_BYTES,
  mockupPrefix,
  recordMockupUpload,
  UPLOAD_TYPES,
  uploadsEnabled,
  verifyMockupUploadGrant,
} from "@/server/uploads";

export const runtime = "nodejs";

/**
 * Issues a short-lived, single-file upload token for a mockup request that was just sent.
 * The browser must present the signed grant it received when the request was saved.
 */
export async function POST(req: Request) {
  if (!uploadsEnabled()) return json({ error: "uploads_off" }, 503);
  const body = (await req.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        let grant: unknown = null;
        try {
          grant = JSON.parse(clientPayload ?? "null");
        } catch {
          // Not JSON: treated as no grant.
        }
        const mockupId = verifyMockupUploadGrant(grant);
        if (
          !mockupId ||
          !pathname.startsWith(mockupPrefix(mockupId)) ||
          !(await canUploadToMockup(mockupId))
        ) {
          throw new Error("Files can't be added to this request");
        }
        return {
          allowedContentTypes: UPLOAD_TYPES,
          maximumSizeInBytes: MAX_UPLOAD_BYTES,
          addRandomSuffix: true,
          validUntil: Date.now() + 10 * 60 * 1000,
          tokenPayload: JSON.stringify({ mockupId }),
        };
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        const id = JSON.parse(tokenPayload ?? "{}").mockupId as string | undefined;
        if (id)
          await recordMockupUpload(id, blob.pathname, null).catch((err) =>
            log.error("mockup upload record failed", err),
          );
      },
    });
    return json(result);
  } catch (err) {
    return json({ error: "upload", message: err instanceof Error ? err.message : "Upload failed" }, 400);
  }
}
