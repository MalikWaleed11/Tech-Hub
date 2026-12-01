"use client";

import { Tooltip as RTooltip } from "radix-ui";
import type { ReactNode } from "react";

/* ---------- Tooltip (hover and keyboard focus) ---------- */

export const TooltipProvider = RTooltip.Provider;

export function Tooltip({ content, children }: { content: ReactNode; children: ReactNode }) {
  return (
    <RTooltip.Root>
      <RTooltip.Trigger asChild>{children}</RTooltip.Trigger>
      <RTooltip.Portal>
        <RTooltip.Content
          sideOffset={6}
          className="z-[70] max-w-64 rounded-md bg-ink px-3 py-2 text-sm text-bg shadow-2 data-[state=delayed-open]:animate-pop-in"
        >
          {content}
          <RTooltip.Arrow className="fill-ink" />
        </RTooltip.Content>
      </RTooltip.Portal>
    </RTooltip.Root>
  );
}
