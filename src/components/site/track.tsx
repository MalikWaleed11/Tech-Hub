"use client";

import { useEffect, useRef } from "react";
import { type FunnelEvent, track } from "@/lib/analytics";

/** Records a funnel event once, the first time this spot scrolls into view. */
export function TrackView({ event }: { event: FunnelEvent }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        track(event);
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [event]);
  return <span ref={ref} aria-hidden="true" />;
}
