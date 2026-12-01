import type { NewOrder } from "@/server/orders";

/** A valid order with clearly fake details. */
export function sampleOrder(overrides: Partial<NewOrder> = {}): NewOrder {
  return {
    selection: { type: "business", addons: ["copy"], extraPages: 1, carePlan: false },
    client: {
      name: "Test Person",
      business: "Sample Café (test)",
      channel: "discord",
      contact: "@Sample_User",
      email: "test@example.com",
    },
    notes: "Test order, not real.",
    locale: "en",
    displayCurrency: "SAR",
    fx: { rate: "3.75", date: "2026-12-01", source: "test" },
    ...overrides,
  };
}

/** Asserts a database call fails, matching the underlying Postgres error (Drizzle wraps it). */
export async function expectDbError(promise: Promise<unknown>, pattern: RegExp): Promise<void> {
  try {
    await promise;
  } catch (err) {
    const cause = (err as { cause?: { message?: string } }).cause;
    const message = `${(err as Error).message} ${cause?.message ?? ""}`;
    if (!pattern.test(message)) throw new Error(`Expected error matching ${pattern}, got: ${message}`);
    return;
  }
  throw new Error(`Expected the database to refuse, but it accepted (pattern ${pattern})`);
}
