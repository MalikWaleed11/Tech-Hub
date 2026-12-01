/**
 * Encodes an order selection in the URL so a client can share "this is what I want":
 *   /order/extras?type=business&add=copy.logo&pages=2&care=1
 * Parsing is forgiving: unknown or duplicate values are dropped, never an error.
 */
import { type AddonId, PRICING, type PricingConfig, type WebsiteTypeId } from "@/config/pricing";
import { defaultSelection, findType, includedAddons, isAddonId, type Selection } from "./pricing";

type ParamSource = URLSearchParams | Record<string, string | string[] | undefined>;

function get(src: ParamSource, key: string): string | undefined {
  if (src instanceof URLSearchParams) return src.get(key) ?? undefined;
  const v = src[key];
  return Array.isArray(v) ? v[0] : v;
}

export function parseSelection(src: ParamSource, cfg: PricingConfig = PRICING): Selection {
  const base = defaultSelection(cfg);
  const typeParam = get(src, "type");
  const type = typeParam && findType(typeParam, cfg) ? (typeParam as WebsiteTypeId) : base.type;

  const pagesNum = Number.parseInt(get(src, "pages") ?? "0", 10);
  const extraPages = Number.isFinite(pagesNum) ? Math.min(Math.max(pagesNum, 0), cfg.maxExtraPages) : 0;
  const carePlan = get(src, "care") === "1";

  const included = includedAddons(type, carePlan, cfg);
  const seen = new Set<string>();
  const addons: AddonId[] = [];
  for (const raw of (get(src, "add") ?? "").split(/[.,\s]+/)) {
    if (raw && isAddonId(raw, cfg) && !seen.has(raw) && !included.has(raw)) {
      seen.add(raw);
      addons.push(raw);
    }
  }
  return { type, addons, extraPages, carePlan };
}

export function serializeSelection(sel: Selection): string {
  const params = new URLSearchParams();
  params.set("type", sel.type);
  if (sel.addons.length) params.set("add", sel.addons.join("."));
  if (sel.extraPages) params.set("pages", String(sel.extraPages));
  if (sel.carePlan) params.set("care", "1");
  return params.toString();
}

/** Drops add-ons that become included when the type or care plan changes. */
export function normalizeSelection(sel: Selection, cfg: PricingConfig = PRICING): Selection {
  const included = includedAddons(sel.type, sel.carePlan, cfg);
  const addons = [...new Set(sel.addons)].filter((a) => !included.has(a));
  return { ...sel, addons };
}
