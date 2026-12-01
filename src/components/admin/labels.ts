import type { OrderStatus } from "@/core/order-status";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  new: "New",
  approved: "Approved",
  deposit_paid: "Deposit paid",
  in_progress: "In progress",
  delivered: "Delivered",
  paid_in_full: "Paid in full",
  declined: "Declined",
  cancelled: "Cancelled",
};

export const fmtDate = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Riyadh",
  }).format(d);
export const fmtDay = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Riyadh" }).format(d);
