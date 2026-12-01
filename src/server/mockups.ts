import "server-only";
import { eq } from "drizzle-orm";
import type { MockupInput } from "@/core/order-input";
import { normalizeContact } from "@/core/order-input";
import { randomRef } from "./crypto";
import { db } from "./db";
import { mockupRequests, notifications } from "./db/schema";
import { OrderInputError } from "./orders";

/** Saves a free-mockup request as a lead and queues the alerts, in one transaction. */
export async function createMockupRequest(input: Omit<MockupInput, "bot">) {
  const contact = normalizeContact(input.channel, input.contact);
  if ("error" in contact) throw new OrderInputError("contact", `Invalid ${input.channel} contact.`);
  let website: string | null = null;
  if (input.currentWebsite) {
    const raw = input.currentWebsite.trim();
    website = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  }
  return db().transaction(async (tx) => {
    let ref = randomRef("MR");
    for (let i = 0; i < 20; i++) {
      const [taken] = await tx
        .select({ id: mockupRequests.id })
        .from(mockupRequests)
        .where(eq(mockupRequests.ref, ref));
      if (!taken) break;
      ref = randomRef("MR");
    }
    const [row] = await tx
      .insert(mockupRequests)
      .values({
        ref,
        name: input.name || null,
        businessName: input.business,
        businessType: input.businessType,
        need: input.need,
        planInterest: input.plan || null,
        currentWebsite: website,
        message: input.message || null,
        channel: input.channel,
        contact: contact.value,
        locale: input.locale,
      })
      .returning({ id: mockupRequests.id, ref: mockupRequests.ref });
    if (!row) throw new Error("Mockup insert returned nothing");
    await tx.insert(notifications).values([
      { mockupId: row.id, kind: "mockup_created", channel: "discord" },
      { mockupId: row.id, kind: "mockup_created", channel: "email_owner" },
    ]);
    return row;
  });
}
