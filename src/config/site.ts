/**
 * EVERY CONTACT DETAIL AND BUSINESS SETTING LIVES HERE.
 * Change a value, commit, and the website, emails, admin message templates and legal pages all update.
 * Secrets (API keys, passwords) never go in this file: they go in environment variables.
 */
import type { Localized } from "./pricing";

export const SITE = {
  name: "Corner Sites",
  tagline: { en: "Websites for small businesses", ar: "مواقع للأعمال الصغيرة" } satisfies Localized,

  /** Where clients can reach you. Shown on the site and in emails. */
  contact: {
    discordUsername: "nyxzen11",
    /** Your Discord profile link (https://discord.com/users/YOUR_ID) or a server invite. */
    discordUrl: "https://discord.com/app",
    email: "malikmahxfv@gmail.com",
  },

  /** Where new-order alerts are emailed. */
  ownerEmail: "malikmahxfv@gmail.com",

  /**
   * Your PayPal.me username: the part after paypal.me/ in your link.
   * Until this is set, the admin shows a warning instead of a payment link.
   */
  paypalMe: "",

  /** What you promise about replies. Only promise what you can always keep. */
  reply: {
    hours: 24,
    days: { en: "Saturday to Thursday", ar: "من السبت إلى الخميس" } satisfies Localized,
  },

  /** Free homepage mockup turnaround, in days. */
  mockupDays: 2,

  /** Rounds of changes included. Used on the site and in the terms. */
  revisions: { design: 2, build: 1 },

  location: { en: "Saudi Arabia", ar: "المملكة العربية السعودية" } satisfies Localized,
  timeZone: "Asia/Riyadh",

  /** Data retention, in months. Declined and cancelled orders are deleted after this. */
  retention: { closedOrdersMonths: 12, paidOrdersYears: 6, mockupLeadsMonths: 12 },

  /** Legal pages: the date they were last changed. Update when you edit them. */
  legalUpdated: "2026-12-01",

  /** Contact for security reports (security.txt). */
  securityContact: "mailto:malikmahxfv@gmail.com",
} as const;

export function paypalMeLink(amountCents: number): string | null {
  if (!SITE.paypalMe) return null;
  const dollars = (amountCents / 100).toFixed(amountCents % 100 === 0 ? 0 : 2);
  return `https://paypal.me/${encodeURIComponent(SITE.paypalMe)}/${dollars}USD`;
}
