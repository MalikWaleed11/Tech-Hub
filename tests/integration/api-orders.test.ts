import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, test, vi } from "vitest";

// Run after() callbacks immediately: there is no Next.js request scope in tests.
vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  after: (fn: () => unknown) => fn(),
}));

const { POST } = await import("@/app/api/orders/route");
const { db } = await import("@/server/db");
const { orders, rateLimits } = await import("@/server/db/schema");

const valid = {
  selection: { type: "landing", addons: ["logo"], extraPages: 0, carePlan: false },
  client: {
    name: "",
    business: "API Test (test)",
    channel: "email",
    contact: "api-test@example.com",
    email: "",
  },
  notes: "",
  currency: "SAR",
  locale: "en",
  bot: { website: "", elapsedMs: 30_000 },
};

let ipCounter = 0;
function request(body: unknown, headers: Record<string, string> = {}) {
  ipCounter++;
  return new Request("http://localhost:3000/api/orders", {
    method: "POST",
    headers: { "content-type": "application/json", "x-real-ip": `10.0.0.${ipCounter}`, ...headers },
    body: JSON.stringify(body),
  });
}

describe("POST /api/orders", () => {
  beforeEach(() => {
    ipCounter += 10;
  });

  test("saves an order with the total computed on the server", async () => {
    const res = await POST(request(valid));
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.ref).toMatch(/^TH-\d{5}$/);
    expect(data.totalCents).toBe(15000 + 6000);
    expect(data.statusUrl).toMatch(/\/s\/[A-Za-z0-9_-]{32}$/);
    const [row] = await db().select().from(orders).where(eq(orders.ref, data.ref));
    expect(row?.totalCents).toBe(21000);
    expect(row?.fxRate).toBe("3.75");
  });

  test("a tampered request carrying its own total is rejected, and nothing is saved", async () => {
    const res = await POST(request({ ...valid, totalCents: 100 }));
    expect(res.status).toBe(400);
    const tamperedItem = await POST(request({ ...valid, selection: { ...valid.selection, price: 1 } }));
    expect(tamperedItem.status).toBe(400);
    expect(await db().select().from(orders)).toHaveLength(0);
  });

  test("double clicks and retries with the same key create one order", async () => {
    const headers = { "idempotency-key": "11111111-2222-3333-4444-555555555555", "x-real-ip": "10.9.9.9" };
    const [a, b] = await Promise.all([POST(request(valid, headers)), POST(request(valid, headers))]);
    const ra = await a.json();
    const rb = await b.json();
    expect(ra.ref).toBe(rb.ref);
    expect([a.status, b.status].sort()).toEqual([200, 201]);
    expect(await db().select().from(orders)).toHaveLength(1);
  });

  test("spam is refused: hidden field filled, or the form sent in under 2 seconds", async () => {
    expect(
      (await POST(request({ ...valid, bot: { website: "http://spam", elapsedMs: 30_000 } }))).status,
    ).toBe(400);
    expect((await POST(request({ ...valid, bot: { website: "", elapsedMs: 500 } }))).status).toBe(400);
    expect(await db().select().from(orders)).toHaveLength(0);
  });

  test("invalid contact details get a field error", async () => {
    const res = await POST(request({ ...valid, client: { ...valid.client, contact: "not-an-email" } }));
    expect(res.status).toBe(400);
    expect((await res.json()).fields).toHaveProperty("contact");
  });

  test("more than 5 orders in 10 minutes from one address are rate limited", async () => {
    const headers = { "x-real-ip": "10.7.7.7" };
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) statuses.push((await POST(request(valid, headers))).status);
    expect(statuses.slice(0, 5).every((s) => s === 201)).toBe(true);
    expect(statuses[5]).toBe(429);
    // No raw IP addresses are stored, only salted hashes.
    const keys = await db().select({ key: rateLimits.key }).from(rateLimits);
    expect(keys.every((k) => !k.key.includes("10.7.7.7"))).toBe(true);
  });

  test("requests from another website are refused", async () => {
    const res = await POST(request(valid, { origin: "https://evil.example" }));
    expect(res.status).toBe(403);
  });
});
