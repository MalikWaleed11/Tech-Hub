import { getTranslations } from "next-intl/server";
import { buttonClass } from "@/components/ui/button";
import { RollText } from "@/components/ui/roll-text";
import { Link } from "@/i18n/navigation";
import { LangSwitch } from "./lang-switch";
import { Wordmark } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { ThemeToggle } from "./theme";

/**
 * See-through over the page at the top; frosted, with a hairline and a thin flowing gradient line, once the
 * page scrolls (pure CSS, driven by the scroll position). On the home page, nav links jump to sections;
 * elsewhere they go back home first.
 */
export async function SiteHeader({ onHome = true }: { onHome?: boolean }) {
  const t = await getTranslations();
  const base = onHome ? "" : "/";
  const links = [
    { href: `${base}#work`, label: t("nav.work") },
    { href: `${base}#prices`, label: t("nav.prices") },
    { href: `${base}#process`, label: t("nav.process") },
    { href: `${base}#faq`, label: t("nav.faq") },
  ].map((l, i) => ({ ...l, n: String(i + 1).padStart(2, "0") }));
  return (
    <header className="site-header sticky top-0 z-30 text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-bg"
      >
        {t("common.skip")}
      </a>
      <div className="container-page flex h-[var(--header-h)] items-center justify-between gap-4">
        <Link href="/" aria-label={t("nav.home")} className="-ms-1 rounded-md px-1 py-2">
          <Wordmark />
        </Link>
        <nav aria-label={t("nav.label")} className="hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="inline-flex min-h-11 items-center gap-1 whitespace-nowrap text-sm text-ink-2 transition-colors hover:text-ink"
            >
              <RollText>{l.label}</RollText>
              <span aria-hidden="true" className="font-mono text-[0.6875rem] text-ink-3">
                ({l.n})
              </span>
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <LangSwitch label={t("common.otherLangLabel")} text={t("common.otherLang")} />
          <ThemeToggle labels={{ toDark: t("common.toDark"), toLight: t("common.toLight") }} />
          <span className="ms-2 hidden sm:block">
            <Link href="/order/website" className={buttonClass({ size: "sm" })}>
              <RollText>{t("nav.order")}</RollText>
            </Link>
          </span>
          <MobileMenu
            links={links}
            labels={{ menu: t("nav.menu"), close: t("common.close"), order: t("nav.order") }}
          />
        </div>
      </div>
      <span aria-hidden="true" className="header-line" />
    </header>
  );
}
