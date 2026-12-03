import { afterEach, describe, expect, test } from "vitest";
import { env, resetEnvCache } from "./env";

const base = {
  APP_URL: "https://example.com",
  DATABASE_URL: "postgres://x",
  STATUS_LINK_SECRET: "s".repeat(32),
  BETTER_AUTH_SECRET: "b".repeat(32),
  CRON_SECRET: "cron-secret",
  IP_HASH_SALT: "salt-salt",
};
const saved = { ...process.env };

afterEach(() => {
  process.env = { ...saved };
  resetEnvCache();
});

function setEnv(vars: Record<string, string>) {
  process.env = { ...vars } as NodeJS.ProcessEnv;
  resetEnvCache();
}

describe("environment checks", () => {
  test("a test-only login can never be switched on in a Vercel deployment", () => {
    setEnv({ ...base, VERCEL_ENV: "preview", ALLOW_TEST_LOGIN: "1" });
    expect(() => env()).toThrow(/ALLOW_TEST_LOGIN must never be set on Vercel/);
  });

  test("production refuses to start without alerts and admin sign-in configured", () => {
    setEnv({ ...base, VERCEL_ENV: "production" });
    expect(() => env()).toThrow(/DISCORD_WEBHOOK_URL is required in production/);
  });

  test("a preview deployment without APP_URL uses its own branch address", () => {
    const { APP_URL: _unused, ...rest } = base;
    setEnv({ ...rest, VERCEL_ENV: "preview", VERCEL_BRANCH_URL: "site-git-fix-team.vercel.app" });
    expect(env().APP_URL).toBe("https://site-git-fix-team.vercel.app");
  });

  test("production never guesses its address", () => {
    const { APP_URL: _unused, ...rest } = base;
    setEnv({ ...rest, VERCEL_ENV: "production", VERCEL_URL: "site-abc.vercel.app" });
    expect(() => env()).toThrow(/APP_URL/);
  });

  test("short secrets are rejected, and the error never prints secret values", () => {
    setEnv({ ...base, STATUS_LINK_SECRET: "too-short-secret" });
    try {
      env();
      throw new Error("should have failed");
    } catch (e) {
      expect((e as Error).message).toMatch(/STATUS_LINK_SECRET/);
      expect((e as Error).message).not.toContain("too-short-secret");
    }
  });
});
