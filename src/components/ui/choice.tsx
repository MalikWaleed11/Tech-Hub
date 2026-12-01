"use client";

import { Checkbox as RCheckbox, RadioGroup as RRadio, Switch as RSwitch } from "radix-ui";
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

/* ---------- Radio ---------- */

export const RadioGroup = ({ className, ...props }: ComponentProps<typeof RRadio.Root>) => (
  <RRadio.Root className={cn("grid gap-2", className)} {...props} />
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
  return <RRadio.Root className={cn("flex flex-wrap gap-2", className)} {...props} />;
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
