"use client";

import { Switch as RSwitch } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

/* ---------- Switch ---------- */

export function Switch({
  label,
  description,
  className,
  id,
  ...props
}: ComponentProps<typeof RSwitch.Root> & { label: ReactNode; description?: ReactNode }) {
  return (
    <label
      htmlFor={id}
      className={cn("flex min-h-11 cursor-pointer items-start justify-between gap-4 py-2", className)}
    >
      <span className="flex flex-col gap-0.5">
        <span className="font-medium leading-snug">{label}</span>
        {description ? <span className="text-sm text-ink-3">{description}</span> : null}
      </span>
      <RSwitch.Root
        id={id}
        {...props}
        className={cn(
          "relative h-7 w-12 shrink-0 rounded-full bg-line-strong transition-colors duration-200",
          "data-[state=checked]:bg-accent",
          "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus",
        )}
      >
        <RSwitch.Thumb
          className={cn(
            "block size-5.5 translate-x-[3px] rounded-full bg-white shadow-1 transition-transform duration-200 ease-out",
            "data-[state=checked]:translate-x-[23px] rtl:-translate-x-[3px] rtl:data-[state=checked]:-translate-x-[23px]",
          )}
        />
      </RSwitch.Root>
    </label>
  );
}
