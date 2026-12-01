import "server-only";
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { account, user } from "./db/schema";
import { env } from "./env";

export const TEST_ADMIN_EMAIL = "admin@test.local";

/**
 * Creates the password-login test admin used by automated tests and local development.
 * Refuses to run unless ALLOW_TEST_LOGIN is on (which can never be the case on Vercel).
 */
export async function ensureTestAdmin(password: string) {
  if (!env().ALLOW_TEST_LOGIN) throw new Error("ALLOW_TEST_LOGIN is off");
  const [existing] = await db().select().from(user).where(eq(user.email, TEST_ADMIN_EMAIL));
  if (existing) return existing.id;
  const id = randomUUID();
  await db().transaction(async (tx) => {
    await tx.insert(user).values({ id, name: "Test Owner", email: TEST_ADMIN_EMAIL, emailVerified: true });
    await tx.insert(account).values({
      id: randomUUID(),
      accountId: id,
      providerId: "credential",
      userId: id,
      password: await hashPassword(password),
    });
  });
  return id;
}
