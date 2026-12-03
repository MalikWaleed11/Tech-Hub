"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Animates between numeric values with tabular figures so the layout never jumps.
 * Screen readers get only the final value (the animated digits are hidden from them).
 */
export function AnimatedNumber({
  value,
  format,
  className,
  duration = 280,
  step = 1,
}: {
  value: number;
  format: (n: number) => string;
  className?: string;
  duration?: number;
  /** Intermediate values snap to multiples of this (e.g. 100 cents = whole dollars). */
  step?: number;
}) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    if (prefersReducedMotion() || from.current === value) {
      from.current = value;
      setShown(value);
      return;
    }
    const start = performance.now();
    const a = from.current;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      setShown(Math.round((a + (value - a) * eased) / step) * step);
      if (t < 1) frame.current = requestAnimationFrame(tick);
      else from.current = value;
    };
    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
      from.current = value;
    };
  }, [value, duration, step]);

  return (
    <span className={cn("num", className)}>
      <span aria-hidden="true">{format(shown)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}

/**
 * A price in US dollars with an optional approximate local-currency line.
 * `usd` and `local` are already formatted strings; formatting lives in src/core/money.ts.
 */
export function Price({
  usd,
  local,
  size = "md",
  className,
}: {
  usd: string;
  local?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <span className={cn("inline-flex flex-col", className)}>
      <span
        className={cn(
          "num font-display font-light tracking-tight",
          size === "sm" && "text-lg",
          size === "md" && "text-2xl",
          size === "lg" && "text-3xl",
        )}
      >
        {usd}
      </span>
      {local ? <span className="num text-sm text-ink-3">{local}</span> : null}
    </span>
  );
}
