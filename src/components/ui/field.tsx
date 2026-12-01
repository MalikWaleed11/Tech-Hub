"use client";

import {
  createContext,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  useContext,
  useId,
} from "react";
import { cn } from "@/lib/cn";
import { AlertIcon, ChevronDownIcon } from "./icons";

interface FieldCtx {
  id: string;
  describedBy?: string;
  invalid: boolean;
  required: boolean;
}
const FieldContext = createContext<FieldCtx | null>(null);

export interface FieldProps {
  label: ReactNode;
  /** Shown under the label, before the control. Keep it short. */
  hint?: ReactNode;
  error?: string | null;
  required?: boolean;
  /** Text shown after the label when the field is optional. */
  optionalLabel?: string;
  id?: string;
  className?: string;
  children: ReactNode;
}

/** Label above the control, then hint, then the control, then the error. Wires up all the aria attributes. */
export function Field({
  label,
  hint,
  error,
  required = false,
  optionalLabel,
  id,
  className,
  children,
}: FieldProps) {
  const auto = useId();
  const fieldId = id ?? auto;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <FieldContext.Provider value={{ id: fieldId, describedBy, invalid: Boolean(error), required }}>
      <div className={cn("flex flex-col gap-2", className)}>
        <label htmlFor={fieldId} className="text-sm font-semibold text-ink">
          {label}
          {!required && optionalLabel ? (
            <span className="ms-1.5 font-normal text-ink-3">{optionalLabel}</span>
          ) : null}
        </label>
        {hint ? (
          <p id={hintId} className="-mt-1 text-sm text-ink-3">
            {hint}
          </p>
        ) : null}
        {children}
        {error ? (
          <p id={errorId} className="flex items-start gap-1.5 text-sm font-medium text-danger">
            <AlertIcon size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </p>
        ) : null}
      </div>
    </FieldContext.Provider>
  );
}

function useFieldProps<T extends { id?: string; "aria-describedby"?: string; required?: boolean }>(props: T) {
  const ctx = useContext(FieldContext);
  return {
    id: props.id ?? ctx?.id,
    "aria-describedby": props["aria-describedby"] ?? ctx?.describedBy,
    "aria-invalid": ctx?.invalid || undefined,
    required: props.required ?? ctx?.required,
  };
}

export const controlClass =
  "w-full rounded-md border border-line-strong bg-surface px-3.5 text-base text-ink " +
  "shadow-[inset_0_1px_1px_rgb(20_20_20/0.04)] transition-[border-color,box-shadow] duration-150 " +
  "placeholder:text-ink-3 hover:border-ink-2 " +
  "focus:border-accent focus:outline-none focus:ring-3 focus:ring-accent/25 " +
  "aria-invalid:border-danger aria-invalid:focus:ring-danger/20 disabled:opacity-60";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  const wired = useFieldProps(props);
  return <input {...props} {...wired} className={cn(controlClass, "min-h-12 py-2.5", className)} />;
}

export function Textarea({ className, rows = 4, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const wired = useFieldProps(props);
  return (
    <textarea
      rows={rows}
      {...props}
      {...wired}
      className={cn(controlClass, "min-h-28 resize-y py-3 leading-relaxed", className)}
    />
  );
}

/**
 * A styled native select. On phones the native picker is faster and more familiar than any custom listbox,
 * and it is fully accessible with no extra JavaScript.
 */
export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  const wired = useFieldProps(props);
  return (
    <div className="relative">
      <select
        {...props}
        {...wired}
        className={cn(controlClass, "min-h-12 cursor-pointer appearance-none py-2.5 pe-10", className)}
      >
        {children}
      </select>
      <ChevronDownIcon
        size={18}
        className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-ink-3"
      />
    </div>
  );
}
