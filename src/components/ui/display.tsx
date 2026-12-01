import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CheckIcon } from "./icons";

/* ---------- Badge ---------- */

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger" | "inverse";

const badgeTones: Record<BadgeTone, string> = {
  neutral: "bg-band text-ink-2 border-line",
  accent: "bg-accent-soft text-accent-text border-transparent",
  success: "bg-success-soft text-success border-transparent",
  warning: "bg-warning-soft text-warning border-transparent",
  danger: "bg-danger-soft text-danger border-transparent",
  inverse: "bg-ink text-bg border-transparent",
};

export function Badge({
  tone = "neutral",
  className,
  children,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm border px-2 py-0.5 text-xs font-semibold",
        badgeTones[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

/* ---------- Card ---------- */

export function Card({
  className,
  interactive,
  ...props
}: HTMLAttributes<HTMLDivElement> & { interactive?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-lg border border-line bg-surface shadow-1 [box-shadow:var(--shadow-1),var(--highlight)]",
        interactive &&
          "transition-[border-color,box-shadow,transform] duration-200 hover:border-line-strong hover:shadow-2",
        className,
      )}
      {...props}
    />
  );
}

/* ---------- Skeleton ---------- */

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden="true" className={cn("skeleton h-4", className)} {...props} />;
}

/* ---------- Empty state ---------- */

export function EmptyState({
  icon,
  title,
  children,
  action,
  className,
}: {
  icon?: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-lg border border-dashed border-line-strong/60 px-6 py-12 text-center",
        className,
      )}
    >
      {icon ? (
        <div className="grid size-12 place-items-center rounded-full bg-band text-ink-2">{icon}</div>
      ) : null}
      <p className="font-display text-lg font-bold">{title}</p>
      {children ? <div className="max-w-sm text-sm text-ink-2">{children}</div> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

/* ---------- Stepper ---------- */

export interface StepperStep {
  key: string;
  label: string;
  href?: string;
}

/**
 * Progress through a multi-step flow. The current step gets aria-current="step".
 * Steps before the current one can be links back; steps after it are plain text.
 */
export function Stepper({
  steps,
  current,
  renderLink,
  label,
  className,
}: {
  steps: StepperStep[];
  current: number;
  renderLink?: (step: StepperStep, children: ReactNode) => ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <nav aria-label={label} className={className}>
      <ol className="flex items-center gap-2">
        {steps.map((step, i) => {
          const done = i < current;
          const active = i === current;
          const content = (
            <span className="flex items-center gap-2">
              <span
                className={cn(
                  "num grid size-7 shrink-0 place-items-center rounded-full border text-xs font-bold transition-colors duration-200",
                  done && "border-ink bg-ink text-bg",
                  active && "border-accent bg-accent text-accent-ink",
                  !done && !active && "border-line-strong text-ink-3",
                )}
              >
                {done ? <CheckIcon size={14} strokeWidth={3} /> : i + 1}
              </span>
              {/* Visible from tablet up; on phones it stays available to screen readers. */}
              <span
                className={cn(
                  "sr-only text-sm font-semibold md:not-sr-only",
                  active ? "text-ink" : done ? "text-ink-2" : "text-ink-3",
                )}
              >
                {step.label}
              </span>
            </span>
          );
          return (
            <li
              key={step.key}
              aria-current={active ? "step" : undefined}
              className={cn("flex items-center gap-2", i < steps.length - 1 && "flex-1")}
            >
              {done && renderLink ? renderLink(step, content) : content}
              {i < steps.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-px flex-1 transition-colors duration-300",
                    done ? "bg-ink" : "bg-line-strong/50",
                  )}
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
