import { Slot } from "radix-ui";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { RollText } from "./roll-text";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "inverse" | "inverse-outline" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium select-none " +
  "transition-[background-color,border-color,color,opacity,transform] duration-300 ease-out " +
  "active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-busy:cursor-progress " +
  "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus";

const sizes: Record<ButtonSize, string> = {
  // 44px is the smallest touch target allowed anywhere on the site
  sm: "min-h-11 px-5 text-sm",
  md: "min-h-12 px-6 text-[0.9375rem]",
  lg: "min-h-14 px-8 text-base",
};

const variants: Record<ButtonVariant, string> = {
  // Main actions are ink pills, as in the reference design; blue is kept for links and highlights.
  primary: "bg-ink text-bg hover:opacity-90",
  secondary: "border border-line bg-transparent text-ink hover:border-ink/30",
  ghost: "bg-transparent text-ink hover:bg-ink/[0.05]",
  inverse: "bg-on-deep text-[#111111] hover:bg-white",
  "inverse-outline": "border border-on-deep/30 bg-transparent text-on-deep hover:border-on-deep/70",
  danger: "border border-danger/40 bg-transparent text-danger hover:bg-danger-soft",
};

export function buttonClass({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(base, sizes[size], variants[variant], className);
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Render the child element (e.g. a link) with button styles. */
  asChild?: boolean;
  loading?: boolean;
  children?: ReactNode;
}

export function Button({
  variant,
  size,
  asChild,
  loading,
  className,
  children,
  type,
  disabled,
  ...props
}: ButtonProps) {
  if (asChild) {
    return (
      <Slot.Root className={buttonClass({ variant, size, className })} {...props}>
        {children}
      </Slot.Root>
    );
  }
  return (
    <button
      type={type ?? "button"}
      className={buttonClass({ variant, size, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Spinner /> : null}
      {typeof children === "string" && !loading ? <RollText>{children}</RollText> : children}
    </button>
  );
}

function Spinner() {
  return (
    <svg className="size-4 animate-spin motion-reduce:animate-none" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 00-9-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function IconButton({
  label,
  className,
  children,
  variant = "ghost",
  ...props
}: Omit<ButtonProps, "size" | "aria-label"> & { label: string }) {
  return (
    <Button
      variant={variant}
      aria-label={label}
      className={cn("min-h-11 min-w-11 px-0", className)}
      {...props}
    >
      {children}
    </Button>
  );
}
