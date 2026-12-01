import { describe, expect, test } from "vitest";
import { convertCents, formatApprox, formatUsd, friendlyRound, usdToCents } from "./money";
import { assertTransition, canTransition, IllegalTransitionError, ORDER_STATUSES } from "./order-status";

describe("money", () => {
  test("converts whole dollars to cents and refuses fractions", () => {
    expect(usdToCents(400)).toBe(40000);
    expect(() => usdToCents(9.99)).toThrow();
    expect(() => usdToCents(-1)).toThrow();
  });

  test("formats US dollars in English and Arabic with Western digits", () => {
    expect(formatUsd(40000)).toBe("$400");
    expect(formatUsd(40050)).toBe("$400.50");
    expect(formatUsd(150000, "ar")).toContain("1,500");
    // "US$" stays in one piece in right-to-left text.
    expect(formatUsd(40000, "ar")).toContain("US$\u200E");
    expect(formatUsd(40000)).not.toContain("\u200E");
  });

  test("converted amounts are rounded and labelled approximate", () => {
    expect(friendlyRound(1503)).toBe(1500);
    expect(convertCents(40000, "3.75")).toBe(1500);
    expect(formatApprox(40000, "SAR", "3.75")).toBe("≈ SAR 1,500");
    expect(formatApprox(40000, "USD", "1")).toBe("$400");
    expect(() => convertCents(100, "abc")).toThrow();
  });
});

describe("order status rules", () => {
  test("happy path is allowed step by step", () => {
    const path = ["new", "approved", "deposit_paid", "in_progress", "delivered", "paid_in_full"] as const;
    for (let i = 0; i < path.length - 1; i++) expect(canTransition(path[i]!, path[i + 1]!)).toBe(true);
  });

  test("skipping steps, going backwards and leaving a final status are impossible", () => {
    expect(canTransition("new", "deposit_paid")).toBe(false);
    expect(canTransition("approved", "new")).toBe(false);
    expect(canTransition("paid_in_full", "cancelled")).toBe(false);
    expect(canTransition("declined", "approved")).toBe(false);
    expect(() => assertTransition("new", "paid_in_full")).toThrow(IllegalTransitionError);
  });

  test("no status can transition to itself", () => {
    for (const s of ORDER_STATUSES) expect(canTransition(s, s)).toBe(false);
  });
});
