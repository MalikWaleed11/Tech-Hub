# Final report

Date: 1 December 2026. Everything below was measured on the production build in the development
workspace, not on the live site (there is no live site yet).

## What was built

- **Public site**, English and Arabic (right to left): hero, promises, labelled concept work, prices with
  tabs and a local-currency estimate, extras, process, about, a free-mockup form, FAQ and contact.
  Only true statements: no testimonials, client names, statistics or years of experience. Reviews and
  real projects appear only when they exist.
- **Order builder** in four steps (website, extras, your details, review). The price updates live, the
  link can be shared, and drafts survive a refresh. Nothing is charged when the order is sent.
- **Ordering backend**: validated input, idempotent submission (a double tap never makes two orders),
  spam protection (honeypot, timing, Cloudflare Turnstile, rate limits on hashed IPs), and a fallback that
  sends the order straight to Discord and email if the database is down.
- **Order rules in the database**: the status can only move forward along the allowed path, amounts are
  frozen once placed, and history tables are append-only.
- **Private client status page**: progress, next step, files, design approval and a review request at
  the end.
- **Admin** (GitHub sign-in, one allowed account): orders, leads, reviews, alerts and data. Approve or
  decline, PayPal.me deposit and final links, payment marking with a 5-second undo, ready-made messages in
  both languages, a printable invoice, a command palette, and an audit log.
- **Notifications** to Discord and email, queued and retried with growing gaps for about 32 hours, with a
  screen showing every failure and a retry button.
- **Data care**: retention clean-up, export (CSV and JSON), per-client erasure, nightly encrypted backups
  to GitHub, and a restore guide that was tested end to end.
- **Quality**: strict TypeScript; unit, integration and browser tests; accessibility scans; visual
  screenshot tests; Lighthouse budgets in CI; security headers and a content security policy.
- **Docs**: README (run, change, deploy, rotate, restore, troubleshoot), the "Things only you can do"
  checklist, architecture decisions, known issues and three rounds of design QA screenshots.

## Tests (latest run)

| Suite                                                         | Result                                                                            |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Unit (`pnpm test`)                                            | 39 passed                                                                         |
| Integration with a real Postgres 17 (`pnpm test:integration`) | 41 passed                                                                         |
| Browser, phone and laptop sizes (`pnpm e2e`)                  | 41 passed, 5 skipped by design (admin and keyboard tests run at laptop size only) |
| Accessibility (axe, inside the browser tests)                 | 0 violations on every page tested, both languages, both themes                    |
| Lint and types                                                | clean                                                                             |

## Lighthouse (real numbers)

