"use client";

import { Direction } from "radix-ui";
import type { ReactNode } from "react";
import { TooltipProvider } from "@/components/ui/overlay";
import { Toaster } from "@/components/ui/toast";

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
      <TooltipProvider delayDuration={250}>
        {children}
        <Toaster closeLabel={closeLabel} />
      </TooltipProvider>
    </Direction.Provider>
  );
}
