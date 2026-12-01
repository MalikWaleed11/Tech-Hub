import "server-only";
import { CURRENCIES, type CurrencyCodeKnown, fallbackRateTable, type RateTable } from "@/config/currencies";

/**
 * Daily exchange rates for showing approximate prices. Source: ExchangeRate-API's free open endpoint
 * (no key; attribution required on pages that show converted prices). If it can't be reached, the
 * fallback rates in src/config/currencies.ts are used and labelled as such.
 */
export const FX_SOURCE_URL = "https://open.er-api.com/v6/latest/USD";
export const FX_ATTRIBUTION = { label: "Exchange Rate API", href: "https://www.exchangerate-api.com" };

/** Turns a JS number into an exact-looking decimal string with at most 6 decimals. */
function toDecimalString(n: number): string {
  return Number(n.toFixed(6)).toString();
}

export async function fetchLiveRates(): Promise<RateTable | null> {
  try {
    const res = await fetch(FX_SOURCE_URL, {
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 43_200, tags: ["fx"] },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      result?: string;
      rates?: Record<string, number>;
      time_last_update_unix?: number;
    };
    if (data.result !== "success" || !data.rates) return null;
    const rates = {} as Record<CurrencyCodeKnown, string>;
    for (const c of CURRENCIES) {
      const r = data.rates[c.code];
      if (typeof r !== "number" || !(r > 0)) return null;
      rates[c.code] = toDecimalString(r);
    }
    const date = new Date((data.time_last_update_unix ?? Date.now() / 1000) * 1000)
      .toISOString()
      .slice(0, 10);
    return { rates, date, source: "open.er-api.com" };
  } catch {
    return null;
  }
}

/** Live rates when available, otherwise the static fallback. Never throws. */
export async function getRates(): Promise<RateTable> {
  return (await fetchLiveRates()) ?? fallbackRateTable();
}
