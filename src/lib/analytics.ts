/**
 * Privacy-friendly funnel analytics. Uses Vercel Web Analytics: no cookies, no personal data,
 * no cross-site tracking, so no cookie banner is needed. Locally and in tests this does nothing.
 *
 * Funnel: viewed_prices -> started_order -> reached_review -> submitted_order
 */
import { track as vercelTrack } from "@vercel/analytics";

export type FunnelEvent =
  | "viewed_prices"
  | "started_order"
  | "reached_review"
  | "submitted_order"
  | "mockup_submitted"
  | "order_fallback";

const sent = new Set<string>();

export function track(event: FunnelEvent, data?: Record<string, string | number | boolean>) {
  // Each event once per page view, so refreshing or re-rendering doesn't inflate the funnel.
  const key = event + JSON.stringify(data ?? {});
  if (sent.has(key)) return;
  sent.add(key);
  try {
    vercelTrack(event, data);
  } catch {
    // Analytics must never break the page.
  }
}
