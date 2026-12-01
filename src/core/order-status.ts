/**
 * The order lifecycle. This is the single source of truth for which status changes are allowed.
 * The database enforces the same rules with a trigger (see drizzle/ migrations); a test checks they match.
 *
 *   new -> approved -> deposit_paid -> in_progress -> delivered -> paid_in_full
 *   new -> declined
 *   any unfinished status -> cancelled
 */

export const ORDER_STATUSES = [
  "new",
  "approved",
  "deposit_paid",
  "in_progress",
  "delivered",
  "paid_in_full",
  "declined",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const TRANSITIONS: Readonly<Record<OrderStatus, readonly OrderStatus[]>> = {
  new: ["approved", "declined", "cancelled"],
  approved: ["deposit_paid", "cancelled"],
  deposit_paid: ["in_progress", "cancelled"],
  in_progress: ["delivered", "cancelled"],
  delivered: ["paid_in_full", "cancelled"],
  paid_in_full: [],
  declined: [],
  cancelled: [],
};

export const FINAL_STATUSES: readonly OrderStatus[] = ["paid_in_full", "declined", "cancelled"];

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === "string" && (ORDER_STATUSES as readonly string[]).includes(value);
}

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export class IllegalTransitionError extends Error {
  constructor(
    readonly from: OrderStatus,
    readonly to: OrderStatus,
  ) {
    super(`An order cannot go from "${from}" to "${to}".`);
    this.name = "IllegalTransitionError";
  }
}

export function assertTransition(from: OrderStatus, to: OrderStatus): void {
  if (!canTransition(from, to)) throw new IllegalTransitionError(from, to);
}

export function nextStatuses(from: OrderStatus): readonly OrderStatus[] {
  return TRANSITIONS[from];
}

/** Statuses where the owner has something to do. Used for the "Needs me" view. */
export const NEEDS_ATTENTION: readonly OrderStatus[] = ["new", "deposit_paid", "delivered"];

/** Position along the happy path, for timelines. Declined and cancelled return -1. */
export function progressIndex(status: OrderStatus): number {
  return ["new", "approved", "deposit_paid", "in_progress", "delivered", "paid_in_full"].indexOf(status);
}
