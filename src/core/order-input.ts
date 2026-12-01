/**
 * What the order form sends, validated the same way in the browser and on the server.
 * The browser never sends prices or totals: the server computes them. Unknown fields are rejected,
 * so a tampered request with a "total" in it fails instead of being quietly trusted.
 */
import { z } from "zod";
import { CURRENCY_CODES } from "@/config/currencies";

export const CHANNELS = ["discord", "whatsapp", "email"] as const;
export type Channel = (typeof CHANNELS)[number];

export type ContactError = "required" | "discord" | "whatsapp" | "email";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(raw: string): string | null {
  const v = raw.trim();
  if (!EMAIL_RE.test(v) || v.length > 160) return null;
  const at = v.lastIndexOf("@");
  return `${v.slice(0, at)}@${v.slice(at + 1).toLowerCase()}`;
}

/** Forgiving: accepts "@Name", "+966 50 123 4567", "00966501234567", "(050) 123-4567". */
export function normalizeContact(channel: Channel, raw: string): { value: string } | { error: ContactError } {
  const v = raw.trim();
  if (!v) return { error: "required" };
  if (channel === "discord") {
    const name = v.replace(/^@/, "").toLowerCase();
    const modern = /^(?!.*\.\.)[a-z0-9_.]{2,32}$/.test(name);
    const legacy = /^.{2,32}#\d{4}$/.test(v);
    if (modern) return { value: name };
    if (legacy) return { value: v };
    return { error: "discord" };
  }
  if (channel === "whatsapp") {
    let digits = v.replace(/[\s\-().]/g, "");
    if (digits.startsWith("00")) digits = `+${digits.slice(2)}`;
    if (!/^\+?\d{8,15}$/.test(digits)) return { error: "whatsapp" };
    return { value: digits };
  }
  const email = normalizeEmail(v);
  return email ? { value: email } : { error: "email" };
}

export const orderInputSchema = z
  .object({
    selection: z
      .object({
        type: z.string().min(1).max(40),
        addons: z.array(z.string().max(40)).max(30),
        extraPages: z.number().int().min(0).max(50),
        carePlan: z.boolean(),
      })
      .strict(),
    client: z
      .object({
        name: z.string().trim().max(80).default(""),
        business: z.string().trim().min(1).max(120),
        channel: z.enum(CHANNELS),
        contact: z.string().trim().min(1).max(160),
        email: z.string().trim().max(160).default(""),
      })
      .strict(),
    notes: z.string().trim().max(2000).default(""),
    currency: z.enum(CURRENCY_CODES as unknown as [string, ...string[]]),
    locale: z.enum(["en", "ar"]),
    /** Spam checks. `website` is a hidden field people never fill in. */
    bot: z
      .object({
        website: z.string().max(200).default(""),
        elapsedMs: z.number().int().min(0).max(86_400_000),
        turnstileToken: z.string().max(4096).optional(),
      })
      .strict(),
  })
  .strict();

export type OrderInput = z.infer<typeof orderInputSchema>;

export const mockupInputSchema = z
  .object({
    name: z.string().trim().max(80).default(""),
    business: z.string().trim().min(1).max(120),
    businessType: z.enum(["restaurant", "clinic", "salon", "gym", "shop", "other"]),
    need: z.enum(["new", "redesign", "unsure"]),
    plan: z.string().max(40).default(""),
    currentWebsite: z.string().trim().max(300).default(""),
    message: z.string().trim().max(2000).default(""),
    channel: z.enum(CHANNELS),
    contact: z.string().trim().min(1).max(160),
    locale: z.enum(["en", "ar"]),
    bot: z
      .object({
        website: z.string().max(200).default(""),
        elapsedMs: z.number().int().min(0).max(86_400_000),
        turnstileToken: z.string().max(4096).optional(),
      })
      .strict(),
  })
  .strict();

export type MockupInput = z.infer<typeof mockupInputSchema>;
