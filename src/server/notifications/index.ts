import "server-only";
import { render } from "@react-email/components";
import { and, eq, inArray, lte, or, sql } from "drizzle-orm";
import { Resend } from "resend";
import { SITE } from "@/config/site";
import { db } from "../db";
import { notifications } from "../db/schema";
import { env } from "../env";
import { log } from "../log";
import {
  clientEmail,
  type DiscordMessage,
  type EmailMessage,
  loadOrderContext,
  ownerMockupMessages,
  ownerOrderDiscord,
  ownerOrderEmail,
} from "./content";

/**
 * Sends alerts and emails from the notifications table.
 *
 *   order saved  ->  rows inserted as "pending" in the same transaction
 *                ->  sent right after the response (inline, 2 quick tries)
 *                ->  anything still failing is retried by the scheduled job (daily on Hobby, hourly on Pro)
 *                ->  after 6 tries it's "dead" and shows as a red banner in the admin
 */

/** Minutes to wait before the next try, by attempt number. */
export const BACKOFF_MINUTES = [1, 5, 30, 120, 360, 1440];
export const MAX_ATTEMPTS = BACKOFF_MINUTES.length;

export class NotConfiguredError extends Error {
  constructor(what: string) {
    super(`${what} is not configured`);
    this.name = "NotConfiguredError";
  }
}

class SkipError extends Error {}

/* ---------- Channels ---------- */

export async function sendDiscord(
  message: DiscordMessage,
  webhookUrl = env().DISCORD_WEBHOOK_URL,
): Promise<void> {
  if (!webhookUrl) throw new NotConfiguredError("DISCORD_WEBHOOK_URL");
  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    // allowed_mentions: client text can never ping @everyone in your server.
    body: JSON.stringify({ username: SITE.name, allowed_mentions: { parse: [] }, ...message }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    const retryAfter = res.headers.get("retry-after");
    throw new Error(`Discord returned ${res.status}${retryAfter ? ` (retry after ${retryAfter}s)` : ""}`);
  }
}

let resend: Resend | null = null;

export async function sendEmail(message: EmailMessage): Promise<void> {
  const key = env().RESEND_API_KEY;
  if (!key) throw new NotConfiguredError("RESEND_API_KEY");
  resend ??= new Resend(key);
  const [html, text] = await Promise.all([render(message.react), render(message.react, { plainText: true })]);
  const { error } = await resend.emails.send({
    from: env().EMAIL_FROM,
    to: message.to,
    subject: message.subject,
    html,
    text,
    replyTo: message.replyTo,
  });
  if (error) throw new Error(`Resend: ${error.name}: ${error.message}`);
}

/* ---------- Building and sending one notification ---------- */

type Row = typeof notifications.$inferSelect;

async function deliver(n: Row): Promise<void> {
  if (n.mockupId) {
    const m = await ownerMockupMessages(n.mockupId);
    if (!m) throw new SkipError("Mockup request no longer exists");
    if (n.channel === "discord") return sendDiscord(m.discord);
    if (n.channel === "email_owner") return sendEmail(m.email);
    throw new SkipError("No client email for mockup requests");
  }
  if (!n.orderId) throw new SkipError("Notification has no order");
  const ctx = await loadOrderContext(n.orderId);
  if (!ctx) throw new SkipError("Order no longer exists");
  if (n.channel === "discord") return sendDiscord(ownerOrderDiscord(ctx, n.kind));
  if (n.channel === "email_owner") return sendEmail(ownerOrderEmail(ctx, n.kind));
  // Client emails: only once a sending domain is verified, and only if the client gave an email.
  if (!env().CLIENT_EMAILS_ENABLED)
    throw new SkipError("Client emails are off (CLIENT_EMAILS_ENABLED=false)");
  const msg = clientEmail(ctx, n.kind);
  if (!msg) throw new SkipError("Client has no email address");
  return sendEmail(msg);
}

/**
 * Claims up to `limit` due notifications (or the given ids), so two workers never send the same one,
 * then sends them. Returns how many were sent / failed / skipped.
 */
export async function dispatchDue(opts: { ids?: string[]; limit?: number } = {}) {
  const database = db();
  const due = or(
    and(inArray(notifications.status, ["pending", "failed"]), lte(notifications.nextAttemptAt, sql`now()`)),
    and(eq(notifications.status, "sending"), lte(notifications.lockedUntil, sql`now()`)),
  );
  const where = opts.ids?.length ? and(inArray(notifications.id, opts.ids), due) : due;
  const claimed = await database
    .update(notifications)
    .set({
      status: "sending",
      lockedUntil: sql`now() + interval '2 minutes'`,
      attempts: sql`${notifications.attempts} + 1`,
    })
    .where(
      inArray(
        notifications.id,
        database
          .select({ id: notifications.id })
          .from(notifications)
          .where(where)
          .orderBy(notifications.createdAt)
          .limit(opts.limit ?? 50)
          .for("update", { skipLocked: true }),
      ),
    )
    .returning();

  const result = { sent: 0, failed: 0, skipped: 0 };
  for (const n of claimed) {
    try {
      await deliver(n);
      await database
        .update(notifications)
        .set({ status: "sent", sentAt: new Date(), lastError: null, lockedUntil: null })
        .where(eq(notifications.id, n.id));
      result.sent++;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (err instanceof SkipError || (err instanceof NotConfiguredError && !env().VERCEL_ENV)) {
        // Not an error worth retrying: nothing to send, or a service you haven't set up locally.
        await database
          .update(notifications)
          .set({ status: "skipped", lastError: message, lockedUntil: null })
          .where(eq(notifications.id, n.id));
        result.skipped++;
        continue;
      }
      const dead = n.attempts >= MAX_ATTEMPTS;
      const minutes = BACKOFF_MINUTES[Math.min(n.attempts, MAX_ATTEMPTS) - 1] ?? 60;
      await database
        .update(notifications)
        .set({
          status: dead ? "dead" : "failed",
          lastError: message.slice(0, 500),
          lockedUntil: null,
          nextAttemptAt: sql`now() + make_interval(mins => ${minutes})`,
        })
        .where(eq(notifications.id, n.id));
      log.warn("notification failed", {
        id: n.id,
        kind: n.kind,
        channel: n.channel,
        attempt: n.attempts,
        dead,
      });
      result.failed++;
    }
  }
  return result;
}

/** Right after an order is saved: send its notifications now, with one quick retry. */
export async function dispatchForOrder(orderId: string | null, mockupId: string | null = null) {
  const database = db();
  const rows = await database
    .select({ id: notifications.id })
    .from(notifications)
    .where(orderId ? eq(notifications.orderId, orderId) : eq(notifications.mockupId, mockupId ?? ""));
  const ids = rows.map((r) => r.id);
  if (ids.length === 0) return;
  const first = await dispatchDue({ ids });
  if (first.failed > 0) {
    await new Promise((r) => setTimeout(r, 3000));
    // The first failure scheduled a retry a minute out; pull it forward for one more immediate try.
    await database
      .update(notifications)
      .set({ nextAttemptAt: sql`now()` })
      .where(and(inArray(notifications.id, ids), eq(notifications.status, "failed")));
    await dispatchDue({ ids });
  }
}

/** Puts dead or failed notifications back in the queue (the admin's "Retry" button). */
export async function requeue(ids?: string[]) {
  await db()
    .update(notifications)
    .set({ status: "pending", nextAttemptAt: sql`now()`, attempts: 0 })
    .where(
      and(
        inArray(notifications.status, ["failed", "dead"]),
        ids?.length ? inArray(notifications.id, ids) : undefined,
      ),
    );
}
