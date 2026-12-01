"use client";

import { Dialog as RDialog } from "radix-ui";
import { useState } from "react";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";

export function MobileMenu({
  links,
  labels,
}: {
  links: { href: string; label: string }[];
  labels: { menu: string; close: string; order: string };
}) {
  const [open, setOpen] = useState(false);
  return (
    <RDialog.Root open={open} onOpenChange={setOpen}>
      <RDialog.Trigger
        className="grid size-11 place-items-center rounded-md text-on-deep hover:bg-white/10 md:hidden"
        aria-label={labels.menu}
      >
        <MenuIcon size={22} />
      </RDialog.Trigger>
      <RDialog.Portal>
        <RDialog.Overlay className="fixed inset-0 z-40 bg-[rgb(10_10_9/0.6)] data-[state=open]:animate-fade-in" />
        <RDialog.Content className="fixed inset-x-0 top-0 z-50 border-b border-on-deep-line bg-deep px-[var(--gutter)] pb-6 pt-3 text-on-deep data-[state=open]:animate-rise">
          <div className="flex items-center justify-between">
            <RDialog.Title className="font-display text-lg font-bold">{labels.menu}</RDialog.Title>
            <RDialog.Close
              className="grid size-11 place-items-center rounded-md hover:bg-white/10"
              aria-label={labels.close}
            >
              <CloseIcon size={22} />
            </RDialog.Close>
          </div>
          <RDialog.Description className="sr-only">{labels.menu}</RDialog.Description>
          <nav className="mt-2 flex flex-col">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="flex min-h-14 items-center border-b border-on-deep-line font-display text-2xl font-bold"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <Link
            href="/order/website"
            onClick={() => setOpen(false)}
            className="mt-6 flex min-h-14 items-center justify-center rounded-md bg-accent text-lg font-semibold text-accent-ink"
          >
            {labels.order}
          </Link>
        </RDialog.Content>
      </RDialog.Portal>
    </RDialog.Root>
  );
}
