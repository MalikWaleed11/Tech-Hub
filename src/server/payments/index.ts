import "server-only";
import { SITE } from "@/config/site";

/**
 * How payment requests are created. Today: PayPal.me links, confirmed by hand.
 * To switch to PayPal Checkout / the Orders API after upgrading to a Business account, add a provider that
 * implements this interface and return it from paymentProvider(). Nothing else needs to change.
 */
export interface PaymentRequest {
  /** Link the client opens to pay, or null if the provider isn't configured yet. */
  url: string | null;
  method: "paypal_me" | "paypal_checkout" | "bank_transfer" | "other";
  /** Explains to the owner why there's no link, if there isn't one. */
  problem?: string;
}

export interface PaymentProvider {
  readonly id: PaymentRequest["method"];
  /** True when the provider confirms payments by itself (webhooks). PayPal.me can't. */
  readonly confirmsAutomatically: boolean;
  createRequest(input: {
    orderRef: string;
    amountCents: number;
    kind: "deposit" | "final" | "care";
  }): Promise<PaymentRequest>;
}

export class PayPalMeProvider implements PaymentProvider {
  readonly id = "paypal_me" as const;
  readonly confirmsAutomatically = false;

  constructor(private readonly handle: string) {}

  async createRequest({ amountCents }: { amountCents: number }): Promise<PaymentRequest> {
    if (!this.handle) {
      return {
        url: null,
        method: this.id,
        problem: "Add your PayPal.me username to src/config/site.ts (paypalMe) to generate payment links.",
      };
    }
    return { url: paypalMeUrl(this.handle, amountCents), method: this.id };
  }
}

/** https://paypal.me/<handle>/<amount>USD  (whole dollars, or 2 decimals when there are cents) */
export function paypalMeUrl(handle: string, amountCents: number): string {
  if (!Number.isInteger(amountCents) || amountCents <= 0)
    throw new Error("Payment amount must be positive cents");
  const amount = amountCents % 100 === 0 ? String(amountCents / 100) : (amountCents / 100).toFixed(2);
  return `https://paypal.me/${encodeURIComponent(handle)}/${amount}USD`;
}

export function paymentProvider(): PaymentProvider {
  return new PayPalMeProvider(SITE.paypalMe);
}
