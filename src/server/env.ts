import "server-only";
import { z } from "zod";

/**
 * Every environment variable the server reads, checked once at startup.
 * Missing or malformed values stop the app with a clear message instead of failing later, mid-order.
 * Values are never logged.
 */
const bool = z
  .enum(["true", "false", "1", "0", ""])
  .optional()
  .transform((v) => v === "true" || v === "1");
const optional = z
  .string()
  .optional()
  .transform((v) => (v ? v : undefined));

const schema = z
  .object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    VERCEL_ENV: z.enum(["production", "preview", "development"]).optional(),
    APP_URL: z.url().transform((v) => v.replace(/\/$/, "")),
    DATABASE_URL: z.string().min(1),
    DATABASE_URL_UNPOOLED: optional,
    STATUS_LINK_SECRET: z.string().min(32, "STATUS_LINK_SECRET must be at least 32 characters"),
    BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
    CRON_SECRET: z.string().min(8),
    IP_HASH_SALT: z.string().min(8),
    GITHUB_CLIENT_ID: optional,
    GITHUB_CLIENT_SECRET: optional,
    ADMIN_GITHUB_ID: optional,
    DISCORD_WEBHOOK_URL: optional.pipe(z.url().optional()),
    RESEND_API_KEY: optional,
    EMAIL_FROM: z.string().default("Tech-Hub Launch <onboarding@resend.dev>"),
    CLIENT_EMAILS_ENABLED: bool,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: optional,
    TURNSTILE_SECRET_KEY: optional,
    BLOB_READ_WRITE_TOKEN: optional,
    SENTRY_DSN: optional,
    ALLOW_TEST_LOGIN: bool,
  })
  .superRefine((env, ctx) => {
    if (env.ALLOW_TEST_LOGIN && env.VERCEL_ENV) {
      ctx.addIssue({
        code: "custom",
        path: ["ALLOW_TEST_LOGIN"],
        message: "ALLOW_TEST_LOGIN must never be set on Vercel. Remove it from the project settings.",
      });
    }
    if (env.VERCEL_ENV === "production") {
      for (const key of [
        "GITHUB_CLIENT_ID",
        "GITHUB_CLIENT_SECRET",
        "ADMIN_GITHUB_ID",
        "DISCORD_WEBHOOK_URL",
        "RESEND_API_KEY",
      ] as const) {
        if (!env[key])
          ctx.addIssue({ code: "custom", path: [key], message: `${key} is required in production.` });
      }
    }
  });

export type Env = z.infer<typeof schema>;

/**
 * Every Vercel preview deployment has its own address. Unless APP_URL is set for Preview, a preview uses
 * its branch address, so its status links and admin sign-in stay on the preview instead of the live site.
 */
function withPreviewAddress(src: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  if (src.VERCEL_ENV !== "preview" || src.APP_URL) return src;
  const host = src.VERCEL_BRANCH_URL || src.VERCEL_URL;
  return host ? { ...src, APP_URL: `https://${host}` } : src;
}

let cached: Env | undefined;

export function env(): Env {
  if (cached) return cached;
  const parsed = schema.safeParse(withPreviewAddress(process.env));
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(
      `Environment variables are missing or invalid:\n${problems}\nSee .env.example for what each one is.`,
    );
  }
  cached = parsed.data;
  return cached;
}

/** Tests change environment variables between cases; this forgets the cached copy. */
export function resetEnvCache() {
  cached = undefined;
}
