import { getLocale, getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";
import { buttonClass } from "@/components/ui/button";
import { ArrowRightIcon } from "@/components/ui/icons";
import { RollText } from "@/components/ui/roll-text";
import { WEBSITE_TYPES } from "@/config/pricing";
import { SITE } from "@/config/site";
import { formatUsd } from "@/core/money";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { BrowserFrame, EmberDesktop, EmberMobile, PhoneFrame } from "./concept-sites";

/** Each word blurs in, flashes the brand gradient and settles to ink (CSS only; still for reduced motion). */
function RevealHeadline({ lines, id, className }: { lines: string[]; id: string; className?: string }) {
  let n = 0;
  return (
    <h1 id={id} className={className}>
      {lines.map((line, li) => (
        <span key={line} className="block">
          {line
            .split(" ")
            .filter(Boolean)
            .map((word, wi, words) => {
              const i = n++;
              return (
                // biome-ignore lint/suspicious/noArrayIndexKey: a headline's words never reorder
                <span key={`${li}-${wi}`}>
                  <span className="hero-word" style={{ animationDelay: `${i * 0.08}s` } as CSSProperties}>
                    {word}
                  </span>
                  {wi < words.length - 1 ? " " : null}
                </span>
              );
            })}
        </span>
      ))}
    </h1>
  );
}

/** A soft, slowly turning colour field and a fine dashed ring: the stage the concept site stands on. */
function Orb() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center">
      <div className="orb-rotate absolute aspect-square w-[92%] max-w-[620px] rounded-full opacity-60 blur-[48px] [background:conic-gradient(from_90deg,color-mix(in_oklab,var(--accent)_38%,transparent),color-mix(in_oklab,#7d93ff_26%,transparent),color-mix(in_oklab,var(--ember)_34%,transparent),color-mix(in_oklab,var(--accent)_38%,transparent))] dark:opacity-40" />
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        className="orb-rotate absolute aspect-square w-[104%] max-w-[700px] text-ink/15"
      >
        <circle
          cx="50"
          cy="50"
          r="49.6"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.15"
          strokeDasharray="0.4 1.2"
        />
      </svg>
    </div>
  );
}

export async function Hero() {
  const t = await getTranslations("hero");
  const tc = await getTranslations("common");
  const locale = (await getLocale()) as Locale;
  const from = formatUsd(Math.min(...WEBSITE_TYPES.map((w) => w.price)) * 100, locale);
  // Every figure comes from the site's own settings, so it can never drift from the truth.
  const facts = [
    { value: from, label: t("factPrice") },
    { value: t("factMockupValue", { days: SITE.mockupDays }), label: t("factMockup") },
    {
      value: t("factReplyValue", { hours: SITE.reply.hours }),
      label: t("factReply", { days: SITE.reply.days[locale] }),
    },
  ];
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <div className="container-page pt-[clamp(28px,5vw,64px)]">
        <p className="mb-6 text-base text-ink-3 sm:text-lg">{t("eyebrow")}</p>
        <RevealHeadline
          id="hero-title"
          lines={[t("line1"), t("line2")]}
          className="text-[clamp(2.75rem,1.2rem+5.6vw,5.75rem)] font-light leading-[1.02] tracking-[-0.035em]"
        />
      </div>
      <div className="container-page grid items-center gap-x-12 gap-y-6 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:pt-4">
        <div className="flex flex-col pb-4 lg:pb-16">
          <p className="max-w-[50ch] text-lg leading-relaxed text-ink-2">{t("pitch")}</p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link
              href="/order/website"
              className={buttonClass({ size: "lg", className: "w-full sm:w-auto" })}
            >
              <RollText>{t("cta")}</RollText>
            </Link>
            <a
              href="#mockup"
              className="inline-flex min-h-12 items-center gap-2 px-4 text-base font-medium text-accent-text transition-colors hover:text-ink"
            >
              <RollText>{t("secondary")}</RollText>
              <ArrowRightIcon size={17} className="nudge nudge-x flip-rtl" />
            </a>
          </div>
          <dl className="mt-14 flex flex-wrap items-start gap-x-10 gap-y-7">
            {facts.map((f) => (
              <div key={f.label} className="reveal flex flex-col gap-2">
                <dt className="mono order-2 max-w-[20ch] leading-relaxed text-ink-3">{f.label}</dt>
                <dd className="num order-1 whitespace-nowrap font-display text-3xl font-light tracking-tight sm:text-4xl">
                  {f.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <figure className="relative pb-[6%] pt-[4%]" aria-label={t("sceneLabel")}>
          <Orb />
          {/* The sample site is in English, so the scene keeps its English layout in Arabic too. */}
          <div dir="ltr" aria-hidden="true" className="relative me-[clamp(40px,14%,140px)] ms-0">
            <BrowserFrame
              url="emberandsalt.com"
              className="shadow-3"
              tag={
                <span className="rounded-full bg-[#111] px-[1.2cqw] py-[0.3cqw] font-sans text-[max(10px,1.6cqw)] font-medium text-white">
                  {tc("concept")}
                </span>
              }
            >
              <EmberDesktop compact />
            </BrowserFrame>
          </div>
          <div
            dir="ltr"
            aria-hidden="true"
            className="absolute bottom-0 right-0 w-[clamp(108px,30%,210px)] drop-shadow-[0_30px_40px_rgba(0,0,0,0.3)]"
          >
            <PhoneFrame>
              <EmberMobile />
            </PhoneFrame>
          </div>
        </figure>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-bg to-transparent"
      />
    </section>
  );
}
