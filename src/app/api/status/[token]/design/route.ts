import { after } from "next/server";
import { json } from "@/server/http";
import { log } from "@/server/log";
import { dispatchForOrder } from "@/server/notifications";
import { approveDesign } from "@/server/order-actions";
import { findOrderIdByStatusToken } from "@/server/orders";

export const runtime = "nodejs";

/** The client approves the first design from their status page. */
export async function POST(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const orderId = await findOrderIdByStatusToken((await params).token);
  if (!orderId) return json({ error: "not_found" }, 404);
  try {
    await approveDesign(orderId);
    after(() => dispatchForOrder(orderId).catch((err) => log.error("dispatch design approval failed", err)));
    return json({ ok: true });
  } catch (err) {
    return json({ error: "validation", message: err instanceof Error ? err.message : "" }, 400);
  }
}
