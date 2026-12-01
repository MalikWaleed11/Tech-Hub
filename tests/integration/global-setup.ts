import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  (process.env.CI ? process.env.DATABASE_URL : "postgres://postgres:postgres@localhost:5433/corner_test");

/** Rebuilds the test database from the migrations once per run. */
export default async function setup() {
  if (!TEST_DATABASE_URL) throw new Error("Set TEST_DATABASE_URL or DATABASE_URL for integration tests.");
  const pool = new Pool({ connectionString: TEST_DATABASE_URL, max: 1 });
  await pool.query(
    "drop schema if exists public cascade; drop schema if exists drizzle cascade; create schema public;",
  );
  await migrate(drizzle(pool), { migrationsFolder: "drizzle" });
  await pool.end();
}
