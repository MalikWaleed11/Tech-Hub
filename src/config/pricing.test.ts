import { describe, expect, test } from "vitest";
import { CURRENCIES, guessCurrency } from "./currencies";
import { ADDONS, CARE_PLAN, GROUPS, WEBSITE_TYPES } from "./pricing";

// These checks catch mistakes when the price file is edited by hand.
describe("pricing config", () => {
  const addonIds = new Set(ADDONS.map((a) => a.id));

  test("ids are unique", () => {
    expect(addonIds.size).toBe(ADDONS.length);
    expect(new Set(WEBSITE_TYPES.map((t) => t.id)).size).toBe(WEBSITE_TYPES.length);
  });

  test("prices are whole, non-negative dollars and delivery days are positive", () => {
    for (const item of [...ADDONS, ...WEBSITE_TYPES]) {
      expect(Number.isInteger(item.price), `${item.id} price`).toBe(true);
      expect(item.price).toBeGreaterThanOrEqual(0);
    }
    for (const t of WEBSITE_TYPES) expect(t.days, t.id).toBeGreaterThan(0);
    expect(Number.isInteger(CARE_PLAN.monthly)).toBe(true);
  });

  test("includes and suggests only name real add-ons, and never suggest an included one", () => {
    for (const t of WEBSITE_TYPES) {
      for (const id of [...t.includes, ...t.suggests]) expect(addonIds.has(id), `${t.id}: ${id}`).toBe(true);
      for (const id of t.suggests)
        expect((t.includes as readonly string[]).includes(id), `${t.id} suggests included ${id}`).toBe(false);
    }
    for (const id of CARE_PLAN.includes) expect(addonIds.has(id)).toBe(true);
  });

  test("every type belongs to a group and exactly one type is recommended", () => {
    const groups = new Set<string>(GROUPS.map((g) => g.id));
    for (const t of WEBSITE_TYPES) expect(groups.has(t.group), t.id).toBe(true);
    expect(WEBSITE_TYPES.filter((t) => "recommended" in t && t.recommended)).toHaveLength(1);
  });

  test("every piece of text has English and Arabic", () => {
    const texts = [
      ...ADDONS.flatMap((a) => [a.name, a.help]),
      ...WEBSITE_TYPES.flatMap((t) => [t.name, t.description, ...t.features]),
      ...GROUPS.map((g) => g.name),
      CARE_PLAN.name,
      CARE_PLAN.help,
      ...CURRENCIES.map((c) => c.name),
    ];
    for (const t of texts) {
      expect(t.en.trim().length, JSON.stringify(t)).toBeGreaterThan(0);
      expect(t.ar.trim().length, JSON.stringify(t)).toBeGreaterThan(0);
    }
  });

  test("fallback exchange rates are positive decimals", () => {
    for (const c of CURRENCIES) expect(Number(c.fallbackRate), c.code).toBeGreaterThan(0);
  });

  test("display currency is guessed from the browser region", () => {
    expect(guessCurrency(["ar-SA", "en"])).toBe("SAR");
    expect(guessCurrency(["en-GB"])).toBe("GBP");
    expect(guessCurrency(["en", "fr"])).toBe("USD");
  });
});
