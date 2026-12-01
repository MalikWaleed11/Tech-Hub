import "server-only";
import { createHash, createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { PRICING } from "@/config/pricing";
import { env } from "./env";

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

/**
 * The secret part of a client's status link. Derived from the order id with HMAC, so it never needs storing:
 * the database keeps only its SHA-256 hash for lookups, and the admin can always regenerate the link.
 * 32 base64url characters = 192 bits, impossible to guess.
 */
export function statusTokenFor(orderId: string): string {
  return createHmac("sha256", env().STATUS_LINK_SECRET)
    .update(`status:${orderId}`)
    .digest("base64url")
    .slice(0, 32);
}

export function statusLinkFor(orderId: string, locale: "en" | "ar" = "en"): string {
  const prefix = locale === "ar" ? "/ar" : "";
  return `${env().APP_URL}${prefix}/s/${statusTokenFor(orderId)}`;
}

export function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** A random 5-digit reference with the given prefix, e.g. CS-48213. */
export function randomRef(prefix: "CS" | "MR"): string {
  return `${prefix}-${randomInt(10000, 100000)}`;
}

/** Salted hash of an IP address for rate limiting. The raw IP is never stored. */
export function hashIp(ip: string, scope: string): string {
  return sha256(`${env().IP_HASH_SALT}:${scope}:${ip}`).slice(0, 40);
}

/** Changes whenever src/config/pricing.ts changes, so every order records which price list it used. */
export const PRICING_VERSION = sha256(JSON.stringify(PRICING)).slice(0, 12);
