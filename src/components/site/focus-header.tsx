import { getTranslations } from "next-intl/server";
import { ArrowLeftIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import { LangSwitch } from "./lang-switch";
import { Wordmark } from "./logo";
import { ThemeToggle } from "./theme";

/** A quiet header for the order flow and status pages: no menus competing with the task at hand. */
export async function FocusHeader({ backLabel }: { backLabel?: string }) {
  const t = await getTranslations("common");
  const tn = await getTranslations("nav");
  return (
    <header className="border-b border-line bg-bg">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-bg"
      >
        {t("skip")}
      </a>
      <div className="container-page flex h-[var(--header-h)] items-center justify-between gap-4">
        <Link href="/" aria-label={tn("home")} className="-ms-1 rounded-md px-1 py-2">
          <Wordmark />
        </Link>
        <div className="flex items-center gap-1 text-ink">
          {backLabel ? (
            <Link
              href="/"
              className="hidden min-h-11 items-center gap-1.5 rounded-md px-3 text-sm font-semibold text-ink-2 hover:text-ink sm:inline-flex"
            >
              <ArrowLeftIcon size={16} className="flip-rtl" />
              {backLabel}
            </Link>
          ) : null}
          <LangSwitch label={t("otherLangLabel")} text={t("otherLang")} className="hover:bg-ink/[0.06]" />
          <ThemeToggle
            className="hover:bg-ink/[0.06]"
            labels={{ toDark: t("toDark"), toLight: t("toLight") }}
          />
        </div>
      </div>
    </header>
  );
}
