"use client";

import { useRouter } from "next/navigation";
import { Dialog as RDialog } from "radix-ui";
import { useEffect, useState, useTransition } from "react";
import { searchAction } from "@/app/admin/actions";
import { SearchIcon } from "@/components/ui/icons";
import { StatusPill } from "@/components/ui/status-pill";
import { STATUS_LABEL } from "./labels";

type Result = Awaited<ReturnType<typeof searchAction>>[number];

/** ⌘K quick search: jump to any order by reference, business or contact, or to any admin page. */
export function CommandPalette({
  open,
  onOpenChange,
  nav,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  nav: { href: string; label: string; key: string }[];
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [index, setIndex] = useState(0);
  const [, start] = useTransition();

  useEffect(() => {
    if (!open) {
      setQ("");
      setResults([]);
      setIndex(0);
    }
  }, [open]);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setResults([]);
      return;
    }
    const t = setTimeout(() => start(async () => setResults(await searchAction(term))), 150);
    return () => clearTimeout(t);
  }, [q]);

  const pages = nav.filter((n) => n.label.toLowerCase().includes(q.trim().toLowerCase()));
  const items = [
    ...results.map((r) => ({
      id: r.id,
      href: `/admin/orders/${r.id}`,
      title: `${r.ref} · ${r.business}`,
      status: r.status,
    })),
    ...pages.map((p) => ({ id: p.href, href: p.href, title: p.label, hint: `g ${p.key}` })),
  ];

  const go = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };

  return (
    <RDialog.Root open={open} onOpenChange={onOpenChange}>
      <RDialog.Portal>
        <RDialog.Overlay className="fixed inset-0 z-40 bg-[rgb(10_10_9/0.5)] data-[state=open]:animate-fade-in" />
        <RDialog.Content className="fixed inset-x-3 top-[12vh] z-50 mx-auto max-w-xl overflow-hidden rounded-xl border border-line bg-raised shadow-3 data-[state=open]:animate-pop-in">
          <RDialog.Title className="sr-only">Search</RDialog.Title>
          <RDialog.Description className="sr-only">
            Search orders or jump to a page. Use the arrow keys and Enter.
          </RDialog.Description>
          <div className="flex items-center gap-3 border-b border-line px-4">
            <SearchIcon size={18} className="text-ink-3" />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setIndex(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setIndex((i) => Math.min(i + 1, items.length - 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setIndex((i) => Math.max(i - 1, 0));
                } else if (e.key === "Enter" && items[index]) {
                  go(items[index].href);
                }
              }}
              placeholder="Order ref, business, contact, or a page…"
              aria-label="Search"
              aria-controls="palette-results"
              aria-activedescendant={items[index] ? `pal-${index}` : undefined}
              className="min-h-14 flex-1 bg-transparent text-base outline-none placeholder:text-ink-3"
            />
          </div>
          <div
            id="palette-results"
            role="listbox"
            aria-label="Results"
            className="max-h-80 overflow-y-auto p-2"
          >
            {items.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-ink-3">No matches.</p>
            ) : null}
            {items.map((it, i) => (
              <div
                key={it.id}
                id={`pal-${i}`}
                role="option"
                tabIndex={-1}
                aria-selected={i === index}
                onMouseEnter={() => setIndex(i)}
                onClick={() => go(it.href)}
                onKeyDown={() => {}}
                className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-md px-3 text-sm aria-selected:bg-accent-soft"
              >
                <span className="truncate">{it.title}</span>
                {"status" in it && it.status ? (
                  <StatusPill status={it.status} label={STATUS_LABEL[it.status]} />
                ) : "hint" in it ? (
                  <kbd className="text-xs text-ink-3">{it.hint}</kbd>
                ) : null}
              </div>
            ))}
          </div>
        </RDialog.Content>
      </RDialog.Portal>
    </RDialog.Root>
  );
}
