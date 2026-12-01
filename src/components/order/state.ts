import { useSyncExternalStore } from "react";
import { type Channel, normalizeContact, normalizeEmail } from "@/core/order-input";
import { type Details, emptyDetails } from "@/core/order-summary";
import type { Selection } from "@/core/pricing";

export { type Details, emptyDetails, orderSummaryText } from "@/core/order-summary";
export { isStep, STEPS, type Step } from "./steps-def";

export type DetailErrors = Partial<
  Record<"business" | "contact" | "email", "required" | "business" | Channel | "email">
>;

export function validateDetails(d: Details): DetailErrors {
  const errors: DetailErrors = {};
  if (!d.business.trim()) errors.business = "business";
  const c = normalizeContact(d.channel, d.contact);
  if ("error" in c) errors.contact = c.error === "required" ? "required" : c.error;
  if (d.channel !== "email" && d.email.trim() && !normalizeEmail(d.email)) errors.email = "email";
  return errors;
}

/* ---------- Draft: what's been typed, kept on this device so a refresh loses nothing ---------- */

const DRAFT_KEY = "cs-order-draft-v1";
const SENT_KEY = "cs-order-sent-v1";

export interface Draft {
  details: Details;
  selection: Selection | null;
  /** Sent with the order so a double click or retry can never create two orders. */
  idempotencyKey: string;
  startedAt: number;
}

function newKey(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function freshDraft(): Draft {
  return { details: emptyDetails, selection: null, idempotencyKey: newKey(), startedAt: Date.now() };
}

export function loadDraft(): Draft {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) {
      const d = JSON.parse(raw) as Partial<Draft>;
      if (d && typeof d.idempotencyKey === "string" && d.details) {
        return {
          details: { ...emptyDetails, ...d.details },
          selection: d.selection ?? null,
          idempotencyKey: d.idempotencyKey,
          startedAt: typeof d.startedAt === "number" ? d.startedAt : Date.now(),
        };
      }
    }
  } catch {
    // Storage blocked or corrupted: start fresh.
  }
  return freshDraft();
}

export function saveDraft(d: Draft) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
  } catch {
    // Not saved; the order still works for this visit.
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}

/* ---------- The confirmation, kept for this browser tab so a refresh still shows it ---------- */

export interface SentOrder {
  kind: "saved" | "fallback";
  ref: string;
  statusUrl: string | null;
  channel: Channel;
  depositCents: number;
  finalCents: number;
  deliveryDays: number;
  summary: string;
}

export function saveSent(s: SentOrder) {
  try {
    sessionStorage.setItem(SENT_KEY, JSON.stringify(s));
  } catch {
    // ignore
  }
}

export function loadSent(): SentOrder | null {
  try {
    const raw = sessionStorage.getItem(SENT_KEY);
    return raw ? (JSON.parse(raw) as SentOrder) : null;
  } catch {
    return null;
  }
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers: fall back to a hidden textarea.
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

/* ---------- URL: read with a tiny History API store, so the page renders fully on the server ---------- */

const NAV_EVENT = "cs:navigate";

export function navigate(url: string, mode: "push" | "replace") {
  if (mode === "push") window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
  window.dispatchEvent(new Event(NAV_EVENT));
}

function subscribeLocation(cb: () => void) {
  window.addEventListener("popstate", cb);
  window.addEventListener(NAV_EVENT, cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener(NAV_EVENT, cb);
  };
}

/** "pathname?search" in the browser, null during server rendering. */
export function useLocationString(): string | null {
  return useSyncExternalStore(
    subscribeLocation,
    () => window.location.pathname + window.location.search,
    () => null,
  );
}
