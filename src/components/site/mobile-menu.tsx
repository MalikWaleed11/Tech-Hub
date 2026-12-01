"use client";

import { useRef } from "react";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";

/**
 * Phone menu built on the native <dialog> element: the browser handles focus trapping, Escape and the backdrop,
 * so it costs almost no JavaScript.
 */
export function MobileMenu({
  links,
  labels,
}: {
  links: { href: string; label: string }[];
  labels: { menu: string; close: string; order: string };
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();
  return (
    <>
      <button
        type="button"
        className="grid size-11 place-items-center rounded-md text-on-deep hover:bg-white/10 lg:hidden"
        aria-label={labels.menu}
        aria-haspopup="dialog"
        onClick={() => ref.current?.showModal()}
      >
        <MenuIcon size={22} />
      </button>
      <dialog
        ref={ref}
        aria-label={labels.menu}
        onClick={(e) => {
          // A tap on the backdrop (outside the panel) closes the menu.
          if (e.target === e.currentTarget) close();
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") close();
        }}
        className="menu-dialog m-0 mb-auto w-full max-w-none border-b border-on-deep-line bg-deep px-[var(--gutter)] pb-6 pt-3 text-on-deep open:animate-rise"
      >
        <div className="flex items-center justify-between">
          <p className="font-display text-lg font-bold">{labels.menu}</p>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-md hover:bg-white/10"
            aria-label={labels.close}
            onClick={close}
          >
            <CloseIcon size={22} />
          </button>
        </div>
        <nav className="mt-2 flex flex-col">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={close}
              className="flex min-h-14 items-center border-b border-on-deep-line font-display text-2xl font-bold"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <Link
          href="/order/website"
          onClick={close}
          className="mt-6 flex min-h-14 items-center justify-center rounded-md bg-accent text-lg font-semibold text-accent-ink"
        >
          {labels.order}
        </Link>
      </dialog>
    </>
  );
}
