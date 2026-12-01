import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "../env";
import * as schema from "./schema";

export type Db = NodePgDatabase<typeof schema>;
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

let pool: Pool | undefined;
let instance: Db | undefined;

/** The database, created on first use (never at build time). */
export function db(): Db {
  if (instance) return instance;
  pool = new Pool({
    connectionString: env().DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 6_000,
  });
  // On Vercel, lets idle connections close cleanly before a function is suspended.
  attachDatabasePool(pool);
  instance = drizzle(pool, { schema, casing: "snake_case" });
  return instance;
}

export { schema };

/** Closes the connection pool (used by scripts and tests). */
export async function closeDb(): Promise<void> {
  await pool?.end();
  pool = undefined;
  instance = undefined;
}
