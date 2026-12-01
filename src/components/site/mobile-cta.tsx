"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

/**
 * A slim "Start your order" bar on phones. Appears once the hero is scrolled past, hides when a form
 * field is focused (so it never sits on top of the keyboard) and near the end of the page where the
 * closing call to action is already visible. A spacer stops it from covering the last content.
 */
export function MobileCta({ label, from }: { label: string; from: string }) {
  const [pastHero, setPastHero] = useState(false);
  const [nearEnd, setNearEnd] = useState(false);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const hero = document.querySelector("#hero-title")?.closest("section");
    const end = document.querySelector("#mockup, footer");
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === hero) setPastHero(!e.isIntersecting && e.boundingClientRect.top < 0);
        if (e.target === end) setNearEnd(e.isIntersecting || e.boundingClientRect.top < 0);
      }
    });
    if (hero) io.observe(hero);
    if (end) io.observe(end);
    const onFocus = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      setTyping(el.matches("input, textarea, select, [contenteditable]"));
    };
    const onBlur = () => setTyping(false);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", onBlur);
    return () => {
      io.disconnect();
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", onBlur);
    };
  }, []);

  const visible = pastHero && !nearEnd && !typing;
  return (
    <>
      <div aria-hidden="true" className="h-20 md:hidden" />
      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 px-4 pt-3 backdrop-blur-md transition-[transform,visibility] duration-300 ease-out md:hidden safe-bottom",
          // Hidden means hidden: off-screen and invisible, so it is never a tap target or read out.
          visible ? "translate-y-0" : "pointer-events-none invisible translate-y-full",
        )}
        aria-hidden={!visible}
      >
        <div className="flex items-center gap-3">
          <p className="num flex-1 text-sm text-ink-2">{from}</p>
          <Link
            href="/order/website"
            tabIndex={visible ? 0 : -1}
            className="inline-flex min-h-12 flex-[1.6] items-center justify-center rounded-md bg-accent px-5 font-semibold text-accent-ink"
          >
            {label}
          </Link>
        </div>
      </div>
    </>
  );
}
