import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { account, session, user, verification } from "./db/schema";
import { env } from "./env";

/**
 * Admin sign-in. Only ONE person can ever get in: the GitHub account whose numeric id is ADMIN_GITHUB_ID.
 * Anyone else who completes GitHub sign-in is refused before a session is created.
 * Sessions last 12 hours. Cookies are HttpOnly, Secure and SameSite=Lax.
 *
 * For automated tests only, ALLOW_TEST_LOGIN enables a password login for TEST_ADMIN_EMAIL.
 * It can never be on in a Vercel deployment (src/server/env.ts refuses to start).
 */
import { TEST_ADMIN_EMAIL } from "./test-admin";

export { TEST_ADMIN_EMAIL };

/** Is this user the owner? Checked when signing in AND on every admin request. */
export async function isOwner(userId: string): Promise<boolean> {
  const e = env();
  const rows = await db()
    .select({ providerId: account.providerId, accountId: account.accountId, email: user.email })
    .from(account)
    .innerJoin(user, eq(user.id, account.userId))
    .where(eq(account.userId, userId));
  return rows.some(
    (r) =>
      (r.providerId === "github" && Boolean(e.ADMIN_GITHUB_ID) && r.accountId === e.ADMIN_GITHUB_ID) ||
      (e.ALLOW_TEST_LOGIN && r.providerId === "credential" && r.email === TEST_ADMIN_EMAIL),
  );
}

function build() {
  const e = env();
  return betterAuth({
    appName: "Tech-Hub Launch admin",
    baseURL: e.APP_URL,
    basePath: "/api/auth",
    secret: e.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db(), { provider: "pg", schema: { user, session, account, verification } }),
    socialProviders:
      e.GITHUB_CLIENT_ID && e.GITHUB_CLIENT_SECRET
        ? { github: { clientId: e.GITHUB_CLIENT_ID, clientSecret: e.GITHUB_CLIENT_SECRET } }
        : {},
    emailAndPassword: { enabled: e.ALLOW_TEST_LOGIN, disableSignUp: !e.ALLOW_TEST_LOGIN },
    session: { expiresIn: 60 * 60 * 12, updateAge: 60 * 60, cookieCache: { enabled: false } },
    rateLimit: { enabled: true, window: 60, max: 20 },
    advanced: {
      cookiePrefix: "cs",
      useSecureCookies: e.APP_URL.startsWith("https://"),
      defaultCookieAttributes: { httpOnly: true, sameSite: "lax" },
    },
    databaseHooks: {
      session: {
        create: {
          // The allow-list: no session unless this is the owner's account.
          before: async (s) => ((await isOwner(s.userId)) ? undefined : false),
        },
      },
    },
    plugins: [nextCookies()],
  });
}

let instance: ReturnType<typeof build> | undefined;
export function auth() {
  instance ??= build();
  return instance;
}

export interface AdminActor {
  id: string;
  kind: "admin";
  name: string;
}

/** Use at the top of every admin page and action. Sends visitors to the sign-in page. */
export async function requireAdmin(): Promise<AdminActor> {
  const s = await auth().api.getSession({ headers: await headers() });
  if (!s || !(await isOwner(s.user.id))) redirect("/admin/sign-in");
  return { id: s.user.name || s.user.email, kind: "admin", name: s.user.name || s.user.email };
}

/** For API routes: returns null instead of redirecting. */
export async function getAdmin(): Promise<AdminActor | null> {
  const s = await auth().api.getSession({ headers: await headers() });
  if (!s || !(await isOwner(s.user.id))) return null;
  return { id: s.user.name || s.user.email, kind: "admin", name: s.user.name || s.user.email };
}
