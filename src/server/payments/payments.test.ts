import { describe, expect, test } from "vitest";
import { PayPalMeProvider, paypalMeUrl } from "./index";

describe("PayPal.me links", () => {
  test("carry the exact US dollar amount", () => {
    expect(paypalMeUrl("cornersites", 24500)).toBe("https://paypal.me/cornersites/245USD");
    expect(paypalMeUrl("cornersites", 24550)).toBe("https://paypal.me/cornersites/245.50USD");
    expect(() => paypalMeUrl("x", 0)).toThrow();
  });

  test("explain what's missing when no username is set", async () => {
    const r = await new PayPalMeProvider("").createRequest({ amountCents: 100 });
    expect(r.url).toBeNull();
    expect(r.problem).toBeTruthy();
  });
});
