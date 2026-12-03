import { getLocale, getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/display";
import { ClockIcon } from "@/components/ui/icons";
import { RollText } from "@/components/ui/roll-text";
import { Toggletip } from "@/components/ui/toggletip";
import { FALLBACK_RATES_DATE, type RateTable } from "@/config/currencies";
import {
  ADDONS,
  CARE_PLAN,
  EXTRA_PAGE_PRICE,
  GROUPS,
  WEBSITE_TYPES,
  type WebsiteTypeDef,
} from "@/config/pricing";
import { formatUsd } from "@/core/money";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import { CurrencyPicker, InlineLocal, LocalPrice } from "./currency";
import { PriceTabs } from "./price-tabs";
import { SectionHead } from "./sections";
import { TrackView } from "./track";

export async function Prices({ rates }: { rates: RateTable }) {
  const t = await getTranslations("prices");
  const tc = await getTranslations("currency");
  const locale = (await getLocale()) as Locale;

  const tabs = GROUPS.map((g) => {
    const types = WEBSITE_TYPES.filter((w) => w.group === g.id).sort(
      (a, b) => Number("recommended" in b && b.recommended) - Number("recommended" in a && a.recommended),
    );
    return {
      id: g.id,
      label: g.name[locale],
      count: types.length,
      content: (
        <ul
          className={cn(
            "grid gap-3 sm:grid-cols-2",
            types.length >= 4 && "xl:grid-cols-4",
            types.length === 3 && "lg:grid-cols-3",
          )}
        >
          {types.map((type) => (
            <li key={type.id} className="flex">
              <PriceCard type={type} locale={locale} t={t} />
            </li>
          ))}
        </ul>
      ),
    };
  });

  return (
    <section id="prices" aria-labelledby="prices-title" className="section border-t border-line">
      <TrackView event="viewed_prices" />
      <div className="container-page">
        <SectionHead
          id="prices-title"
          eyebrow={t("eyebrow")}
          title={t("title")}
          intro={t("intro")}
          aside={<CurrencyPicker label={tc("label")} locale={locale} className="w-full sm:w-64" />}
        />

        <PriceTabs tabs={tabs} defaultTab="business" label={t("groupsLabel")} />

        <div className="mt-[clamp(48px,7vw,88px)] grid gap-x-16 gap-y-6 xl:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
          <div className="flex flex-col gap-3">
            <h3 className="text-3xl font-light">{t("extrasTitle")}</h3>
            <p className="max-w-[40ch] text-sm leading-relaxed text-ink-3">{t("extrasIntro")}</p>
          </div>
          <ul className="grid border-t border-line sm:grid-cols-2 sm:gap-x-10">
            {ADDONS.map((a) => (
              <li
                key={a.id}
                className="flex min-h-14 items-center justify-between gap-3 border-b border-line py-3"
              >
                <span className="flex items-center gap-1">
                  <span>{a.name[locale]}</span>
                  <Toggletip label={t("whatIs", { name: a.name[locale] })}>{a.help[locale]}</Toggletip>
                </span>
                <span className="num shrink-0 text-end font-medium">
                  {formatUsd(a.price * 100, locale)}
                  <InlineLocal cents={a.price * 100} />
                </span>
              </li>
            ))}
            <li className="flex min-h-14 items-center justify-between gap-3 border-b border-line py-3">
              <span>{t("extraPage")}</span>
              <span className="num shrink-0 font-medium">
                {t("each", { price: formatUsd(EXTRA_PAGE_PRICE * 100, locale) })}
              </span>
            </li>
            <li className="flex min-h-14 items-center justify-between gap-3 border-b border-line py-3">
              <span className="flex items-center gap-1">
                <span>{CARE_PLAN.name[locale]}</span>
                <Toggletip label={t("whatIs", { name: CARE_PLAN.name[locale] })}>
                  {CARE_PLAN.help[locale]} {t("careNote")}
                </Toggletip>
              </span>
              <span className="num shrink-0 font-medium">
                {t("perMonth", { price: formatUsd(CARE_PLAN.monthly * 100, locale) })}
              </span>
            </li>
          </ul>
        </div>

        <div className="mt-10 flex flex-col gap-1 text-sm text-ink-3">
          <p>{t("currencyNote")}</p>
          {rates.source === "fallback" ? (
            <p>{t("ratesFallback", { date: FALLBACK_RATES_DATE })}</p>
          ) : (
            <p>
              {t("ratesBy")}{" "}
              <a
                href="https://www.exchangerate-api.com"
                className="underline underline-offset-2 hover:text-ink"
                rel="noopener"
              >
                Exchange Rate API
              </a>{" "}
              · {rates.date}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function PriceCard({
  type,
  locale,
  t,
}: {
  type: WebsiteTypeDef;
  locale: Locale;
  t: Awaited<ReturnType<typeof getTranslations<"prices">>>;
}) {
  const featured = Boolean(type.recommended);
  const muted = featured ? "text-on-deep-2" : "text-ink-2";
  return (
    <article
      aria-labelledby={`type-${type.id}`}
      className={cn(
        "spot flex w-full flex-col rounded-2xl border p-7",
        featured
          ? "border-deep bg-deep text-on-deep shadow-2 ring-1 ring-[color:var(--featured-ring)]"
          : "border-line bg-surface transition-colors duration-300 hover:border-ink/20",
      )}
    >
      {/* Every card keeps a label row, so names, prices and lists line up across the row. */}
      <p className={cn("mono mb-4 flex min-h-6 items-center", featured ? "text-on-deep-2" : "text-ink-3")}>
        {featured ? (
          <Badge tone="accent" className="bg-accent font-sans text-accent-ink tracking-normal normal-case">
            {t("recommended")}
          </Badge>
        ) : (
          (GROUPS.find((g) => g.id === type.group)?.name[locale] ?? "")
        )}
      </p>
      <h3 id={`type-${type.id}`} className="text-2xl font-light leading-tight">
        {type.name[locale]}
      </h3>
      <p className={cn("mt-2 text-sm leading-relaxed lg:min-h-[3lh]", muted)}>{type.description[locale]}</p>
      <p className="mt-7 flex flex-wrap items-baseline gap-x-2">
        <span className={cn("mono", featured ? "text-on-deep-2" : "text-ink-3")}>{t("from")}</span>
        <span className="num font-display text-[3.25rem] font-light leading-none tracking-tight">
          {formatUsd(type.price * 100, locale)}
        </span>
      </p>
      <LocalPrice cents={type.price * 100} className={cn("mt-2", featured && "text-on-deep-2")} />
      <ul
        className={cn(
          "mb-8 mt-6 flex flex-1 flex-col gap-3 text-sm",
          featured ? "text-on-deep" : "text-ink-2",
        )}
      >
        {type.features.map((f) => (
          <li key={f.en} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className={cn("mt-2 size-1 shrink-0 rounded-full", featured ? "bg-on-deep/50" : "bg-ink/35")}
            />
            {f[locale]}
          </li>
        ))}
      </ul>
      <p className={cn("mono mb-4 flex items-center gap-2", featured ? "text-on-deep-2" : "text-ink-3")}>
        <ClockIcon size={15} className="shrink-0" />
        {t("days", { days: type.days })}
      </p>
      <Link
        href={{ pathname: "/order/extras", query: { type: type.id } }}
        aria-label={t("chooseLabel", { name: type.name[locale] })}
        className={cn(
          "caps inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 text-[0.8125rem] font-medium transition-[opacity,border-color,color] duration-300",
          featured
            ? "bg-on-deep text-[#111] hover:opacity-90"
            : "border border-line text-ink-2 hover:border-ink/30 hover:text-ink",
        )}
      >
        <RollText>{t("choose")}</RollText>
      </Link>
    </article>
  );
}
