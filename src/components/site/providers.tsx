"use client";

import dynamic from "next/dynamic";
import { Direction } from "radix-ui";
import type { ReactNode } from "react";
import { Spotlight } from "@/components/ui/spotlight";
import { HydrationMark } from "./hydration-mark";

// Toasts are rarely needed on the public site, so their code loads after the page is interactive.
const Toaster = dynamic(() => import("@/components/ui/toaster").then((m) => m.Toaster), { ssr: false });

export function Providers({
  dir,
  closeLabel,
  children,
}: {
  dir: "ltr" | "rtl";
  closeLabel: string;
  children: ReactNode;
}) {
  return (
    <Direction.Provider dir={dir}>
      {children}
      <Toaster closeLabel={closeLabel} />
      <Spotlight />
      <HydrationMark />
    </Direction.Provider>
  );
}
