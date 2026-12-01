import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { InfoIcon } from "./icons";

/**
 * "What's this?" explanations with ZERO JavaScript: the browser's built-in popover (works on touch screens,
 * closes with Escape or a tap outside). Where the browser supports CSS anchor positioning it opens next to the
 * button; elsewhere it opens as a small card in the middle of the screen.
 */
export function Toggletip({
  label,
  children,
  id,
  className,
}: {
  label: string;
  children: ReactNode;
  id?: string;
  className?: string;
}) {
  const tipId =
    id ??
    `tip-${label
      .toLowerCase()
      .replace(/[^a-z0-9؀-ۿ]+/g, "-")
      .slice(0, 40)}`;
  return (
    <>
      <button
        type="button"
        popoverTarget={tipId}
        aria-label={label}
        style={{ anchorName: `--${tipId}` } as React.CSSProperties}
        className={cn(
          "-mx-2.5 -my-3 inline-grid size-11 shrink-0 place-items-center rounded-full text-ink-3 transition-colors hover:text-accent-text",
          "focus-visible:outline-3 focus-visible:outline-offset-[-6px] focus-visible:outline-focus",
          className,
        )}
      >
        <InfoIcon size={17} />
      </button>
      <div
        id={tipId}
        popover="auto"
        style={{ positionAnchor: `--${tipId}` } as React.CSSProperties}
        className="toggletip rounded-lg border border-line bg-raised p-4 text-sm leading-relaxed text-ink-2 shadow-2"
      >
        {children}
      </div>
    </>
  );
}
