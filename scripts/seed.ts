/**
 * Fills a LOCAL database with realistic but clearly fake data, so the admin has something to show.
 * Every name ends in "(sample)", every email is @example.com. Refuses to run against production.
 *
 *   pnpm db:seed           adds sample data
 *   pnpm db:seed --reset   wipes all data first (local only)
 */
import { sql } from "drizzle-orm";
import { closeDb, db } from "@/server/db";
import { notifications } from "@/server/db/schema";
import { createMockupRequest } from "@/server/mockups";
import {
  approveOrder,
  cancelOrder,
  declineOrder,
  markDelivered,
  markDepositPaid,
  markPaidInFull,
  recordCarePayment,
  saveAdminNotes,
  shareDesign,
  startWork,
} from "@/server/order-actions";
import { createOrder, type NewOrder } from "@/server/orders";
import { ensureTestAdmin } from "@/server/test-admin";

if (process.env.VERCEL_ENV || process.env.NODE_ENV === "production") {
  console.error(
    "Refusing to seed: this looks like a deployed environment. Seed data is for local development only.",
  );
  process.exit(1);
}
if (
  /neon\.tech|neon\.build/.test(process.env.DATABASE_URL ?? "") &&
  !process.argv.includes("--i-know-this-is-neon")
) {
  console.error(
    "Refusing to seed a Neon database. Pass --i-know-this-is-neon only for a throwaway dev branch.",
  );
  process.exit(1);
}

const me = { id: "sample-owner", kind: "admin" as const };

type Plan = {
  business: string;
  name: string;
  channel: NewOrder["client"]["channel"];
  contact: string;
  email?: string;
  selection: NewOrder["selection"];
  currency: string;
  rate: string;
  locale: "en" | "ar";
  notes?: string;
  stage:
    | "new"
    | "approved"
    | "deposit_paid"
    | "in_progress"
    | "delivered"
    | "paid_in_full"
    | "declined"
    | "cancelled";
};

const plans: Plan[] = [
  {
    business: "Ember & Salt Grill (sample)",
    name: "Sample Owner A",
    channel: "whatsapp",
    contact: "+966500000001",
    email: "sample.a@example.com",
    selection: { type: "restaurant", addons: ["copy", "gbp"], extraPages: 0, carePlan: true },
    currency: "SAR",
    rate: "3.75",
    locale: "ar",
    notes: "Sample: we open a second branch in March.",
    stage: "new",
  },
  {
    business: "Bright Smile Dental (sample)",
    name: "Sample Owner B",
    channel: "email",
    contact: "sample.b@example.com",
    selection: { type: "booking", addons: ["lang", "seo"], extraPages: 2, carePlan: false },
    currency: "AED",
    rate: "3.6725",
    locale: "en",
    stage: "new",
  },
  {
    business: "Iron Yard Gym (sample)",
    name: "Sample Owner C",
    channel: "discord",
    contact: "sample_gym",
    selection: { type: "business", addons: ["logo", "whatsapp", "rush"], extraPages: 1, carePlan: true },
    currency: "USD",
    rate: "1",
    locale: "en",
    stage: "approved",
  },
  {
    business: "Petal Studio Salon (sample)",
    name: "Sample Owner D",
    channel: "whatsapp",
    contact: "+201000000004",
    selection: { type: "booking", addons: ["social"], extraPages: 0, carePlan: false },
    currency: "EGP",
    rate: "51",
    locale: "ar",
    stage: "deposit_paid",
  },
  {
    business: "Corner Books (sample)",
    name: "Sample Owner E",
    channel: "email",
    contact: "sample.e@example.com",
    selection: { type: "store", addons: ["copy", "seo", "hosting"], extraPages: 0, carePlan: false },
    currency: "GBP",
    rate: "0.74",
    locale: "en",
    stage: "in_progress",
  },
  {
    business: "Nour Bakery (sample)",
    name: "Sample Owner F",
    channel: "discord",
    contact: "sample_bakery",
    email: "sample.f@example.com",
    selection: { type: "landing", addons: ["logo"], extraPages: 0, carePlan: false },
    currency: "SAR",
    rate: "3.75",
    locale: "ar",
    stage: "delivered",
  },
  {
    business: "Atlas Physio (sample)",
    name: "Sample Owner G",
    channel: "email",
    contact: "sample.g@example.com",
    selection: { type: "business", addons: ["copy"], extraPages: 2, carePlan: true },
    currency: "USD",
    rate: "1",
    locale: "en",
    stage: "paid_in_full",
  },
  {
    business: "Sample Wedding (sample)",
    name: "Sample Owner H",
    channel: "whatsapp",
    contact: "+923000000008",
    selection: { type: "event", addons: [], extraPages: 0, carePlan: false },
    currency: "PKR",
    rate: "278",
    locale: "en",
    stage: "paid_in_full",
  },
  {
    business: "Quick Fix Garage (sample)",
    name: "Sample Owner I",
    channel: "discord",
    contact: "sample_garage",
    selection: { type: "redesign", addons: [], extraPages: 0, carePlan: false },
    currency: "USD",
    rate: "1",
    locale: "en",
    stage: "declined",
  },
  {
    business: "Lumen Photo (sample)",
    name: "Sample Owner J",
    channel: "email",
    contact: "sample.j@example.com",
    selection: { type: "portfolio", addons: ["copy"], extraPages: 0, carePlan: false },
    currency: "EUR",
    rate: "0.89",
    locale: "en",
    stage: "cancelled",
  },
];

