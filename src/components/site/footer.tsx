import { getLocale, getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";
import { SITE } from "@/config/site";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { LangSwitch } from "./lang-switch";
import { Wordmark } from "./logo";
import { ThemeSelect } from "./theme";

export async function SiteFooter() {
  const t = await getTranslations("footer");
  const tn = await getTranslations("nav");
  const tc = await getTranslations("common");
  const locale = (await getLocale()) as Locale;
  // Section links stay in the visitor's language: /#prices on the English site, /ar#prices on the Arabic one.
  const home = locale === "ar" ? "/ar" : "/";
  const linkClass =
    "inline-flex min-h-11 items-center self-start text-ink-2 transition-colors hover:text-ink md:min-h-9";
  const headClass = "mb-2 font-mono text-[0.6875rem] font-normal uppercase tracking-[0.16em] text-ink-3";
  return (
    <footer className="overflow-hidden border-t border-line">
      <div className="container-page grid gap-12 pb-12 pt-20 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
        <div className="flex flex-col gap-4 lg:col-span-5">
          <Wordmark />
          <p className="max-w-[36ch] text-sm leading-relaxed text-ink-2">{t("tagline")}</p>
          <p className="flex items-center gap-2 text-sm text-ink-3">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-success" />
            {t("replies", { hours: SITE.reply.hours, days: SITE.reply.days[locale] })}
          </p>
        </div>
        <div className="flex flex-col gap-1 text-sm lg:col-span-3">
          <h2 className={headClass}>{t("contact")}</h2>
          <a className={linkClass} href={SITE.contact.discordUrl} target="_blank" rel="noopener noreferrer">
            {t("discord")}:{" "}
            <span dir="ltr" className="ms-1">
              {SITE.contact.discordUsername}
            </span>
          </a>
          <a
            className={`${linkClass} [overflow-wrap:anywhere]`}
            href={`mailto:${SITE.contact.email}`}
            dir="ltr"
          >
            {SITE.contact.email}
          </a>
        </div>
        <div className="flex flex-col gap-1 text-sm lg:col-span-2">
          <h2 className={headClass}>{t("site")}</h2>
          <a className={linkClass} href={`${home}#prices`}>
            {tn("prices")}
          </a>
          <Link className={linkClass} href="/order/website">
            {tn("order")}
          </Link>
          <a className={linkClass} href={`${home}#mockup`}>
            {t("mockup")}
          </a>
          <a className={linkClass} href={`${home}#faq`}>
            {tn("faq")}
          </a>
        </div>
        <div className="flex flex-col gap-1 text-sm lg:col-span-2">
          <h2 className={headClass}>{t("legal")}</h2>
          <Link className={linkClass} href="/privacy">
            {t("privacy")}
          </Link>
          <Link className={linkClass} href="/terms">
            {t("terms")}
          </Link>
        </div>
      </div>
      <div className="container-page flex flex-col gap-4 border-t border-line py-6 text-sm text-ink-3 sm:flex-row sm:items-center sm:justify-between">
        <p>{t("rights", { year: 2026 })}</p>
        <div className="flex flex-wrap items-center gap-3">
          <ThemeSelect
            labels={{
              label: t("theme"),
              system: t("themeSystem"),
              light: t("themeLight"),
              dark: t("themeDark"),
            }}
          />
          <LangSwitch label={tc("otherLangLabel")} text={tc("otherLang")} className="border border-line" />
        </div>
      </div>
      {/* The name, set very large and cut off by the page edge: the reference design's closing flourish. */}
      <p
        aria-hidden="true"
        dir="ltr"
        // The letter count sets the size, so the whole name fits the width whatever it is.
        style={{ "--wordmark-chars": SITE.name.length } as CSSProperties}
        className="footer-wordmark select-none whitespace-nowrap text-center font-display font-light leading-[0.8] tracking-[-0.06em]"
      >
        {SITE.name}
      </p>
    </footer>
  );
}
