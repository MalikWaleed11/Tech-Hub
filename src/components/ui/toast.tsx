"use client";

import { Toast as RToast } from "radix-ui";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { AlertIcon, CheckIcon, CloseIcon, InfoIcon } from "./icons";

export interface ToastInput {
  title: string;
  description?: string;
  tone?: "neutral" | "success" | "danger";
  /** A button inside the toast, e.g. Undo. */
  action?: { label: string; onClick: () => void };
  /** Milliseconds before it closes on its own. */
  duration?: number;
  /** Called when the toast closes without its action being used. */
  onExpire?: () => void;
}

type Item = ToastInput & { id: number; open: boolean; acted?: boolean };
type Listener = (items: Item[]) => void;

let items: Item[] = [];
let nextId = 1;
const listeners = new Set<Listener>();
const emit = () => {
  for (const l of listeners) l(items);
};

/** Show a toast from anywhere in client code. Returns a function that closes it. */
export function toast(input: ToastInput): () => void {
  const id = nextId++;
  items = [...items, { ...input, id, open: true }].slice(-4);
  emit();
  return () => close(id);
}

function close(id: number, acted = false) {
  items = items.map((t) => (t.id === id ? { ...t, open: false, acted: t.acted || acted } : t));
  emit();
  setTimeout(() => {
    items = items.filter((t) => t.id !== id);
    emit();
  }, 300);
}

/** Mount once near the root of the app. */
export function Toaster({ closeLabel = "Dismiss" }: { closeLabel?: string }) {
  const [list, setList] = useState<Item[]>(items);
  useEffect(() => {
    listeners.add(setList);
    return () => {
      listeners.delete(setList);
    };
  }, []);

  return (
    <RToast.Provider swipeDirection="down" duration={5000}>
      {list.map((t) => {
        const Icon = t.tone === "success" ? CheckIcon : t.tone === "danger" ? AlertIcon : InfoIcon;
        return (
          <RToast.Root
            key={t.id}
            open={t.open}
            duration={t.duration}
            type={t.tone === "danger" ? "foreground" : "background"}
            onOpenChange={(open) => {
              if (!open) {
                if (!t.acted) t.onExpire?.();
                close(t.id);
              }
            }}
            className={cn(
              "flex items-start gap-3 rounded-lg border border-line bg-raised p-4 text-ink shadow-3",
              "data-[state=open]:animate-rise data-[state=closed]:animate-fade-in data-[state=closed]:[animation-direction:reverse]",
              "data-[swipe=move]:translate-y-[var(--radix-toast-swipe-move-y)] data-[swipe=end]:animate-sheet-down",
            )}
          >
            <span
              className={cn(
                "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full",
                t.tone === "success" && "bg-success-soft text-success",
                t.tone === "danger" && "bg-danger-soft text-danger",
                (!t.tone || t.tone === "neutral") && "bg-accent-soft text-accent-text",
              )}
            >
              <Icon size={15} strokeWidth={2.2} />
            </span>
            <div className="flex flex-1 flex-col gap-0.5">
              <RToast.Title className="font-semibold leading-snug">{t.title}</RToast.Title>
              {t.description ? (
                <RToast.Description className="text-sm text-ink-2">{t.description}</RToast.Description>
              ) : null}
            </div>
            {t.action ? (
              <RToast.Action
                altText={t.action.label}
                onClick={() => {
                  t.action?.onClick();
                  close(t.id, true);
                }}
                className="-my-1 min-h-10 shrink-0 rounded-md px-3 text-sm font-semibold text-accent-text hover:bg-accent-soft"
              >
                {t.action.label}
              </RToast.Action>
            ) : null}
            <RToast.Close
              aria-label={closeLabel}
              className="-me-2 -mt-2 grid size-10 shrink-0 place-items-center rounded-md text-ink-3 hover:text-ink"
            >
              <CloseIcon size={16} />
            </RToast.Close>
          </RToast.Root>
        );
      })}
      <RToast.Viewport className="fixed inset-x-0 bottom-0 z-[60] mx-auto flex w-full max-w-md flex-col gap-2 p-4 outline-none sm:end-4 sm:start-auto sm:mx-0" />
    </RToast.Provider>
  );
}
