import type { CSSProperties } from "react";

const ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿ]/;

/**
 * On hover each letter rolls up and an identical copy rolls in from below, one after another.
 * Screen readers get the plain text once. Arabic text rolls as one piece, because splitting it into
 * letters would break the joins between them.
 */
export function RollText({ children }: { children: string }) {
  const parts = ARABIC.test(children) ? [children] : Array.from(children);
  return (
    <span className="relative">
      <span className="sr-only">{children}</span>
      <span className="roll" aria-hidden="true">
        {parts.map((ch, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: letters repeat, their position is their identity
          <span key={i} className="roll-ch" data-ch={ch} style={{ "--i": i } as CSSProperties}>
            {ch}
          </span>
        ))}
      </span>
    </span>
  );
}
