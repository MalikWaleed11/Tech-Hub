/**
 * The order calculator. Pure functions only: no I/O, no dates, no randomness.
 * The browser uses it for the live total; the server uses the SAME function to recompute every total
 * and ignores any amount sent by the browser.
 */
import {
  type AddonId,
  PRICING,
  type PricingConfig,
  type WebsiteTypeDef,
  type WebsiteTypeId,
} from "@/config/pricing";
import { usdToCents } from "./money";

export interface Selection {
  type: WebsiteTypeId;
  addons: AddonId[];
  extraPages: number;
  carePlan: boolean;
}

export type LineKind = "website" | "addon" | "extra_page";

export interface QuoteLine {
  kind: LineKind;
  /** Website type id, add-on id, or "extra_page". */
  code: string;
  unitCents: number;
  quantity: number;
  /** 0 when included. */
  totalCents: number;
  included: boolean;
  /** Why it is free: part of the website type or covered by the care plan. */
  includedBy?: "type" | "care";
}

export interface Quote {
  type: WebsiteTypeDef;
  lines: QuoteLine[];
  totalCents: number;
  depositCents: number;
  finalCents: number;
  carePlan: boolean;
  careMonthlyCents: number;
  deliveryDays: number;
  rush: boolean;
}

export class PricingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PricingError";
  }
}

export function findType(id: string, cfg: PricingConfig = PRICING): WebsiteTypeDef | undefined {
  return cfg.types.find((t) => t.id === id);
}

export function isAddonId(id: string, cfg: PricingConfig = PRICING): id is AddonId {
  return cfg.addons.some((a) => a.id === id);
}

/** Add-ons that are free for this selection, and why. */
export function includedAddons(
  typeId: string,
  carePlan: boolean,
  cfg: PricingConfig = PRICING,
): Map<string, "type" | "care"> {
  const type = findType(typeId, cfg);
  const map = new Map<string, "type" | "care">();
  for (const id of type?.includes ?? []) map.set(id, "type");
  if (carePlan) for (const id of cfg.carePlan.includes) if (!map.has(id)) map.set(id, "care");
  return map;
}

/** Rounds to whole dollars (half up), in cents. */
function roundToDollar(cents: number): number {
  return Math.round(cents / 100) * 100;
}

export function quote(selection: Selection, cfg: PricingConfig = PRICING): Quote {
  const type = findType(selection.type, cfg);
  if (!type) throw new PricingError(`Unknown website type: ${selection.type}`);

  const pages = selection.extraPages;
  if (!Number.isInteger(pages) || pages < 0 || pages > cfg.maxExtraPages) {
    throw new PricingError(`Extra pages must be a whole number from 0 to ${cfg.maxExtraPages}.`);
  }
  for (const id of selection.addons) {
    if (!cfg.addons.some((a) => a.id === id)) throw new PricingError(`Unknown add-on: ${id}`);
  }

  const chosen = new Set<string>(selection.addons);
  const included = includedAddons(type.id, selection.carePlan, cfg);

  const lines: QuoteLine[] = [];
  const typeCents = usdToCents(type.price);
  lines.push({
    kind: "website",
    code: type.id,
    unitCents: typeCents,
    quantity: 1,
    totalCents: typeCents,
    included: false,
  });

  // Keep add-ons in config order so the summary, emails and invoices always read the same way.
  for (const addon of cfg.addons) {
    const by = included.get(addon.id);
    if (by) {
      lines.push({
        kind: "addon",
        code: addon.id,
        unitCents: usdToCents(addon.price),
        quantity: 1,
        totalCents: 0,
        included: true,
        includedBy: by,
      });
    } else if (chosen.has(addon.id)) {
      const cents = usdToCents(addon.price);
      lines.push({
        kind: "addon",
        code: addon.id,
        unitCents: cents,
        quantity: 1,
        totalCents: cents,
        included: false,
      });
    }
  }

  if (pages > 0) {
    const unit = usdToCents(cfg.extraPagePrice);
    lines.push({
      kind: "extra_page",
      code: "extra_page",
      unitCents: unit,
      quantity: pages,
      totalCents: unit * pages,
      included: false,
    });
  }

  const totalCents = lines.reduce((sum, l) => sum + l.totalCents, 0);
  const depositCents = roundToDollar((totalCents * cfg.depositPercent) / 100);
  const rush = chosen.has("rush") && !included.has("rush");

  return {
    type,
    lines,
    totalCents,
    depositCents,
    finalCents: totalCents - depositCents,
    carePlan: selection.carePlan,
    careMonthlyCents: selection.carePlan ? usdToCents(cfg.carePlan.monthly) : 0,
    deliveryDays: rush ? Math.ceil(type.days / cfg.rushDivisor) : type.days,
    rush,
  };
}

/** The default starting point for the order form. */
export function defaultSelection(cfg: PricingConfig = PRICING): Selection {
  const recommended = cfg.types.find((t) => t.recommended) ?? cfg.types[0];
  if (!recommended) throw new PricingError("No website types are configured.");
  return { type: recommended.id as WebsiteTypeId, addons: [], extraPages: 0, carePlan: false };
}
