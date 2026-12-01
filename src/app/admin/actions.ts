"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { mockupInputSchema } from "@/core/order-input";
import type { Selection } from "@/core/pricing";
import { quickSearch } from "@/server/admin-queries";
import { type AdminActor, requireAdmin } from "@/server/auth";
import { eraseClient } from "@/server/data";
import { db } from "@/server/db";
import { adminAudit, mockupRequests, reviews } from "@/server/db/schema";
import { log } from "@/server/log";
import { createMockupRequest } from "@/server/mockups";
import { dispatchDue, dispatchForOrder, requeue } from "@/server/notifications";
import { sendTestAlerts } from "@/server/notifications/test-alert";
import {
  approveOrder,
  cancelOrder,
  declineOrder,
  markDelivered,
  markDepositPaid,
  markPaidInFull,
  recordCarePayment,
  saveAdminNotes,
  shareDesign,
  startWork,
} from "@/server/order-actions";
import { createOrder } from "@/server/orders";

export type ActionResult =
  | { ok: true; message?: string; link?: string | null }
  | { ok: false; error: string };

async function run(
  fn: (actor: AdminActor) => Promise<ActionResult | undefined>,
  orderId?: string,
): Promise<ActionResult> {
  const actor = await requireAdmin();
  try {
    const result = (await fn(actor)) ?? { ok: true };
    if (orderId) {
      revalidatePath(`/admin/orders/${orderId}`);
      after(() =>
        dispatchForOrder(orderId).catch((err) => log.error("dispatch after admin action failed", err)),
      );
    }
    revalidatePath("/admin", "layout");
    return result;
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "That didn't work. Try again." };
  }
}

async function audit(
  actor: AdminActor,
  action: string,
  targetType: string | null,
  targetId: string | null,
  detail = {},
) {
  await db().insert(adminAudit).values({ actor: actor.id, action, targetType, targetId, detail });
}

/* ---------- Order lifecycle ---------- */

export async function approveAction(orderId: string) {
  return run(async (actor) => {
    const r = await approveOrder(orderId, actor);
    return { ok: true, message: r.problem ?? "Approved. Deposit link created.", link: r.depositLink };
  }, orderId);
}
export async function declineAction(orderId: string) {
  return run(async (actor) => void (await declineOrder(orderId, actor)), orderId);
}
export async function cancelAction(orderId: string) {
  return run(async (actor) => void (await cancelOrder(orderId, actor)), orderId);
}
export async function depositPaidAction(orderId: string, reference: string) {
  return run(async (actor) => void (await markDepositPaid(orderId, actor, reference)), orderId);
}
export async function startWorkAction(orderId: string) {
  return run(async (actor) => void (await startWork(orderId, actor)), orderId);
}
export async function deliveredAction(orderId: string) {
  return run(async (actor) => {
    const r = await markDelivered(orderId, actor);
    return { ok: true, message: r.problem ?? "Delivered. Final payment link created.", link: r.finalLink };
  }, orderId);
}
export async function paidInFullAction(orderId: string, reference: string) {
  return run(async (actor) => void (await markPaidInFull(orderId, actor, reference)), orderId);
}
export async function carePaymentAction(orderId: string, period: string, reference: string) {
  return run(async (actor) => void (await recordCarePayment(orderId, actor, period, reference)), orderId);
}
export async function notesAction(orderId: string, notes: string) {
  return run(async (actor) => {
    await saveAdminNotes(orderId, actor, notes);
    return { ok: true, message: "Notes saved." };
  });
}
export async function shareDesignAction(orderId: string, url: string) {
  return run(async (actor) => {
    await shareDesign(orderId, actor, url);
    return { ok: true, message: "Design shared on the status page." };
  }, orderId);
}

/* ---------- Leads and reviews ---------- */

