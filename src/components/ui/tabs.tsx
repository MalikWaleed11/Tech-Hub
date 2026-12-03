"use client";

import { Tabs as RTabs } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/* ---------- Tabs ---------- */

export const Tabs = RTabs.Root;

/** Segmented tabs: a pill track with the active tab raised. Scrolls sideways on narrow screens. */
export function TabsList({ className, ...props }: ComponentProps<typeof RTabs.List>) {
  return (
    <RTabs.List
      className={cn(
        "inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-ink/[0.045] p-1 [scrollbar-width:none]",
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof RTabs.Trigger>) {
  return (
    <RTabs.Trigger
      className={cn(
        "min-h-11 shrink-0 rounded-full px-5 text-sm font-medium text-ink-2 transition-[background-color,color,box-shadow] duration-200",
        "hover:text-ink data-[state=active]:bg-surface data-[state=active]:text-ink data-[state=active]:shadow-1",
        "focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-focus",
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }: ComponentProps<typeof RTabs.Content>) {
  return (
    <RTabs.Content
      className={cn("animate-fade-in focus-visible:outline-3 focus-visible:outline-focus", className)}
      {...props}
    />
  );
}
