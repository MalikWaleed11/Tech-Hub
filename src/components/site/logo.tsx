import { SITE } from "@/config/site";
import { cn } from "@/lib/cn";

/** The Tech-Hub Launch mark: a page with its top corner turned into a bracket. Drawn on a 24px grid. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-6 shrink-0", className)} aria-hidden="true">
      <rect
        x="2.5"
        y="2.5"
        width="19"
        height="19"
        rx="4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        opacity="0.4"
      />
      <path
        d="M7 15.5V8.25C7 7.56 7.56 7 8.25 7h7.25"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 whitespace-nowrap font-sans text-[1.0625rem] font-semibold tracking-[-0.02em]",
        className,
      )}
    >
      <LogoMark />
      <span dir="ltr">{SITE.name}</span>
    </span>
  );
}
