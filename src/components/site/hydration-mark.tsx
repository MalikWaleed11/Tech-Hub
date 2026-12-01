"use client";

import { useEffect } from "react";

/** Marks the page as interactive (html[data-hydrated]). Automated tests wait for it before scanning the page. */
export function HydrationMark() {
  useEffect(() => {
    document.documentElement.dataset.hydrated = "1";
  }, []);
  return null;
}
