/**
 * Applies database migrations in drizzle/ in order. Safe to run many times.
 * Runs automatically on every Vercel deploy (see package.json "vercel-build").
 */
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { reissueStatusLinks } from "../src/server/status-token";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Copy .env.example to .env.local, or set it in Vercel.");
  process.exit(1);
}
const pool = new Pool({ connectionString: url, max: 1 });
try {
  await migrate(drizzle(pool), { migrationsFolder: "drizzle" });
  console.info("Database is up to date.");

  // If STATUS_LINK_SECRET was changed, re-issue client status links under the new secret.
  // Production deploys and local runs only: a Preview deploy must never change live clients' links.
  const secret = process.env.STATUS_LINK_SECRET;
  const onPreview = Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== "production";
  if (secret && !onPreview) {
    const changed = await reissueStatusLinks(pool, secret);
    if (changed > 0) console.info(`Re-issued ${changed} client status link(s) after a secret change.`);
  }
} catch (err) {
  console.error("Migration failed:", err instanceof Error ? err.message : err);
  process.exitCode = 1;
} finally {
  await pool.end();
}
