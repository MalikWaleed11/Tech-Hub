import "server-only";
import { randomInt, timingSafeEqual } from "node:crypto";
import { PRICING } from "@/config/pricing";
import { env } from "./env";
import { deriveStatusToken, sha256 } from "./status-token";

export { sha256 };

/** The secret part of a client's status link (see status-token.ts). */
export function statusTokenFor(orderId: string): string {
  return deriveStatusToken(env().STATUS_LINK_SECRET, orderId);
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

/** A random 5-digit reference with the given prefix: TH- orders, MR- mockup requests, FB- unsaved fallbacks. */
export function randomRef(prefix: "TH" | "MR" | "FB"): string {
  return `${prefix}-${randomInt(10000, 100000)}`;
}

/** Salted hash of an IP address for rate limiting. The raw IP is never stored. */
export function hashIp(ip: string, scope: string): string {
  return sha256(`${env().IP_HASH_SALT}:${scope}:${ip}`).slice(0, 40);
}

/** Changes whenever src/config/pricing.ts changes, so every order records which price list it used. */
export const PRICING_VERSION = sha256(JSON.stringify(PRICING)).slice(0, 12);
