"use client";

import { useLocale } from "next-intl";
import {
  createContext,
  type ReactNode,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";
import {
  CURRENCIES,
  type CurrencyCodeKnown,
  guessCurrency,
  isKnownCurrency,
  type RateTable,
} from "@/config/currencies";
import { formatApprox } from "@/core/money";
import { cn } from "@/lib/cn";

/* ---------- The chosen display currency, remembered on this device ---------- */

const KEY = "currency";

function readInitial(): CurrencyCodeKnown {
  try {
    const saved = localStorage.getItem(KEY);
    if (isKnownCurrency(saved)) return saved;
  } catch {
    // Storage blocked: fall through to a guess.
  }
  return guessCurrency(navigator.languages ?? [navigator.language]);
}

const CurrencyContext = createContext<{
  currency: CurrencyCodeKnown | null;
  set: (c: CurrencyCodeKnown) => void;
}>({
  currency: null,
  set: () => {},
});

/** The display currency. Null during server rendering and the first paint, so markup always matches. */
export function useCurrency(): CurrencyCodeKnown | null {
  return useContext(CurrencyContext).currency;
}

export function useSetCurrency(): (c: CurrencyCodeKnown) => void {
  return useContext(CurrencyContext).set;
}

/* ---------- Rates come from the server once per page ---------- */

const RatesContext = createContext<RateTable | null>(null);

export function RatesProvider({ rates, children }: { rates: RateTable; children: ReactNode }) {
  const [currency, setState] = useState<CurrencyCodeKnown | null>(null);
  useEffect(() => {
    // Low priority: filling in local prices must never block the page from responding.
    startTransition(() => setState(readInitial()));
  }, []);
  const set = useCallback((code: CurrencyCodeKnown) => {
    try {
      localStorage.setItem(KEY, code);
    } catch {
      // Not remembered, still applied for this visit.
    }
    startTransition(() => setState(code));
  }, []);
  const value = useMemo(() => ({ currency, set }), [currency, set]);
  return (
    <RatesContext.Provider value={rates}>
      <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>
    </RatesContext.Provider>
  );
}

export function useRates(): RateTable | null {
  return useContext(RatesContext);
}

/** "≈ SAR 1,500" for the chosen currency; empty when it's USD or not known yet. */
export function useLocalAmount(): (cents: number) => string | null {
  const currency = useCurrency();
  const rates = useRates();
  const locale = useLocale();
  return (cents: number) => {
    if (!currency || !rates || currency === "USD") return null;
    return formatApprox(cents, currency, rates.rates[currency], locale);
  };
}

/** The approximate local amount under a USD price. Reserves its line so nothing shifts when it fills in. */
export function LocalPrice({ cents, className }: { cents: number; className?: string }) {
  const local = useLocalAmount()(cents);
  return (
    <span className={cn("num block min-h-[1.45em] text-sm text-ink-3", className)} aria-live="off">
      {local ?? " "}
    </span>
  );
}

/** Inline version for lists: "$60 (≈ SAR 225)". */
export function InlineLocal({ cents }: { cents: number }) {
  const local = useLocalAmount()(cents);
  return local ? <span className="num ms-1.5 text-ink-3">{local}</span> : null;
}

export function CurrencyPicker({
  label,
  locale,
  className,
  tone = "default",
}: {
  label: string;
  locale: "en" | "ar";
  className?: string;
  tone?: "default" | "inverse";
}) {
  const id = useId();
  const currency = useCurrency();
  const setCurrency = useSetCurrency();
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={currency ?? "USD"}
          onChange={(e) => {
            if (isKnownCurrency(e.target.value)) setCurrency(e.target.value);
          }}
          className={cn(
            "min-h-11 w-full cursor-pointer appearance-none rounded-full border px-4 pe-10 text-[0.9375rem] font-medium",
            tone === "inverse"
              ? "border-on-deep-line bg-deep-2 text-on-deep"
              : "border-line-strong bg-surface text-ink hover:border-ink-2",
          )}
        >
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} · {c.name[locale]}
            </option>
          ))}
        </select>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute end-4 top-1/2 size-4 -translate-y-1/2 opacity-60"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </div>
    </div>
  );
}