const leadStatus = z.enum(["new", "contacted", "converted", "closed"]);
export async function leadStatusAction(leadId: string, status: string) {
  return run(async (actor) => {
    const s = leadStatus.parse(status);
    await db().update(mockupRequests).set({ status: s }).where(eq(mockupRequests.id, leadId));
    await audit(actor, "lead_status", "mockup", leadId, { status: s });
  });
}

export async function reviewAction(reviewId: string, approve: boolean) {
  return run(async (actor) => {
    const [r] = await db().select().from(reviews).where(eq(reviews.id, reviewId));
    if (!r) throw new Error("Review not found.");
    if (approve && !r.permissionToPublish)
      throw new Error("The client didn't give permission to publish this review.");
    await db()
      .update(reviews)
      .set({ approvedAt: approve ? new Date() : null })
      .where(eq(reviews.id, reviewId));
    await audit(actor, approve ? "review_published" : "review_hidden", "review", reviewId);
    // Rebuild the home page so the change shows.
    revalidatePath("/[locale]", "page");
    return { ok: true, message: approve ? "Review is now on the site." : "Review hidden." };
  });
}

/* ---------- Notifications ---------- */

export async function retryNotificationsAction(ids?: string[]) {
  return run(async (actor) => {
    await requeue(ids);
    const r = await dispatchDue({ ids, limit: 100 });
    await audit(actor, "notifications_retry", null, null, r);
    return { ok: true, message: `Sent ${r.sent}, failed ${r.failed}, skipped ${r.skipped}.` };
  });
}

export async function testAlertAction() {
  return run(async (actor) => {
    const r = await sendTestAlerts();
    await audit(actor, "test_alert", null, null, r);
    return { ok: true, message: `Discord: ${r.discord}. Email: ${r.email}.` };
  });
}

/* ---------- Data ---------- */

export async function eraseClientAction(clientId: string, confirmation: string) {
  return run(async (actor) => {
    if (confirmation !== "ERASE") throw new Error("Type ERASE to confirm.");
    const r = await eraseClient(clientId);
    await audit(actor, "client_erased", "client", clientId, r);
    return { ok: true, message: `Erased. ${r.files} file(s) deleted.` };
  });
}

const importedOrder = z.object({
  selection: z.object({
    type: z.string(),
    addons: z.array(z.string()),
    extraPages: z.number().int(),
    carePlan: z.boolean(),
  }),
  client: z.object({
    name: z.string().optional(),
    business: z.string(),
    channel: z.enum(["discord", "whatsapp", "email"]),
    contact: z.string(),
    email: z.string().optional(),
  }),
  notes: z.string().optional(),
  locale: z.enum(["en", "ar"]).default("en"),
  displayCurrency: z.string().length(3).default("USD"),
  fx: z.object({ rate: z.string(), date: z.string(), source: z.string() }).nullable().optional(),
});
const importSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("order"), ref: z.string(), payload: importedOrder }),
  z.object({ kind: z.literal("mockup"), ref: z.string(), payload: mockupInputSchema.omit({ bot: true }) }),
]);

/** Re-imports an order that arrived by Discord/email while the database was down. */
export async function importFallbackAction(json: string) {
  return run(async (actor) => {
    const data = importSchema.parse(JSON.parse(json));
    if (data.kind === "order") {
      const p = data.payload;
      const created = await createOrder({
        selection: p.selection as Selection,
        client: p.client,
        notes: p.notes,
        locale: p.locale,
        displayCurrency: p.displayCurrency,
        fx: p.fx ?? null,
        source: "fallback_import",
      });
      await audit(actor, "fallback_imported", "order", created.id, { fallbackRef: data.ref });
      return { ok: true, message: `Imported as ${created.ref}.`, link: `/admin/orders/${created.id}` };
    }
    const lead = await createMockupRequest(data.payload);
    await audit(actor, "fallback_imported", "mockup", lead.id, { fallbackRef: data.ref });
    return { ok: true, message: `Imported as ${lead.ref}.`, link: "/admin/leads" };
  });
}

export async function searchAction(q: string) {
  await requireAdmin();
  return quickSearch(q);
}
