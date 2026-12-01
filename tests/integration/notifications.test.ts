import { eq, sql } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { db } from "@/server/db";
import { notifications } from "@/server/db/schema";
import { resetEnvCache } from "@/server/env";
import { dispatchDue, MAX_ATTEMPTS, requeue } from "@/server/notifications";
import { deliverWithoutDatabase } from "@/server/notifications/fallback";
import { createOrder } from "@/server/orders";
import { sampleOrder } from "../support/factories";

const discordCalls: { body: Record<string, unknown> }[] = [];
let discordStatus = 204;

beforeEach(() => {
  discordCalls.length = 0;
  discordStatus = 204;
  process.env.DISCORD_WEBHOOK_URL = "https://discord.test/api/webhooks/1/abc";
  process.env.RESEND_API_KEY = "";
  process.env.CLIENT_EMAILS_ENABLED = "false";
  resetEnvCache();
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    if (String(url).startsWith("https://discord.test")) {
      discordCalls.push({ body: JSON.parse(String(init.body)) });
      return new Response(null, { status: discordStatus });
    }
    throw new Error(`Unexpected fetch ${url}`);
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.VERCEL_ENV;
  resetEnvCache();
});

const discordRow = async (orderId: string) =>
  (await db().select().from(notifications).where(eq(notifications.orderId, orderId))).find(
    (n) => n.channel === "discord",
  )!;

describe("notification queue", () => {
  test("sends the Discord alert, and client text can never ping @everyone", async () => {
    const { id } = await createOrder(sampleOrder({ notes: "@everyone free stuff" }));
    await dispatchDue();
    expect((await discordRow(id)).status).toBe("sent");
    expect(discordCalls).toHaveLength(1);
    expect(discordCalls[0]?.body.allowed_mentions).toEqual({ parse: [] });
  });

  test("a failed send is retried later with growing gaps, then marked dead and visible", async () => {
    const { id } = await createOrder(sampleOrder());
    discordStatus = 500;
    await dispatchDue();
    let row = await discordRow(id);
    expect(row.status).toBe("failed");
    expect(row.attempts).toBe(1);
    expect(row.lastError).toMatch(/500/);
    const wait = (row.nextAttemptAt.getTime() - Date.now()) / 60_000;
    expect(wait).toBeGreaterThan(0.5);
    expect(wait).toBeLessThan(1.5);

    // Not due yet: a run now does nothing.
    await dispatchDue();
    expect((await discordRow(id)).attempts).toBe(1);

    // Make it due repeatedly until it gives up.
    for (let i = 1; i < MAX_ATTEMPTS; i++) {
      await db().update(notifications).set({ nextAttemptAt: sql`now()` }).where(eq(notifications.id, row.id));
      await dispatchDue();
    }
    row = await discordRow(id);
    expect(row.status).toBe("dead");
    expect(row.attempts).toBe(MAX_ATTEMPTS);

    // The admin's Retry button puts it back, and it goes out once Discord works again.
    discordStatus = 204;
    await requeue([row.id]);
    await dispatchDue();
    expect((await discordRow(id)).status).toBe("sent");
  });

  test("two workers running at once never send the same alert twice", async () => {
    await createOrder(sampleOrder());
    await createOrder(sampleOrder());
    await Promise.all([dispatchDue(), dispatchDue(), dispatchDue()]);
    expect(discordCalls).toHaveLength(2);
  });

  test("client emails are skipped (not failed) until a sending domain is enabled", async () => {
    const { id } = await createOrder(sampleOrder());
    await dispatchDue();
    const row = (await db().select().from(notifications).where(eq(notifications.orderId, id))).find(
      (n) => n.channel === "email_client",
    );
    expect(row?.status).toBe("skipped");
    expect(row?.lastError).toMatch(/CLIENT_EMAILS_ENABLED/);
  });

  test("on a deployed site, a missing email key is a failure you'll see, not a silent skip", async () => {
    process.env.VERCEL_ENV = "preview";
    resetEnvCache();
    const { id } = await createOrder(sampleOrder());
    await dispatchDue();
    const row = (await db().select().from(notifications).where(eq(notifications.orderId, id))).find(
      (n) => n.channel === "email_owner",
    );
    expect(row?.status).toBe("failed");
    expect(row?.lastError).toMatch(/RESEND_API_KEY/);
  });
});

describe("database-down fallback", () => {
  test("delivers the order straight to Discord with import data", async () => {
    const ref = await deliverWithoutDatabase("order", { client: { business: "X" } }, "Order summary text");
    expect(ref).toMatch(/^FB-\d{5}$/);
    expect(JSON.stringify(discordCalls[0]?.body)).toContain("NOT SAVED");
  });

  test("reports failure when no channel works, so the client is told to send it by hand", async () => {
    discordStatus = 500;
    expect(await deliverWithoutDatabase("order", {}, "x")).toBeNull();
  });
});
