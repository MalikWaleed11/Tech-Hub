import { afterAll, beforeEach } from "vitest";
import { TEST_DATABASE_URL } from "./global-setup";

Object.assign(process.env, {
  DATABASE_URL: TEST_DATABASE_URL,
  APP_URL: "http://localhost:3000",
  STATUS_LINK_SECRET: "test-status-link-secret-0000000000000000",
  BETTER_AUTH_SECRET: "test-better-auth-secret-0000000000000000",
  CRON_SECRET: "test-cron-secret",
  IP_HASH_SALT: "test-ip-salt",
  CLIENT_EMAILS_ENABLED: "false",
  DISCORD_WEBHOOK_URL: "",
  RESEND_API_KEY: "",
  VERCEL_ENV: "",
});
delete process.env.VERCEL_ENV;

const { db, closeDb } = await import("@/server/db");
const { sql } = await import("drizzle-orm");

beforeEach(async () => {
  const tables = [
    "notifications",
    "idempotency_keys",
    "payments",
    "order_events",
    "order_items",
    "uploads",
    "reviews",
    "orders",
    "clients",
    "mockup_requests",
    "rate_limits",
    "fx_rates",
    "admin_audit",
    "session",
    "account",
    "verification",
    '"user"',
  ];
  await db().execute(sql.raw(`truncate ${tables.join(", ")} restart identity cascade`));
});

afterAll(async () => {
  await closeDb();
});
