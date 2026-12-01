/** Prepares the database for end-to-end tests: test admin account, and a clean rate-limit table. */
import { sql } from "drizzle-orm";
import { closeDb, db } from "@/server/db";
import { ensureTestAdmin } from "@/server/test-admin";

await ensureTestAdmin(process.env.TEST_ADMIN_PASSWORD ?? "local-dev-password");
await db().execute(sql`delete from rate_limits`);
await closeDb();
console.info("e2e setup done");
