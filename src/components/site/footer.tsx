import { getLocale, getTranslations } from "next-intl/server";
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
    "inline-flex min-h-11 items-center self-start text-on-deep-2 transition-colors hover:text-on-deep md:min-h-9";
  return (
    <footer className="bg-deep text-on-deep">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="flex flex-col gap-4">
          <Wordmark />
          <p className="max-w-[34ch] text-sm text-on-deep-2">{t("tagline")}</p>
          <p className="text-sm text-on-deep-2">
            {t("replies", { hours: SITE.reply.hours, days: SITE.reply.days[locale] })}
          </p>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <h2 className="mb-1 font-sans text-sm font-semibold tracking-normal text-on-deep">
            {t("contact")}
          </h2>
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
        <div className="flex flex-col gap-2 text-sm">
          <h2 className="mb-1 font-sans text-sm font-semibold tracking-normal text-on-deep">{t("site")}</h2>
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
        <div className="flex flex-col gap-2 text-sm">
          <h2 className="mb-1 font-sans text-sm font-semibold tracking-normal text-on-deep">{t("legal")}</h2>
          <Link className={linkClass} href="/privacy">
            {t("privacy")}
          </Link>
          <Link className={linkClass} href="/terms">
            {t("terms")}
          </Link>
        </div>
      </div>
      <div className="border-t border-on-deep-line">
        <div className="container-page flex flex-col gap-4 py-6 text-sm text-on-deep-2 sm:flex-row sm:items-center sm:justify-between">
          <p>{t("rights", { year: 2026 })}</p>
          <div className="flex flex-wrap items-center gap-4">
            <ThemeSelect
              labels={{
                label: t("theme"),
                system: t("themeSystem"),
                light: t("themeLight"),
                dark: t("themeDark"),
              }}
            />
            <LangSwitch
              label={tc("otherLangLabel")}
              text={tc("otherLang")}
              className="border border-on-deep-line"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
