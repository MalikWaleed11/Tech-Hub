"use client";

import { Dialog as RDialog, Popover as RPopover, Tooltip as RTooltip } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CloseIcon, InfoIcon } from "./icons";

/* ---------- Dialog ---------- */

export const Dialog = RDialog.Root;
export const DialogTrigger = RDialog.Trigger;
export const DialogClose = RDialog.Close;

export function DialogContent({
  title,
  description,
  children,
  className,
  closeLabel = "Close",
}: {
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
  closeLabel?: string;
}) {
  return (
    <RDialog.Portal>
      <RDialog.Overlay className="fixed inset-0 z-40 bg-[rgb(10_10_9/0.55)] backdrop-blur-[2px] data-[state=open]:animate-fade-in" />
      <RDialog.Content
        className={cn(
          "fixed inset-0 z-50 m-auto h-fit max-h-[calc(100dvh-32px)] w-[min(560px,calc(100vw-32px))] overflow-y-auto",
          "rounded-xl border border-line bg-raised p-6 text-ink shadow-3 data-[state=open]:animate-pop-in sm:p-8",
          className,
        )}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <RDialog.Title className="font-display text-xl font-bold">{title}</RDialog.Title>
            {description ? (
              <RDialog.Description className="text-sm text-ink-2">{description}</RDialog.Description>
            ) : (
              <RDialog.Description className="sr-only">{title}</RDialog.Description>
            )}
          </div>
          <RDialog.Close
            aria-label={closeLabel}
            className="-me-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-md text-ink-2 hover:bg-ink/[0.06] hover:text-ink"
          >
            <CloseIcon size={20} />
          </RDialog.Close>
        </div>
        {children}
      </RDialog.Content>
    </RDialog.Portal>
  );
}

/* ---------- Sheet: a bottom sheet on phones, a side panel on larger screens ---------- */

export function SheetContent({
  title,
  description,
  children,
  className,
  closeLabel = "Close",
  side = "bottom",
}: {
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
  closeLabel?: string;
  side?: "bottom" | "end";
}) {
  return (
    <RDialog.Portal>
      <RDialog.Overlay className="fixed inset-0 z-40 bg-[rgb(10_10_9/0.5)] data-[state=open]:animate-fade-in" />
      <RDialog.Content
        className={cn(
          "fixed z-50 flex flex-col bg-raised text-ink shadow-3 outline-none",
          side === "bottom"
            ? "inset-x-0 bottom-0 max-h-[88dvh] rounded-t-2xl border-t border-line data-[state=closed]:animate-sheet-down data-[state=open]:animate-sheet-up"
            : "inset-y-0 end-0 w-[min(440px,100vw)] border-s border-line data-[state=open]:animate-fade-in",
          className,
        )}
      >
        {side === "bottom" ? (
          <div
            aria-hidden="true"
            className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-line-strong/50"
          />
        ) : null}
        <div className="flex items-start justify-between gap-4 px-5 pb-2 pt-4">
          <div className="flex flex-col gap-1">
            <RDialog.Title className="font-display text-lg font-bold">{title}</RDialog.Title>
            {description ? (
              <RDialog.Description className="text-sm text-ink-2">{description}</RDialog.Description>
            ) : (
              <RDialog.Description className="sr-only">{title}</RDialog.Description>
            )}
          </div>
          <RDialog.Close
            aria-label={closeLabel}
            className="-me-2 grid size-11 shrink-0 place-items-center rounded-md text-ink-2 hover:bg-ink/[0.06] hover:text-ink"
          >
            <CloseIcon size={20} />
          </RDialog.Close>
        </div>
        <div className="safe-bottom overflow-y-auto px-5">{children}</div>
      </RDialog.Content>
    </RDialog.Portal>
  );
}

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

/* ---------- Toggletip: "What's this?" explanations that also work on touch screens ---------- */

export function Toggletip({
  label,
  children,
  className,
}: {
  /** Accessible name of the button, e.g. "What is SEO?" */
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <RPopover.Root>
      <RPopover.Trigger
        aria-label={label}
        className={cn(
          "inline-grid size-11 shrink-0 place-items-center rounded-full text-ink-3 transition-colors hover:text-accent-text -my-3 -mx-2.5",
          "focus-visible:outline-3 focus-visible:outline-offset-[-6px] focus-visible:outline-focus",
          className,
        )}
      >
        <InfoIcon size={17} />
      </RPopover.Trigger>
      <RPopover.Portal>
        <RPopover.Content
          sideOffset={4}
          collisionPadding={16}
          className="z-[70] max-w-72 rounded-lg border border-line bg-raised p-4 text-sm leading-relaxed text-ink-2 shadow-2 data-[state=open]:animate-pop-in"
        >
          {children}
          <RPopover.Arrow className="fill-raised" />
        </RPopover.Content>
      </RPopover.Portal>
    </RPopover.Root>
  );
}

export type DialogRootProps = ComponentProps<typeof RDialog.Root>;
