"use client";

import { RadioGroup as RRadio } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CheckIcon } from "./icons";

/* ---------- Radio ---------- */

const ARROWS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

/**
 * Arrow keys should move AND select in a radio group (WAI-ARIA pattern). The primitive sometimes only moves
 * focus on the first press, so after any arrow key we select whichever radio now has focus.
 */
export function selectOnArrow(e: React.KeyboardEvent<HTMLElement>) {
  if (!ARROWS.includes(e.key)) return;
  const root = e.currentTarget;
  // The primitive moves focus in a setTimeout; ours is queued after it, so focus has already moved.
  setTimeout(() => {
    const el = document.activeElement as HTMLElement | null;
    if (
      el &&
      root.contains(el) &&
      el.getAttribute("role") === "radio" &&
      el.getAttribute("aria-checked") !== "true"
    ) {
      el.click();
    }
  });
}

export const RadioGroup = ({ className, ...props }: ComponentProps<typeof RRadio.Root>) => (
  <RRadio.Root className={cn("grid gap-2", className)} onKeyDown={selectOnArrow} {...props} />
);

export function Radio({
  label,
  description,
  className,
  id,
  ...props
}: ComponentProps<typeof RRadio.Item> & { label: ReactNode; description?: ReactNode }) {
  return (
    <label
      htmlFor={id}
      className={cn("group flex min-h-11 cursor-pointer items-start gap-3 py-2", className)}
    >
      <RRadio.Item
        id={id}
        {...props}
        className={cn(
          "mt-0.5 grid size-5.5 shrink-0 place-items-center rounded-full border-[1.5px] border-line-strong bg-surface",
          "transition-colors group-hover:border-ink-2 data-[state=checked]:border-accent",
          "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus",
        )}
      >
        <RRadio.Indicator className="size-2.5 animate-pop-in rounded-full bg-accent" />
      </RRadio.Item>
      <span className="flex flex-col gap-0.5">
        <span className="font-medium leading-snug">{label}</span>
        {description ? <span className="text-sm text-ink-3">{description}</span> : null}
      </span>
    </label>
  );
}

/** A large selectable card, used where the choice deserves room (website type, contact channel). */
export function RadioCard({ className, children, ...props }: ComponentProps<typeof RRadio.Item>) {
  return (
    <RRadio.Item
      {...props}
      className={cn(
        "group relative flex w-full flex-col items-start gap-1 rounded-lg border border-line bg-surface p-4 text-start",
        "shadow-1 transition-[border-color,box-shadow,background-color] duration-150 hover:border-line-strong",
        "data-[state=checked]:border-accent data-[state=checked]:shadow-[0_0_0_1px_var(--accent)]",
        "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute end-4 top-4 grid size-5 place-items-center rounded-full border-[1.5px] border-line-strong",
          "group-data-[state=checked]:border-accent group-data-[state=checked]:bg-accent group-data-[state=checked]:text-accent-ink",
        )}
      >
        <CheckIcon size={12} strokeWidth={3} className="opacity-0 group-data-[state=checked]:opacity-100" />
      </span>
      {children}
    </RRadio.Item>
  );
}

/** A compact segmented choice: chips in a row. */
export function ChipGroup({ className, ...props }: ComponentProps<typeof RRadio.Root>) {
  return (
    <RRadio.Root className={cn("flex flex-wrap gap-2", className)} onKeyDown={selectOnArrow} {...props} />
  );
}

export function Chip({ className, children, ...props }: ComponentProps<typeof RRadio.Item>) {
  return (
    <RRadio.Item
      {...props}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-md border border-line-strong bg-surface px-4 font-medium",
        "transition-colors duration-150 hover:border-ink-2",
        "data-[state=checked]:border-ink data-[state=checked]:bg-ink data-[state=checked]:text-bg",
        "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus",
        className,
      )}
    >
      {children}
    </RRadio.Item>
  );
}
