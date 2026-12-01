import "server-only";
import { env } from "./env";

export type BotVerdict = { ok: true } | { ok: false; reason: "honeypot" | "too_fast" | "turnstile" };

/**
 * Three layers of spam protection, none of which bother real people:
 *   1. a hidden "website" field only bots fill in,
 *   2. a minimum time on the form (people take longer than 2 seconds),
 *   3. Cloudflare Turnstile, when configured.
 */
export async function checkBot(
  bot: { website: string; elapsedMs: number; turnstileToken?: string },
  ip: string,
  minMs = 2000,
): Promise<BotVerdict> {
  if (bot.website.trim() !== "") return { ok: false, reason: "honeypot" };
  if (bot.elapsedMs < minMs) return { ok: false, reason: "too_fast" };
  const secret = env().TURNSTILE_SECRET_KEY;
  if (!secret) return { ok: true };
  if (!bot.turnstileToken) return { ok: false, reason: "turnstile" };
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: bot.turnstileToken, remoteip: ip }),
      signal: AbortSignal.timeout(5000),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success ? { ok: true } : { ok: false, reason: "turnstile" };
  } catch {
    // Cloudflare unreachable: don't lose a real order over it. Rate limits still apply.
    return { ok: true };
  }
}
