"use client";

import { Checkbox as RCheckbox } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CheckIcon, LockIcon } from "./icons";

/* ---------- Checkbox ---------- */

export interface CheckboxProps extends Omit<ComponentProps<typeof RCheckbox.Root>, "children"> {
  label: ReactNode;
  description?: ReactNode;
  /** Right-aligned text, e.g. a price. */
  aside?: ReactNode;
  /** Shown as checked and locked, e.g. an add-on that is already included. */
  locked?: boolean;
  lockedLabel?: string;
}

export function Checkbox({
  label,
  description,
  aside,
  locked,
  lockedLabel,
  className,
  id,
  ...props
}: CheckboxProps) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "group flex min-h-11 cursor-pointer items-start gap-3 rounded-md py-2.5",
        locked && "cursor-default",
        className,
      )}
    >
      <RCheckbox.Root
        id={id}
        {...props}
        checked={locked ? true : props.checked}
        disabled={locked || props.disabled}
        className={cn(
          "mt-0.5 grid size-5.5 shrink-0 place-items-center rounded-xs border-[1.5px] border-line-strong bg-surface",
          "transition-colors duration-150 group-hover:border-ink-2",
          "data-[state=checked]:border-accent data-[state=checked]:bg-accent data-[state=checked]:text-accent-ink",
          "disabled:opacity-100 data-[disabled]:data-[state=checked]:border-ink-3 data-[disabled]:data-[state=checked]:bg-ink-3",
          "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus",
        )}
      >
        <RCheckbox.Indicator className="animate-pop-in">
          {locked ? <LockIcon size={13} strokeWidth={2.4} /> : <CheckIcon size={15} strokeWidth={2.6} />}
        </RCheckbox.Indicator>
      </RCheckbox.Root>
      <span className="flex flex-1 flex-col gap-0.5">
        <span className={cn("font-medium leading-snug", locked && "text-ink-2")}>{label}</span>
        {description ? <span className="text-sm text-ink-3">{description}</span> : null}
      </span>
      {locked && lockedLabel ? (
        <span className="mt-0.5 shrink-0 text-sm font-semibold text-success">{lockedLabel}</span>
      ) : aside ? (
        <span className="num mt-0.5 shrink-0 text-sm font-medium text-ink-2">{aside}</span>
      ) : null}
    </label>
  );
}
