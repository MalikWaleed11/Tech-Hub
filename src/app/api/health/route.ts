import { sql } from "drizzle-orm";
import { db } from "@/server/db";
import { notifications } from "@/server/db/schema";
import { env } from "@/server/env";
import { json } from "@/server/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/health          quick check that the site is up (used by the uptime monitor every few minutes).
 *                          It does NOT touch the database, so the monitor never keeps Neon awake (and billing).
 * GET /api/health?deep=1   also checks the database and reports stuck notifications.
 */
export async function GET(req: Request) {
  const e = env();
  const config = {
    discord: Boolean(e.DISCORD_WEBHOOK_URL),
    email: Boolean(e.RESEND_API_KEY),
    clientEmails: e.CLIENT_EMAILS_ENABLED,
    adminSignIn: Boolean(e.GITHUB_CLIENT_ID && e.GITHUB_CLIENT_SECRET && e.ADMIN_GITHUB_ID),
    spamCheck: Boolean(e.TURNSTILE_SECRET_KEY),
    uploads: Boolean(e.BLOB_READ_WRITE_TOKEN),
    errorTracking: Boolean(e.SENTRY_DSN),
  };
  if (new URL(req.url).searchParams.get("deep") !== "1") return json({ ok: true, config });

  const started = Date.now();
  try {
    const [row] = await db()
      .select({ dead: sql<number>`count(*) filter (where ${notifications.status} = 'dead')`.mapWith(Number) })
      .from(notifications);
    return json({
      ok: true,
      config,
      database: { ok: true, ms: Date.now() - started },
      deadNotifications: row?.dead ?? 0,
    });
  } catch {
    return json({ ok: false, config, database: { ok: false, ms: Date.now() - started } }, 503);
  }
}
