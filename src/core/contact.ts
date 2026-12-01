/**
 * Contact details: forgiving clean-up and checks, shared by the browser and the server.
 * Kept free of any validation library so it adds almost nothing to the page's JavaScript.
 */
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
