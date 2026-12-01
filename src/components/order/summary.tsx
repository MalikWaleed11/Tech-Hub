"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { CurrencyPicker, useCurrency, useLocalAmount } from "@/components/site/currency";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/display";
import { ChevronDownIcon, ClockIcon, CloseIcon, CopyIcon, LockIcon } from "@/components/ui/icons";
import { AnimatedNumber } from "@/components/ui/price";
import { toast } from "@/components/ui/toast-store";
import { ADDONS, CARE_PLAN } from "@/config/pricing";
import { formatUsd } from "@/core/money";
import type { Quote } from "@/core/pricing";
import { cn } from "@/lib/cn";
import { copyText } from "./state";

export function SummaryContent({
  quote,
  ready,
  showShare = true,
}: {
  quote: Quote;
  ready: boolean;
  showShare?: boolean;
}) {
  const t = useTranslations("order.summary");
  const locale = useLocale() as "en" | "ar";
  const local = useLocalAmount();
  const currency = useCurrency();
  const usd = (c: number) => formatUsd(c, locale);
  const approx = local(quote.totalCents);

  return (
    <div className="flex flex-col gap-5">
      <ul className="flex flex-col gap-2.5 text-[0.9375rem]">
        {quote.lines.map((l) => {
          const name =
            l.kind === "website"
              ? quote.type.name[locale]
              : l.kind === "addon"
                ? (ADDONS.find((a) => a.id === l.code)?.name[locale] ?? l.code)
                : t("extraPages", { count: l.quantity });
          return (
            <li key={`${l.kind}-${l.code}`} className="flex items-baseline justify-between gap-4">
              <span className={cn(l.kind === "website" ? "font-semibold" : "text-ink-2")}>{name}</span>
              {l.included ? (
                <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-success">
                  <LockIcon size={13} strokeWidth={2.2} />
                  {t("included")}
                </span>
              ) : (
                <span className="num shrink-0 font-medium">{usd(l.totalCents)}</span>
              )}
            </li>
          );
        })}
      </ul>

      <div className="flex flex-col gap-1 border-t border-line pt-4" aria-live="polite" aria-atomic="true">
        <div className="flex items-baseline justify-between gap-4">
          <span className="font-semibold">{t("total")}</span>
          {ready ? (
            <AnimatedNumber
              value={quote.totalCents}
              format={usd}
              className="font-display text-3xl font-bold tracking-tight"
            />
          ) : (
            <Skeleton className="h-8 w-24" />
          )}
        </div>
        <p className="num min-h-[1.45em] text-end text-sm text-ink-3">
          {ready && approx && currency ? t("approx", { amount: approx.replace("≈ ", ""), currency }) : " "}
        </p>
      </div>

      <dl className="flex flex-col gap-2 text-[0.9375rem]">
        <div className="flex justify-between gap-4">
          <dt className="text-ink-2">{t("today")}</dt>
          <dd className="num font-semibold text-success">{usd(0)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-ink-2">{t("deposit")}</dt>
          <dd className="num font-semibold">
            {ready ? <AnimatedNumber value={quote.depositCents} step={100} format={usd} /> : "…"}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-ink-2">{t("final")}</dt>
          <dd className="num font-semibold">
            {ready ? <AnimatedNumber value={quote.finalCents} step={100} format={usd} /> : "…"}
          </dd>
        </div>
        {quote.carePlan ? (
          <div className="flex justify-between gap-4">
            <dt className="text-ink-2">{t("careMonthly")}</dt>
            <dd className="num font-semibold">{t("perMonth", { price: usd(CARE_PLAN.monthly * 100) })}</dd>
          </div>
        ) : null}
        <div className="mt-1 flex justify-between gap-4 border-t border-line pt-3">
          <dt className="flex items-center gap-2 text-ink-2">
            <ClockIcon size={16} />
            {t("delivery")}
          </dt>
          <dd className="num font-semibold">{t("deliveryDays", { days: quote.deliveryDays })}</dd>
        </div>
      </dl>

      <p className="text-sm text-ink-3">{t("usdOnly")}</p>

      <div className="flex flex-col gap-3 border-t border-line pt-4">
        <CurrencyPicker label={t("currency")} locale={locale} />
        {showShare ? (
          <Button
            variant="ghost"
            size="sm"
            className="-ms-3 self-start text-sm"
            onClick={async () => {
              if (await copyText(window.location.href)) toast({ title: t("shareDone"), tone: "success" });
            }}
          >
            <CopyIcon size={16} />
            {t("share")}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

/** Desktop: the summary stays in view beside the form. */
export function SummaryPanel({ quote, ready }: { quote: Quote; ready: boolean }) {
  const t = useTranslations("order.summary");
  return (
    <aside
      aria-labelledby="summary-title"
      className="sticky top-[calc(var(--header-h)+24px)] hidden self-start rounded-xl border border-line bg-surface p-6 shadow-2 lg:block"
    >
      <h2 id="summary-title" className="mb-5 text-xl">
        {t("title")}
      </h2>
      <SummaryContent quote={quote} ready={ready} />
    </aside>
  );
}

/**
 * Phones: total and the main action stay at the bottom, within thumb reach. The full summary opens as a sheet.
 * Hidden while typing so it never covers the keyboard or the field being edited.
 */
export function MobileBar({
  quote,
  ready,
  action,
}: {
  quote: Quote;
  ready: boolean;
  action: { label: string; onClick: () => void; loading?: boolean };
}) {
  const t = useTranslations("order.summary");
  const tc = useTranslations("common");
  const locale = useLocale();
  const [typing, setTyping] = useState(false);
  const sheet = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const on = (e: FocusEvent) =>
      setTyping(
        (e.target as HTMLElement).matches("input:not([type=checkbox]):not([type=radio]), textarea, select"),
      );
    const off = () => setTyping(false);
    document.addEventListener("focusin", on);
    document.addEventListener("focusout", off);
    return () => {
      document.removeEventListener("focusin", on);
      document.removeEventListener("focusout", off);
    };
  }, []);

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 px-4 pt-3 backdrop-blur-md transition-[transform,visibility] duration-200 ease-out lg:hidden safe-bottom",
        typing && "invisible translate-y-full",
      )}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => sheet.current?.showModal()}
          className="flex min-h-12 flex-1 flex-col items-start justify-center rounded-md text-start"
        >
          <span className="flex items-center gap-1 text-xs font-medium text-ink-2">
            {t("total")}
            <ChevronDownIcon size={14} className="rotate-180" />
            <span className="sr-only">{t("show")}</span>
          </span>
          {ready ? (
            <AnimatedNumber
              value={quote.totalCents}
              step={100}
              format={(c) => formatUsd(c, locale)}
              className="font-display text-xl font-bold leading-tight"
            />
          ) : (
            <Skeleton className="mt-1 h-6 w-20" />
          )}
        </button>
        {/* Native <dialog> bottom sheet: focus trap, Escape and backdrop come from the browser. */}
        <dialog
          ref={sheet}
          aria-labelledby="sheet-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) sheet.current?.close();
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") sheet.current?.close();
          }}
          className="sheet-dialog m-0 mt-auto max-h-[88dvh] w-full max-w-none rounded-t-2xl border-t border-line bg-raised p-0 text-ink shadow-3"
        >
          <div aria-hidden="true" className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-line-strong/50" />
          <div className="flex items-start justify-between gap-4 px-5 pb-2 pt-4">
            <h2 id="sheet-title" className="text-lg">
              {t("title")}
            </h2>
            <button
              type="button"
              aria-label={tc("close")}
              onClick={() => sheet.current?.close()}
              className="-me-2 grid size-11 place-items-center rounded-md text-ink-2 hover:bg-ink/[0.06] hover:text-ink"
            >
              <CloseIcon size={20} />
            </button>
          </div>
          <div className="safe-bottom overflow-y-auto px-5 pb-4">
            <SummaryContent quote={quote} ready={ready} showShare={false} />
          </div>
        </dialog>
        <Button onClick={action.onClick} loading={action.loading} className="min-h-12 flex-[1.4]">
          {action.label}
        </Button>
      </div>
    </div>
  );
}
