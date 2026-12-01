/** Plain-text order summary, shared by the order form (copy buttons) and the server (fallback alerts). */
import { ADDONS, CARE_PLAN, WEBSITE_TYPES } from "@/config/pricing";
import { formatUsd } from "./money";
import type { Channel } from "./order-input";
import type { Quote } from "./pricing";

export interface Details {
  business: string;
  name: string;
  channel: Channel;
  contact: string;
  email: string;
  notes: string;
}

export const emptyDetails: Details = {
  business: "",
  name: "",
  channel: "discord",
  contact: "",
  email: "",
  notes: "",
};

/* ---------- Plain-text summary for Discord or email ---------- */

export function orderSummaryText(q: Quote, d: Details, ref?: string): string {
  const lines: string[] = [];
  lines.push(ref ? `Order ${ref}` : "Order request", "");
  const type = WEBSITE_TYPES.find((t) => t.id === q.type.id);
  lines.push(`Website: ${type?.name.en ?? q.type.id} (${formatUsd(q.type.price * 100)})`);
  for (const l of q.lines) {
    if (l.kind === "addon") {
      const a = ADDONS.find((x) => x.id === l.code);
      lines.push(
        `${l.included ? "Included" : "+"} ${a?.name.en ?? l.code}${l.included ? "" : ` (${formatUsd(l.totalCents)})`}`,
      );
    }
    if (l.kind === "extra_page")
      lines.push(`+ ${l.quantity} extra page${l.quantity > 1 ? "s" : ""} (${formatUsd(l.totalCents)})`);
  }
  lines.push(
    "",
    `Total: ${formatUsd(q.totalCents)} USD`,
    `Deposit after approval: ${formatUsd(q.depositCents)} USD`,
    `Care plan: ${q.carePlan ? `Yes (${formatUsd(CARE_PLAN.monthly * 100)}/month)` : "No"}`,
    `Delivery: about ${q.deliveryDays} days`,
    "",
    `Business: ${d.business.trim()}`,
  );
  if (d.name.trim()) lines.push(`Name: ${d.name.trim()}`);
  lines.push(`Reply on ${d.channel}: ${d.contact.trim()}`);
  if (d.email.trim() && d.channel !== "email") lines.push(`Email: ${d.email.trim()}`);
  if (d.notes.trim()) lines.push("", `Notes: ${d.notes.trim()}`);
  return lines.join("\n");
}