const order = ["new", "approved", "deposit_paid", "in_progress", "delivered", "paid_in_full"] as const;
const reached = (stage: Plan["stage"], step: (typeof order)[number]) =>
  (order as readonly string[]).indexOf(stage) >= order.indexOf(step);

if (process.argv.includes("--reset")) {
  await db().execute(
    sql.raw(
      "truncate notifications, idempotency_keys, payments, order_events, order_items, uploads, reviews, orders, clients, mockup_requests, rate_limits, fx_rates, admin_audit restart identity cascade",
    ),
  );
  console.info("Wiped existing data.");
}

for (const p of plans) {
  const { id, ref } = await createOrder({
    selection: p.selection,
    client: { name: p.name, business: p.business, channel: p.channel, contact: p.contact, email: p.email },
    notes: p.notes,
    locale: p.locale,
    displayCurrency: p.currency,
    fx: { rate: p.rate, date: "2026-12-01", source: "sample" },
  });
  if (p.stage === "declined") await declineOrder(id, me);
  if (p.stage === "cancelled") {
    await approveOrder(id, me);
    await cancelOrder(id, me);
  }
  if (reached(p.stage, "approved")) await approveOrder(id, me);
  if (reached(p.stage, "deposit_paid")) await markDepositPaid(id, me, "SAMPLE-TXN");
  if (reached(p.stage, "in_progress")) {
    await startWork(id, me);
    await shareDesign(id, me, "https://example.com/sample-design");
  }
  if (reached(p.stage, "delivered")) await markDelivered(id, me);
  if (reached(p.stage, "paid_in_full")) {
    await markPaidInFull(id, me, "SAMPLE-TXN-FINAL");
    if (p.selection.carePlan) await recordCarePayment(id, me, "2026-12", "SAMPLE-CARE");
  }
  if (p.stage === "new" && p.notes) await saveAdminNotes(id, me, "Sample note: ask about their logo files.");
  console.info(`${ref}  ${p.stage.padEnd(13)} ${p.business}`);
}

for (const m of [
  {
    business: "Olive Tree Café (sample)",
    businessType: "restaurant",
    need: "new",
    channel: "whatsapp",
    contact: "+966500000011",
  },
  {
    business: "Fresh Cuts Barber (sample)",
    businessType: "salon",
    need: "redesign",
    channel: "discord",
    contact: "sample_barber",
    currentWebsite: "example.com",
  },
] as const) {
  const r = await createMockupRequest({
    name: "",
    plan: "",
    message: "Sample lead.",
    locale: "en",
    currentWebsite: "",
    ...m,
  });
  console.info(`${r.ref}  mockup lead   ${m.business}`);
}

// Seed data must never send real messages: mark everything as delivered, except one failure to show in the admin.
await db().update(notifications).set({ status: "sent", sentAt: new Date(), attempts: 1 });
await db().execute(
  sql`update notifications set status = 'failed', sent_at = null, attempts = 3, last_error = 'Sample: Discord returned 500 (this is fake)'
      where id = (select id from notifications where channel = 'discord' order by created_at desc limit 1)`,
);
if (process.env.ALLOW_TEST_LOGIN) {
  await ensureTestAdmin(process.env.TEST_ADMIN_PASSWORD ?? "local-dev-password");
  console.info(
    "Test admin: admin@test.local (password from TEST_ADMIN_PASSWORD, default local-dev-password)",
  );
}
console.info("Sample data ready.");
await closeDb();
