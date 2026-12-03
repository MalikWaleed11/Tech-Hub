"use client";

import { type CSSProperties, useRef } from "react";
import { ArrowRightIcon, CloseIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";

/** Two lines, the lower one shorter: the reference design's menu mark. */
function MenuMark() {
  return (
    <span aria-hidden="true" className="relative block h-3.5 w-5">
      <span className="absolute start-0 top-0 h-[1.5px] w-5 bg-current" />
      <span className="absolute bottom-0 start-0 h-[1.5px] w-3.5 bg-current" />
    </span>
  );
}

/**
 * Full-screen phone menu on the native <dialog> element: the browser handles focus trapping and Escape.
 * It wipes down and the links rise one after another (CSS only, still for reduced motion).
 */
export function MobileMenu({
  links,
  labels,
}: {
  links: { href: string; label: string; n: string }[];
  labels: { menu: string; close: string; order: string };
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();
  return (
    <>
      <button
        type="button"
        className="grid size-11 place-items-center rounded-full text-ink hover:bg-ink/[0.05] lg:hidden"
        aria-label={labels.menu}
        aria-haspopup="dialog"
        onClick={() => ref.current?.showModal()}
      >
        <MenuMark />
      </button>
      <dialog
        ref={ref}
        aria-label={labels.menu}
        onKeyDown={(e) => {
          if (e.key === "Escape") close();
        }}
        className="menu-dialog m-0 h-dvh max-h-none w-full max-w-none bg-bg p-0 text-ink"
      >
        <div className="container-page flex h-full flex-col pb-8 safe-bottom">
          <div className="flex h-[var(--header-h)] items-center justify-between">
            <span className="eyebrow self-center">{labels.menu}</span>
            <button
              type="button"
              className="-me-2 grid size-11 place-items-center rounded-full hover:bg-ink/[0.05]"
              aria-label={labels.close}
              onClick={close}
            >
              <CloseIcon size={22} />
            </button>
          </div>
          <nav className="mt-6 flex flex-col gap-4">
            {links.map((l, i) => (
              <div key={l.href} className="overflow-hidden">
                <a
                  href={l.href}
                  onClick={close}
                  style={{ "--i": i } as CSSProperties}
                  className="menu-link flex min-h-14 items-baseline gap-3 font-display text-4xl font-light tracking-tight transition-colors hover:text-ink-3"
                >
                  <span aria-hidden="true" className="font-mono text-xs text-ink-3">
                    {l.n}
                  </span>
                  {l.label}
                </a>
              </div>
            ))}
          </nav>
          <Link
            href="/order/website"
            onClick={close}
            className="mt-auto flex min-h-14 items-center justify-center gap-2 rounded-full bg-ink text-lg font-medium text-bg"
          >
            {labels.order}
            <ArrowRightIcon size={18} className="flip-rtl" />
          </Link>
        </div>
      </dialog>
    </>
  );
}
