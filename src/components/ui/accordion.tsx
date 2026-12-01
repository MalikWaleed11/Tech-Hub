"use client";

import { Accordion as RAccordion } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { PlusIcon } from "./icons";

/* ---------- Accordion ---------- */

export const Accordion = ({ className, ...props }: ComponentProps<typeof RAccordion.Root>) => (
  <RAccordion.Root className={cn("flex flex-col", className)} {...props} />
);

export function AccordionItem({
  value,
  title,
  children,
  className,
  headingLevel = 3,
}: {
  value: string;
  title: ReactNode;
  children: ReactNode;
  className?: string;
  headingLevel?: 2 | 3 | 4;
}) {
  const Heading = `h${headingLevel}` as "h3";
  return (
    <RAccordion.Item value={value} className={cn("border-b border-line", className)}>
      <RAccordion.Header asChild>
        <Heading className="m-0">
          <RAccordion.Trigger
            className={cn(
              "group flex min-h-16 w-full items-center justify-between gap-6 py-5 text-start font-display text-lg font-semibold",
              "transition-colors hover:text-accent-text",
              "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus",
            )}
          >
            <span>{title}</span>
            <span
              aria-hidden="true"
              className="grid size-8 shrink-0 place-items-center rounded-full border border-line transition-[transform,background-color,border-color] duration-200 ease-out group-hover:border-line-strong group-data-[state=open]:rotate-45 group-data-[state=open]:border-ink group-data-[state=open]:bg-ink group-data-[state=open]:text-bg"
            >
              <PlusIcon size={16} strokeWidth={2} />
            </span>
          </RAccordion.Trigger>
        </Heading>
      </RAccordion.Header>
      <RAccordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
        <div className="max-w-[68ch] pb-6 text-ink-2">{children}</div>
      </RAccordion.Content>
    </RAccordion.Item>
  );
}
