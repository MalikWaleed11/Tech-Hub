import { describe, expect, test } from "vitest";
import { normalizeSelection, parseSelection, serializeSelection } from "./selection";

describe("shareable selection URLs", () => {
  test("round-trips a selection", () => {
    const sel = {
      type: "booking" as const,
      addons: ["copy" as const, "logo" as const],
      extraPages: 3,
      carePlan: true,
    };
    expect(parseSelection(new URLSearchParams(serializeSelection(sel)))).toEqual(sel);
    expect(serializeSelection(sel)).toBe("type=booking&add=copy.logo&pages=3&care=1");
  });

  test("forgives junk: unknown values, duplicates, out-of-range pages, included add-ons", () => {
    const sel = parseSelection(new URLSearchParams("type=nope&add=copy.copy.zzz.seo&pages=99&care=yes"));
    // Unknown type falls back to the recommended business site, which already includes SEO.
    expect(sel).toEqual({ type: "business", addons: ["copy"], extraPages: 10, carePlan: false });
  });

  test("accepts Next.js searchParams objects", () => {
    expect(parseSelection({ type: "store", add: ["rush"], pages: "1" })).toMatchObject({
      type: "store",
      addons: ["rush"],
      extraPages: 1,
    });
  });

  test("normalize drops add-ons that became included", () => {
    expect(
      normalizeSelection({
        type: "restaurant",
        addons: ["booking", "logo", "logo"],
        extraPages: 0,
        carePlan: false,
      }).addons,
    ).toEqual(["logo"]);
  });
});
