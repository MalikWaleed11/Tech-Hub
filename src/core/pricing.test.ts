import { describe, expect, test } from "vitest";
import { ADDONS, CARE_PLAN, PRICING, type PricingConfig, WEBSITE_TYPES } from "@/config/pricing";
import { defaultSelection, PricingError, quote, type Selection } from "./pricing";

const sel = (s: Partial<Selection>): Selection => ({
  type: "business",
  addons: [],
  extraPages: 0,
  carePlan: false,
  ...s,
});
const addonPrice = (id: string) => (ADDONS.find((a) => a.id === id)?.price ?? Number.NaN) * 100;

describe("quote", () => {
  test.each(WEBSITE_TYPES.map((t) => [t.id, t.price, t.days] as const))(
    "%s on its own costs its starting price",
    (id, price, days) => {
      const q = quote(sel({ type: id }));
      expect(q.totalCents).toBe(price * 100);
      expect(q.deliveryDays).toBe(days);
      expect(q.depositCents + q.finalCents).toBe(q.totalCents);
    },
  );

  test("adds chosen add-ons and extra pages", () => {
    const q = quote(sel({ type: "landing", addons: ["copy", "logo"], extraPages: 2 }));
    expect(q.totalCents).toBe(15000 + 5000 + 6000 + 2 * 4000);
    expect(q.lines.map((l) => l.code)).toEqual(["landing", "copy", "logo", "whatsapp", "extra_page"]);
  });

  test("an add-on included in the type is listed as included and never charged, even if chosen", () => {
    const q = quote(sel({ type: "restaurant", addons: ["booking", "whatsapp", "logo"] }));
    expect(q.totalCents).toBe(35000 + addonPrice("logo"));
    const booking = q.lines.find((l) => l.code === "booking");
    expect(booking).toMatchObject({ included: true, includedBy: "type", totalCents: 0 });
    expect(q.lines.filter((l) => l.code === "booking")).toHaveLength(1);
  });

  test("the care plan covers hosting and is not part of the one-off total", () => {
    const withoutCare = quote(sel({ addons: ["hosting"] }));
    const withCare = quote(sel({ addons: ["hosting"], carePlan: true }));
    expect(withoutCare.totalCents).toBe(40000 + addonPrice("hosting"));
    expect(withCare.totalCents).toBe(40000);
    expect(withCare.careMonthlyCents).toBe(CARE_PLAN.monthly * 100);
    expect(withCare.lines.find((l) => l.code === "hosting")).toMatchObject({
      included: true,
      includedBy: "care",
    });
  });

  test("rush halves the delivery time, rounding up", () => {
    expect(quote(sel({ type: "event", addons: ["rush"] })).deliveryDays).toBe(2); // 3 days -> 2
    expect(quote(sel({ type: "business", addons: ["rush"] })).deliveryDays).toBe(7);
    expect(quote(sel({ type: "store", addons: ["rush"] })).deliveryDays).toBe(11); // 21 -> 11
  });

  test("the deposit is half, rounded to whole dollars, and deposit + final = total", () => {
    const q = quote(sel({ type: "landing", addons: ["whatsapp", "copy", "social"], extraPages: 0 })); // whatsapp included
    expect(q.totalCents).toBe(15000 + 5000 + 3000);
    expect(q.depositCents).toBe(11500);
    const odd = quote(sel({ type: "event", addons: ["whatsapp"] })); // 100 + 15 = 115 -> deposit 58 (57.5 rounds up)
    expect(odd.depositCents).toBe(5800);
    expect(odd.finalCents).toBe(5700);
  });

  test("rejects unknown types, unknown add-ons and bad page counts", () => {
    expect(() => quote(sel({ type: "spaceship" as never }))).toThrow(PricingError);
    expect(() => quote(sel({ addons: ["free-money" as never] }))).toThrow(PricingError);
    expect(() => quote(sel({ extraPages: -1 }))).toThrow(PricingError);
    expect(() => quote(sel({ extraPages: 1.5 }))).toThrow(PricingError);
    expect(() => quote(sel({ extraPages: PRICING.maxExtraPages + 1 }))).toThrow(PricingError);
  });

  test("changing a price in the config changes the total (pricing is data, not code)", () => {
    const cheaper: PricingConfig = {
      ...PRICING,
      types: PRICING.types.map((t) => (t.id === "business" ? { ...t, price: 380 } : t)),
      extraPagePrice: 35,
    };
    expect(quote(sel({ extraPages: 2 }), cheaper).totalCents).toBe(38000 + 7000);
  });

  test("the default selection is the recommended type", () => {
    expect(defaultSelection().type).toBe("business");
  });
});
