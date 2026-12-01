"use client";

import { useEffect, useState } from "react";
import { CloseIcon } from "@/components/ui/icons";
import { Link, usePathname } from "@/i18n/navigation";

const KEY = "ar-suggest-dismissed";

/** On English pages, offers Arabic to visitors whose browser prefers it. No redirect, no cookie. */
export function ArSuggest({ text, cta, dismiss }: { text: string; cta: string; dismiss: string }) {
  const [show, setShow] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    try {
      if (localStorage.getItem(KEY)) return;
    } catch {
      // ignore
    }
    if ((navigator.languages ?? [navigator.language]).some((l) => l.toLowerCase().startsWith("ar")))
      setShow(true);
  }, []);
  if (!show) return null;
  return (
    <div lang="ar" dir="rtl" className="bg-accent text-accent-ink">
      <div className="container-page flex min-h-11 items-center justify-between gap-3 py-1 font-arabic text-sm">
        <p>
          {text}{" "}
          <Link href={pathname} locale="ar" className="font-semibold underline underline-offset-4">
            {cta}
          </Link>
        </p>
        <button
          type="button"
          aria-label={dismiss}
          className="grid size-11 place-items-center"
          onClick={() => {
            setShow(false);
            try {
              localStorage.setItem(KEY, "1");
            } catch {
              // ignore
            }
          }}
        >
          <CloseIcon size={18} />
        </button>
      </div>
    </div>
  );
}