Simulated mid-range phone on a slow 4G connection (Lighthouse's default mobile test), three runs per page.
The median is shown, with the three performance scores in brackets.

| Page          | Performance     | Accessibility | Best practices | SEO | LCP   | CLS  | TBT    |
| ------------- | --------------- | ------------- | -------------- | --- | ----- | ---- | ------ |
| Home          | 91 (91, 95, 82) | 100           | 100            | 100 | 1.0 s | 0.00 | 352 ms |
| Home, Arabic  | 92 (79, 92, 92) | 100           | 100            | 100 | 1.1 s | 0.02 | 354 ms |
| Order, step 1 | 91 (91, 95, 91) | 100           | 100            | 100 | 0.9 s | 0.00 | 370 ms |
| Order, step 2 | 91 (86, 91, 92) | 100           | 100            | 100 | 0.9 s | 0.00 | 341 ms |

**Honest summary:** accessibility, best practices and SEO are 100 everywhere. Performance is 91–92 at
the median, **below the 95 target**. Pages appear fast (LCP about 1 second, almost no layout shift).
What holds the score back is total blocking time: about 350 ms of JavaScript start-up on a simulated slow
phone. Scores also swing between runs in this shared workspace (one run as low as 79), so expect the live
site on Vercel to score at least as well. CI fails a change if the median drops below 90 or any page
breaks the time, layout-shift or size budgets.

JavaScript per page is about 200 KB compressed. About 65 KB more is the order flow, which loads in the
background after the page is ready so that "Start your order" opens instantly. The CI budget (280 KB)
counts both.

## Monthly cost

Prices as listed by each provider in December 2026. Check the linked pages before you sign up, as they
change.

| Service                                      | Plan        | Cost                | Notes                                                                                                                                                          |
| -------------------------------------------- | ----------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Vercel](https://vercel.com/pricing)         | Pro, 1 seat | **$20 / month**     | Includes a usage credit; a small site like this should stay inside it. Required for commercial use.                                                            |
| [Neon](https://neon.com/pricing) (database)  | Free        | $0                  | 1 GB storage per project. The database sleeps when idle; the site wakes it as needed. Move to the usage-based Launch plan if you need a longer restore window. |
| [Resend](https://resend.com/pricing) (email) | Free        | $0                  | 3,000 emails a month, 100 a day.                                                                                                                               |
| Cloudflare Turnstile (spam protection)       | Free        | $0                  |                                                                                                                                                                |
| Discord (alerts)                             | Free        | $0                  |                                                                                                                                                                |
| Sentry (errors, optional)                    | Free        | $0                  |                                                                                                                                                                |
| UptimeRobot (uptime)                         | Free        | $0                  |                                                                                                                                                                |
| GitHub (code, CI, backups)                   | Free        | $0                  | Private repositories get a monthly allowance of Actions minutes. Each push runs the checks, and the nightly backup takes a few minutes.                        |
| Domain (later)                               |             | about $10–15 / year | Depends on the name and registrar.                                                                                                                             |
| PayPal                                       |             | fees per payment    | PayPal takes a fee on each payment you receive. Check the fee shown on your first test payment.                                                                |

**Total: about $20 a month**, plus a domain when you buy one, plus PayPal's fees on payments.

## Built but switched off until you act

- **Client file uploads**: need a Vercel Blob store (checklist step C). Until then the status page says
  uploads aren't on yet.
- **Emails to clients**: need a verified domain in Resend (checklist step K). Your own alerts work before
  that.
- **Payment links**: need your PayPal.me username in `src/config/site.ts` (checklist step I).
- **Spam check (Turnstile)** and **error tracking (Sentry)**: work as soon as their keys are added.

## Left out on purpose

- **Automatic payment confirmation.** PayPal.me is a link, not an API, so nothing can confirm a payment
  for you. You confirm each one in PayPal and press the button. The site never marks money as received on
  its own. Automatic confirmation needs a PayPal business account and PayPal Checkout.
- **Referral codes**, **booking a call** and **live admin updates or push notifications**. Each adds
  moving parts before there are clients to use them. Discord already gives you instant alerts.
- **Card payments other than PayPal**, **multiple admin users** and **client accounts with passwords**.
  The private status link does that job without passwords.

## Known issues

- **The repository is public** (github.com/MalikWaleed11/Tech-Hub), so nightly backups stay off until it
  is made private (README, checklist step A). No passwords or keys are in the code.
- **Rare hydration warning in automated tests** (React #418) after a full order flow in the same tab.
  It has no visible effect, and it never appeared in 60 fresh page loads. Details are in
  `docs/known-issues.md`.
- **Arabic page layout shift of 0.02** while the Arabic font loads. This is well under the 0.1 "good"
  limit.
- **Lighthouse performance 91–92**, as explained above.
- **Arabic text is a careful draft.** A native speaker should read it before launch.
- **Legal pages are templates.** In particular, decide whether the care plan can be stopped at any time,
  as the terms currently say.

## Top 5 next improvements

1. **Verify a domain and turn on client emails.** Clients then get their order summary and status link
   by email. This is the biggest trust gain for the least work.
2. **Replace concepts with real work as soon as you have it.** Add projects (README, "Add a real client
   project") and approve the reviews clients leave at the end of each project.
3. **Get the Arabic copy and the legal pages reviewed** by a native speaker and, if you can, someone who
   knows Saudi consumer and e-commerce rules.
4. **Move to PayPal Checkout with a business account** when volume grows. Deposits are then confirmed
   automatically through PayPal's webhooks, instead of by hand.
5. **Reach a steady 95+ performance score** by shipping less JavaScript on the home page. For example,
   the price tabs and currency picker could work without React, since they are the main client-side code
   left there.
