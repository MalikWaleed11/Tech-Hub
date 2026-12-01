# 0004: PayPal.me now, behind a payment interface

**Decision.** Payments go through a `PaymentProvider` interface. The first implementation creates PayPal.me links
with an exact USD amount. Payments are confirmed by hand in the admin.

**Why.** The owner has a personal PayPal account in Saudi Arabia. Personal accounts cannot use PayPal's checkout APIs
or receive webhooks. Stripe does not accept businesses registered in Saudi Arabia.

**Later.** Upgrading to a PayPal Business account allows a `PayPalOrdersProvider` (authorize when the client orders,
capture after approval, webhooks mark payments automatically). Only a new provider class and a config switch are needed.
