import { after } from "next/server";
import { isKnownCurrency } from "@/config/currencies";
import { orderInputSchema } from "@/core/order-input";
import { orderSummaryText } from "@/core/order-summary";
import { PricingError, quote } from "@/core/pricing";
import { normalizeSelection } from "@/core/selection";
import { checkBot } from "@/server/bot";
import { sha256, statusLinkFor } from "@/server/crypto";
import { env } from "@/server/env";
import { getRates } from "@/server/fx";
import { fieldErrors, json, readJson, sameOrigin } from "@/server/http";
import { log } from "@/server/log";
import { dispatchForOrder } from "@/server/notifications";
import { deliverWithoutDatabase } from "@/server/notifications/fallback";
import { createOrder, IdempotencyConflictError, OrderInputError } from "@/server/orders";
import { allowRequest, clientIp } from "@/server/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * POST /api/orders  — the order form sends its choices and contact details here.
 *
 * The browser never sends prices. This handler validates the input, blocks spam, recomputes the total from
 * src/config/pricing.ts, saves everything in one transaction, then notifies you after replying.
 * If the database is down, the order is sent straight to your Discord and email instead.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req, env().APP_URL)) return json({ error: "forbidden" }, 403);

  const body = await readJson(req);
  if (body === undefined)
    return json({ error: "validation", fields: { form: "Request body is missing or too large." } }, 400);

  const parsed = orderInputSchema.safeParse(body);
  if (!parsed.success) return json({ error: "validation", fields: fieldErrors(parsed.error) }, 400);
  const input = parsed.data;

  const ip = clientIp(req.headers);
  const bot = await checkBot(input.bot, ip);
  if (!bot.ok) {
    log.warn("order blocked as spam", { reason: bot.reason });
    return json({ error: "bot" }, 400);
  }
  if (!(await allowRequest(ip, "orders:10m", 5, 600)) || !(await allowRequest(ip, "orders:1d", 20, 86_400))) {
    return json({ error: "rate_limited" }, 429, { "retry-after": "600" });
  }

  const key = req.headers.get("idempotency-key");
  const idempotency =
    key && /^[A-Za-z0-9-]{8,80}$/.test(key)
      ? { key, requestHash: sha256(JSON.stringify({ ...input, bot: undefined })) }
      : undefined;

  const rates = await getRates();
  const currency = isKnownCurrency(input.currency) ? input.currency : "USD";
  const fx =
    currency === "USD" ? null : { rate: rates.rates[currency], date: rates.date, source: rates.source };

  try {
    const order = await createOrder(
      {
        selection: {
          type: input.selection.type as never,
          addons: input.selection.addons as never[],
          extraPages: input.selection.extraPages,
          carePlan: input.selection.carePlan,
        },
        client: input.client,
        notes: input.notes,
        locale: input.locale,
        displayCurrency: currency,
        fx,
      },
      idempotency,
    );
    if (order.created) {
      log.info("order created", { ref: order.ref, totalCents: order.totalCents });
      // Notify after the response is sent, so the client never waits on Discord or email.
      after(() =>
        dispatchForOrder(order.id).catch((err) =>
          log.error("dispatch after order failed", err, { ref: order.ref }),
        ),
      );
    }
    return json(
      {
        ref: order.ref,
        statusUrl: statusLinkFor(order.id, input.locale),
        totalCents: order.totalCents,
        depositCents: order.depositCents,
        finalCents: order.totalCents - order.depositCents,
        deliveryDays: order.deliveryDays,
      },
      order.created ? 201 : 200,
    );
  } catch (err) {
    if (err instanceof OrderInputError) {
      return json({ error: "validation", fields: { [err.field]: err.message } }, 400);
    }
    if (err instanceof PricingError)
      return json({ error: "validation", fields: { selection: err.message } }, 400);
    if (err instanceof IdempotencyConflictError) return json({ error: "conflict" }, 409);

    // Anything else is a database or server failure. The order must still reach the owner.
    log.error("order could not be saved", err);
    const q = quote(normalizeSelection(input.selection as never));
    const summary = orderSummaryText(q, {
      business: input.client.business,
      name: input.client.name,
      channel: input.client.channel,
      contact: input.client.contact,
      email: input.client.email,
      notes: input.notes,
    });
    const ref = await deliverWithoutDatabase(
      "order",
      { ...input, bot: undefined, displayCurrency: currency, fx },
      summary,
    );
    if (ref) {
      return json(
        {
          fallback: true,
          ref,
          statusUrl: null,
          totalCents: q.totalCents,
          depositCents: q.depositCents,
          finalCents: q.finalCents,
          deliveryDays: q.deliveryDays,
        },
        202,
      );
    }
    return json({ error: "server" }, 503);
  }
}
