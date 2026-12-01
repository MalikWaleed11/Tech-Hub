/**
 * Money helpers. All amounts the business charges are integer US cents. Never use floats for stored money.
 * Converted amounts in other currencies are for display only and are always labelled approximate.
 */

export type CurrencyCode = string;

/** Whole US dollars from the price config to integer cents. Throws on fractional or negative input. */
export function usdToCents(usd: number): number {
  if (!Number.isInteger(usd) || usd < 0)
    throw new Error(`Price must be a whole, non-negative number of dollars: ${usd}`);
  return usd * 100;
}

/** Locale tag used for numbers. Arabic uses Western digits so amounts match what PayPal shows. */
export function numberLocale(locale: string): string {
  return locale === "ar" ? "ar-u-nu-latn" : "en-US";
}

/**
 * In right-to-left text a "$" after Latin letters drifts to the far side ("$US 400").
 * A left-to-right mark after it keeps "US$" in one piece.
 */
function keepSymbolTogether(text: string, locale: string): string {
  return locale === "ar" ? text.replace(/[A-Za-z]+\$/g, (m) => `${m}\u200E`) : text;
}

/** Formats US cents, e.g. 40000 -> "$400" or "$400.50". */
export function formatUsd(cents: number, locale = "en"): string {
  const whole = cents % 100 === 0;
  const text = new Intl.NumberFormat(numberLocale(locale), {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(cents / 100);
  return keepSymbolTogether(text, locale);
}

/** Formats a whole amount in any currency, e.g. 1500 SAR -> "SAR 1,500". */
export function formatCurrency(amount: number, currency: CurrencyCode, locale = "en"): string {
  const text = new Intl.NumberFormat(numberLocale(locale), {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
  return keepSymbolTogether(text, locale);
}

/** Rounds a converted amount to a friendly figure: 2 significant-ish digits, never pretending to be exact. */
export function friendlyRound(value: number): number {
  if (value < 100) return Math.round(value);
  const step = 10 ** (Math.floor(Math.log10(value)) - 1) / 2;
  return Math.round(value / step) * step;
}

/**
 * Converts US cents to an approximate amount in another currency.
 * `rate` is how many units of `currency` one US dollar buys, as an exact decimal string.
 */
export function convertCents(cents: number, rate: string): number {
  const r = Number(rate);
  if (!Number.isFinite(r) || r <= 0) throw new Error(`Invalid exchange rate: ${rate}`);
  return friendlyRound((cents / 100) * r);
}

/** "≈ SAR 1,500" (approximate, for display) or "$400" when the currency is USD. */
export function formatApprox(cents: number, currency: CurrencyCode, rate: string, locale = "en"): string {
  if (currency === "USD") return formatUsd(cents, locale);
  if (cents === 0) return formatCurrency(0, currency, locale);
  return `≈ ${formatCurrency(convertCents(cents, rate), currency, locale)}`;
}
