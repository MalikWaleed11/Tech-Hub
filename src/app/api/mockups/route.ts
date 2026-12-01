import { after } from "next/server";
import { mockupInputSchema } from "@/core/order-input";
import { checkBot } from "@/server/bot";
import { env } from "@/server/env";
import { fieldErrors, json, readJson, sameOrigin } from "@/server/http";
import { log } from "@/server/log";
import { createMockupRequest } from "@/server/mockups";
import { dispatchForOrder } from "@/server/notifications";
import { deliverWithoutDatabase } from "@/server/notifications/fallback";
import { OrderInputError } from "@/server/orders";
import { allowRequest, clientIp } from "@/server/rate-limit";
import { mockupUploadGrant, uploadsEnabled } from "@/server/uploads";

export const runtime = "nodejs";
export const maxDuration = 60;

/** POST /api/mockups — free homepage mockup requests, saved as leads. */
export async function POST(req: Request) {
  if (!sameOrigin(req, env().APP_URL)) return json({ error: "forbidden" }, 403);
  const body = await readJson(req);
  if (body === undefined) return json({ error: "validation", fields: {} }, 400);
  const parsed = mockupInputSchema.safeParse(body);
  if (!parsed.success) return json({ error: "validation", fields: fieldErrors(parsed.error) }, 400);
  const { bot: botInput, ...input } = parsed.data;

  const ip = clientIp(req.headers);
  const bot = await checkBot(botInput, ip);
  if (!bot.ok) return json({ error: "bot" }, 400);
  if (!(await allowRequest(ip, "mockups:10m", 3, 600))) return json({ error: "rate_limited" }, 429);

  try {
    const row = await createMockupRequest(input);
    after(() =>
      dispatchForOrder(null, row.id).catch((err) => log.error("dispatch after mockup failed", err)),
    );
    // Files are sent after the request is saved, so a slow upload can never lose the request itself.
    return json({ ref: row.ref, upload: uploadsEnabled() ? mockupUploadGrant(row.id) : null }, 201);
  } catch (err) {
    if (err instanceof OrderInputError)
      return json({ error: "validation", fields: { [err.field]: err.message } }, 400);
    log.error("mockup request could not be saved", err);
    const summary = Object.entries(input)
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n");
    const ref = await deliverWithoutDatabase("mockup", input, summary);
    return ref ? json({ ref }, 202) : json({ error: "server" }, 503);
  }
}
