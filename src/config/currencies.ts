/**
 * Currencies clients can view prices in. Clients always PAY in US dollars; these are display only.
 *
 * Live rates are fetched once a day on the server (src/server/fx.ts). The FALLBACK rates below are used only if
 * the live source is unreachable. Update them occasionally (units of the currency per 1 US dollar).
 */
import type { Localized } from "./pricing";

export interface CurrencyDef {
  code: string;
  name: Localized;
  /** Units per 1 USD, as an exact decimal string. */
  fallbackRate: string;
}

export const FALLBACK_RATES_DATE = "2026-11-01";

export const CURRENCIES = [
  { code: "USD", name: { en: "US dollar", ar: "دولار أمريكي" }, fallbackRate: "1" },
  { code: "SAR", name: { en: "Saudi riyal", ar: "ريال سعودي" }, fallbackRate: "3.75" },
  { code: "AED", name: { en: "UAE dirham", ar: "درهم إماراتي" }, fallbackRate: "3.6725" },
  { code: "QAR", name: { en: "Qatari riyal", ar: "ريال قطري" }, fallbackRate: "3.64" },
  { code: "EGP", name: { en: "Egyptian pound", ar: "جنيه مصري" }, fallbackRate: "51" },
  { code: "TRY", name: { en: "Turkish lira", ar: "ليرة تركية" }, fallbackRate: "50.4" },
  { code: "PKR", name: { en: "Pakistani rupee", ar: "روبية باكستانية" }, fallbackRate: "278" },
  { code: "INR", name: { en: "Indian rupee", ar: "روبية هندية" }, fallbackRate: "96" },
  { code: "NGN", name: { en: "Nigerian naira", ar: "نيرة نيجيرية" }, fallbackRate: "1530" },
  { code: "EUR", name: { en: "Euro", ar: "يورو" }, fallbackRate: "0.89" },
  { code: "GBP", name: { en: "British pound", ar: "جنيه إسترليني" }, fallbackRate: "0.74" },
  { code: "CAD", name: { en: "Canadian dollar", ar: "دولار كندي" }, fallbackRate: "1.40" },
  { code: "AUD", name: { en: "Australian dollar", ar: "دولار أسترالي" }, fallbackRate: "1.43" },
] as const satisfies readonly CurrencyDef[];

export type CurrencyCodeKnown = (typeof CURRENCIES)[number]["code"];

export const CURRENCY_CODES = CURRENCIES.map((c) => c.code) as readonly CurrencyCodeKnown[];

export function isKnownCurrency(code: unknown): code is CurrencyCodeKnown {
  return typeof code === "string" && (CURRENCY_CODES as readonly string[]).includes(code);
}

/** Browser region (from navigator.languages, e.g. "ar-SA") to a default display currency. */
export const REGION_CURRENCY: Record<string, CurrencyCodeKnown> = {
  SA: "SAR",
  AE: "AED",
  QA: "QAR",
  EG: "EGP",
  TR: "TRY",
  PK: "PKR",
  IN: "INR",
  NG: "NGN",
  GB: "GBP",
  CA: "CAD",
  AU: "AUD",
  DE: "EUR",
  FR: "EUR",
  ES: "EUR",
  IT: "EUR",
  NL: "EUR",
  IE: "EUR",
  PT: "EUR",
  BE: "EUR",
  AT: "EUR",
  FI: "EUR",
  GR: "EUR",
};

export function guessCurrency(languages: readonly string[]): CurrencyCodeKnown {
  for (const tag of languages) {
    const region = String(tag).split("-")[1]?.toUpperCase();
    if (region && REGION_CURRENCY[region]) return REGION_CURRENCY[region];
  }
  return "USD";
}

export type RateTable = { rates: Record<CurrencyCodeKnown, string>; date: string; source: string };

export function fallbackRateTable(): RateTable {
  return {
    rates: Object.fromEntries(CURRENCIES.map((c) => [c.code, c.fallbackRate])) as Record<
      CurrencyCodeKnown,
      string
    >,
    date: FALLBACK_RATES_DATE,
    source: "fallback",
  };
}
