import type { OrderStatus } from "@/core/order-status";
import { cn } from "@/lib/cn";

const tones: Record<OrderStatus, string> = {
  new: "bg-accent-soft text-accent-text",
  approved: "bg-warning-soft text-warning",
  deposit_paid: "bg-success-soft text-success",
  in_progress: "bg-band text-ink border border-line",
  delivered: "bg-warning-soft text-warning",
  paid_in_full: "bg-success-soft text-success",
  declined: "bg-band text-ink-3 border border-line",
  cancelled: "bg-band text-ink-3 border border-line",
};

const dots: Record<OrderStatus, string> = {
  new: "bg-accent",
  approved: "bg-warning",
  deposit_paid: "bg-success",
  in_progress: "bg-ink-2",
  delivered: "bg-warning",
  paid_in_full: "bg-success",
  declined: "bg-ink-3",
  cancelled: "bg-ink-3",
};

/** Shows an order status. The label is passed in so it can be translated. */
export function StatusPill({
  status,
  label,
  className,
}: {
  status: OrderStatus;
  label: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold",
        tones[status],
        className,
      )}
    >
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", dots[status])} />
      {label}
    </span>
  );
}
