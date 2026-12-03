"use client";

import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

/** Links to the same page in the other language. */
export function LangSwitch({ label, text, className }: { label: string; text: string; className?: string }) {
  const locale = useLocale();
  const pathname = usePathname();
  const other = locale === "ar" ? "en" : "ar";
  return (
    <Link
      href={pathname}
      locale={other}
      hrefLang={other}
      lang={other}
      aria-label={label}
      className={cn(
        "inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-ink-2 transition-colors hover:bg-ink/[0.05] hover:text-ink",
        other === "ar" ? "font-arabic" : "font-sans",
        className,
      )}
    >
      {text}
    </Link>
  );
}
