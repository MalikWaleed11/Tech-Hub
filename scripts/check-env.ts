/**
 * Checks every environment variable before a deploy builds (see package.json "vercel-build"),
 * so a missing secret stops the deploy with a clear message instead of going live half-working.
 * Prints only variable names, never values.
 */
import { env } from "@/server/env";

try {
  env();
  console.info("Environment variables look right.");
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}
