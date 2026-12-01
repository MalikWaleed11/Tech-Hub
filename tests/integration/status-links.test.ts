import { Pool } from "pg";
import { afterAll, describe, expect, test } from "vitest";
import { statusTokenFor } from "@/server/crypto";
import { env } from "@/server/env";
import { createOrder, findOrderIdByStatusToken } from "@/server/orders";
import { deriveStatusToken, reissueStatusLinks } from "@/server/status-token";
import { sampleOrder } from "../support/factories";

const pool = new Pool({ connectionString: env().DATABASE_URL, max: 1 });
afterAll(async () => {
  // Put every link back under the test secret so other tests are unaffected.
  await reissueStatusLinks(pool, env().STATUS_LINK_SECRET);
  await pool.end();
});

describe("status links after STATUS_LINK_SECRET changes", () => {
  test("nothing changes while the secret is the same", async () => {
    const order = await createOrder(sampleOrder());
    await reissueStatusLinks(pool, env().STATUS_LINK_SECRET);
    expect(await findOrderIdByStatusToken(statusTokenFor(order.id))).toBe(order.id);
  });

  test("a new secret re-issues links: the old link stops working and the new one works", async () => {
    const order = await createOrder(sampleOrder());
    const oldToken = statusTokenFor(order.id);
    const newSecret = "rotated-status-link-secret-1111111111111";

    expect(await reissueStatusLinks(pool, newSecret)).toBeGreaterThan(0);
    expect(await findOrderIdByStatusToken(oldToken)).toBeNull();
    expect(await findOrderIdByStatusToken(deriveStatusToken(newSecret, order.id))).toBe(order.id);

    // Running it again finds nothing left to do.
    expect(await reissueStatusLinks(pool, newSecret)).toBe(0);
  });
});
