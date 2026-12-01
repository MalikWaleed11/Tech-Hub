import { getLocale, getTranslations } from "next-intl/server";
import { buttonClass } from "@/components/ui/button";
import { Badge } from "@/components/ui/display";
import { CheckIcon, ClockIcon } from "@/components/ui/icons";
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
            "grid gap-4 sm:grid-cols-2",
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
    <section id="prices" aria-labelledby="prices-title" className="section defer-render border-t border-line">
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

        <div className="mt-[clamp(48px,7vw,88px)] grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
          <div className="flex flex-col gap-3">
            <h3 className="text-3xl">{t("extrasTitle")}</h3>
            <p className="max-w-[40ch] text-ink-2">{t("extrasIntro")}</p>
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
                <span className="num shrink-0 text-end font-semibold">
                  {formatUsd(a.price * 100, locale)}
                  <InlineLocal cents={a.price * 100} />
                </span>
              </li>
            ))}
            <li className="flex min-h-14 items-center justify-between gap-3 border-b border-line py-3">
              <span>{t("extraPage")}</span>
              <span className="num shrink-0 font-semibold">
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
              <span className="num shrink-0 font-semibold">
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
        "@container flex w-full flex-col rounded-lg border p-5 sm:p-6",
        featured
          ? "border-deep bg-deep text-on-deep shadow-2 ring-1 ring-[color:var(--featured-ring)]"
          : "border-line bg-surface shadow-1",
      )}
    >
      {/* Narrow cards stack; cards wider than ~21rem put the price beside the name. */}
      <div className="flex flex-col gap-4 @[21rem]:flex-row @[21rem]:items-start @[21rem]:justify-between">
        <div className="flex flex-col gap-1.5">
          {featured ? (
            <Badge tone="accent" className="mb-1 self-start bg-accent text-accent-ink">
              {t("recommended")}
            </Badge>
          ) : null}
          <h3 id={`type-${type.id}`} className="text-xl">
            {type.name[locale]}
          </h3>
          <p className={cn("text-[0.9375rem] lg:min-h-[3lh]", muted)}>{type.description[locale]}</p>
        </div>
        <div className="shrink-0 @[21rem]:text-end">
          <p className={cn("text-sm", featured ? "text-on-deep-2" : "text-ink-3")}>{t("from")}</p>
          <p className="num font-display text-[2.25rem] font-bold leading-none tracking-tight">
            {formatUsd(type.price * 100, locale)}
          </p>
          <LocalPrice cents={type.price * 100} className={cn("mt-1", featured && "text-on-deep-2")} />
        </div>
      </div>
      <ul className="mt-5 flex flex-1 flex-col gap-2 text-[0.9375rem]">
        {type.features.map((f) => (
          <li key={f.en} className="flex items-start gap-2.5">
            <CheckIcon
              size={17}
              strokeWidth={2.4}
              className={cn("mt-0.5 shrink-0", featured ? "text-[#95a5ff]" : "text-accent")}
            />
            {f[locale]}
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-col gap-3 @[21rem]:flex-row @[21rem]:items-center @[21rem]:justify-between">
        <p className={cn("flex items-center gap-2 text-sm font-medium", muted)}>
          <ClockIcon size={17} className="shrink-0" />
          {t("days", { days: type.days })}
        </p>
        <Link
          href={{ pathname: "/order/extras", query: { type: type.id } }}
          aria-label={t("chooseLabel", { name: type.name[locale] })}
          className={buttonClass({
            variant: featured ? "primary" : "secondary",
            className: cn("w-full @[21rem]:w-auto", featured && "shadow-none"),
          })}
        >
          {t("choose")}
        </Link>
      </div>
    </article>
  );
}
