/**
 * What the order form sends, validated the same way in the browser and on the server.
 * The browser never sends prices or totals: the server computes them. Unknown fields are rejected,
 * so a tampered request with a "total" in it fails instead of being quietly trusted.
 * Server-side only (it uses Zod); the browser uses ./contact for its checks.
 */
import { z } from "zod";
import { CURRENCY_CODES } from "@/config/currencies";

export { CHANNELS, type Channel, type ContactError, normalizeContact, normalizeEmail } from "./contact";

import { CHANNELS } from "./contact";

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
