# 0002: Host on Vercel Pro

**Decision.** Production and per-pull-request previews run on Vercel Pro ($20/month, includes $20 of usage).

**Why.** Vercel's free Hobby plan is for non-commercial use only, and a site that takes client orders is commercial.
Netlify's free plan allows commercial use but caps usage at 300 credits a month (each production deploy costs 15) and
pauses the site when they run out, which is unacceptable for an order form. Cloudflare Workers can run Next.js only
through an adapter that Cloudflare itself no longer recommends for new apps. Vercel runs Next.js natively, gives
per-minute cron jobs, file storage, cookie-free analytics and a Neon integration that makes a database copy for every
preview.

**Portability.** No business logic depends on Vercel. Vercel-specific pieces (Blob uploads, Web Analytics, cron
configuration in `vercel.json`) sit behind small modules and can be swapped.
