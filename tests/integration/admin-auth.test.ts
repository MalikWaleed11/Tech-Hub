import { afterEach, describe, expect, test } from "vitest";
import { db } from "@/server/db";
import { account, user } from "@/server/db/schema";
import { resetEnvCache } from "@/server/env";

const { isOwner } = await import("@/server/auth");
const { ensureTestAdmin } = await import("@/server/test-admin");

async function githubUser(id: string, githubId: string) {
  await db()
    .insert(user)
    .values({ id, name: id, email: `${id}@example.com` });
  await db()
    .insert(account)
    .values({ id: `acc-${id}`, accountId: githubId, providerId: "github", userId: id });
}

afterEach(() => {
  delete process.env.ADMIN_GITHUB_ID;
  delete process.env.ALLOW_TEST_LOGIN;
  resetEnvCache();
});

describe("admin allow-list", () => {
  test("only the GitHub account with ADMIN_GITHUB_ID is the owner", async () => {
    process.env.ADMIN_GITHUB_ID = "1234567";
    resetEnvCache();
    await githubUser("owner", "1234567");
    await githubUser("stranger", "7654321");
    expect(await isOwner("owner")).toBe(true);
    expect(await isOwner("stranger")).toBe(false);
  });

  test("with no ADMIN_GITHUB_ID set, nobody gets in", async () => {
    await githubUser("owner", "1234567");
    expect(await isOwner("owner")).toBe(false);
  });

  test("the password test account works only while ALLOW_TEST_LOGIN is on", async () => {
    process.env.ALLOW_TEST_LOGIN = "1";
    resetEnvCache();
    const id = await ensureTestAdmin("test-password");
    expect(await isOwner(id)).toBe(true);
    delete process.env.ALLOW_TEST_LOGIN;
    resetEnvCache();
    expect(await isOwner(id)).toBe(false);
    await expect(ensureTestAdmin("x")).rejects.toThrow(/ALLOW_TEST_LOGIN/);
  });
});
