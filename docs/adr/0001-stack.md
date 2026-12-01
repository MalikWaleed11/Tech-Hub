# 0001: One Next.js app, TypeScript strict, few services

**Decision.** A single Next.js 16 (App Router) app in TypeScript strict mode holds the public site, the order API,
the client status pages and the admin. Styling is Tailwind CSS 4 driven by CSS-variable design tokens. UI behaviour
comes from Radix primitives. Validation is Zod. Tests are Vitest (unit and integration) and Playwright (end-to-end,
accessibility, visual).

**Why.** One deployable thing is the easiest to understand, run and fix for one person. Every extra service is an
account and a bill, so the list is kept to: Vercel, Neon, Resend, Cloudflare (domain, DNS, Turnstile), Sentry and
UptimeRobot, plus GitHub.

**No animation library.** The brief suggested one. CSS transitions, `linear()` spring curves and the View Transitions
API cover every animation the site needs with zero JavaScript, which protects the performance budget (LCP < 2 s on
slow 4G). Revisit only if an interaction truly needs physics that CSS cannot express.

**Biome instead of ESLint + Prettier.** One fast tool for linting and formatting, with React and Next.js rule sets.
