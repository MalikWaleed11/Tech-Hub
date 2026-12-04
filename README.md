# Tech-Hub Launch

The website and ordering system for Tech-Hub Launch: a one-person web design business.

- **Public site** in English and Arabic: prices, concept work, a free homepage mockup form and FAQ.
- **Order builder** (`/order`): clients pick a website type and extras, see a fixed price, and send an
  order. Nothing is charged when they send it.
- **Private status page** for each client (`/s/<private link>`): progress, files and what happens next.
- **Admin** (`/admin`, only you can sign in): approve or decline orders, send PayPal.me deposit links,
  mark payments, share designs, reply with ready-made messages, print invoices, export and erase data.
- **Alerts** to Discord and email for every new order and mockup request, retried until they arrive.

Built with Next.js, TypeScript, Tailwind, Postgres (Neon) and Drizzle. Hosted on Vercel.

---

## Contents

1. [Run it on your computer](#1-run-it-on-your-computer)
2. [Everyday changes](#2-everyday-changes)
3. [How an order moves](#3-how-an-order-moves)
4. [Put it online (first time)](#4-put-it-online-first-time)
5. [Things only you can do](#5-things-only-you-can-do) (the checklist)
6. [Rotate a secret](#6-rotate-a-secret)
7. [Backups and restoring](#7-backups-and-restoring)
8. [When something breaks](#8-when-something-breaks)
9. [Tests and checks](#9-tests-and-checks)
10. [Where things live](#10-where-things-live)

The final report (what was built, real Lighthouse numbers, monthly cost, known issues) is in
[`docs/REPORT.md`](docs/REPORT.md).

---

## 1. Run it on your computer

You need:

- **Node.js 22.12 or newer** (nodejs.org, pick the LTS download).
- **pnpm**. After installing Node, run `corepack enable` once in a terminal.
- **A local database**: either **Docker Desktop** (easiest) or PostgreSQL 17 installed on your computer.

Then, in a terminal inside this folder:

```bash
pnpm install
```

```bash
cp .env.example .env.local
```

```bash
pnpm db:local start
```

```bash
pnpm db:migrate
```

```bash
pnpm dev
```

Open http://localhost:3000. The Arabic site is at http://localhost:3000/ar.

Want sample orders to click through in the admin? Add `ALLOW_TEST_LOGIN=1` to `.env.local`, then run:

```bash
pnpm db:seed
```

The seed data is obviously fake, and the seed refuses to run against a live database. Sign in at
http://localhost:3000/admin/sign-in with `admin@test.local` and the password `local-dev-password`.
This password sign-in only exists on your computer. The live site refuses to start if `ALLOW_TEST_LOGIN`
is set there.

Other handy commands:

| Command               | What it does                                                                             |
| --------------------- | ---------------------------------------------------------------------------------------- |
| `pnpm db:local stop`  | Stops the local database.                                                                |
| `pnpm db:local reset` | Deletes all local data and starts fresh. Local only; it never touches the live database. |
| `pnpm email:preview`  | Shows every email the system sends, at http://localhost:3010.                            |
| `pnpm db:studio`      | Opens a simple table browser for the local database.                                     |

---

## 2. Everyday changes

You never need to touch the code for these. Edit the file, check it locally, commit, and push. Vercel
redeploys by itself in about two minutes.

### Change a price

Open [`src/config/pricing.ts`](src/config/pricing.ts). Every price is in **whole US dollars**.

- Website types are in `WEBSITE_TYPES` (`price`, `days`, what's included, what you suggest).
- Extras are in `ADDONS`.
- `EXTRA_PAGE_PRICE`, `CARE_PLAN.monthly` and `DEPOSIT_PERCENT` are near the bottom.

Run `pnpm test` afterwards: the tests catch mistakes such as an extra that includes itself.

Orders that were already sent keep the price they were sent with. A price change only affects new orders.

### Change your contact details, reply times or policies

Everything is in one file: [`src/config/site.ts`](src/config/site.ts). That covers your Discord username
and profile link, email, PayPal.me username, reply promise, mockup turnaround, rounds of changes and
data-retention periods. The website, emails, admin message templates and legal pages all read from it.

### Add a real client project

1. Ask the client for permission to show their site and name.
2. Put a screenshot in `public/projects/<short-name>/home.jpg` (about 1600 px wide).
3. Open [`src/config/projects.ts`](src/config/projects.ts), copy the example at the top into the list and
   fill it in, in English and Arabic.

The project then appears in "Work" above the concepts, with its own page at `/work/<short-name>`. Only
write results you can show. The site never invents work, numbers or reviews.

### Change the words on the site

- English: [`src/messages/en.json`](src/messages/en.json)
- Arabic: [`src/messages/ar.json`](src/messages/ar.json)

Both files have the same structure, so find the English sentence and the Arabic one sits at the same spot.
Keep anything in `{curly braces}` exactly as it is: those are filled in automatically (prices, days and so
on). Keep the voice first person ("I", never "we").

### Change the ready-made messages in the admin

[`src/config/messages.ts`](src/config/messages.ts) holds the approve, decline, deposit reminder, delivered
and thank-you messages, in English and Arabic.

### Change the privacy policy or terms

[`src/content/legal.ts`](src/content/legal.ts). When you change them, update `legalUpdated` in
`src/config/site.ts`. These are plain-language templates, not legal advice.

---

## 3. How an order moves

```
new → approved → deposit_paid → in_progress → delivered → paid_in_full
 ↘ declined          (any open order can be cancelled)
```

1. A client sends an order. You get a Discord message and an email. The client gets a private status link.
2. In the admin you **approve** it, or **decline** it with a polite ready-made message.
3. After approving, copy the **deposit link** (`paypal.me/<you>/<amount>USD`) and send it to the client.
4. When the money arrives in PayPal, press **Mark deposit paid** and paste the PayPal transaction ID.
5. **Start work**, share designs from the order page, then **Mark delivered**.
6. Send the final payment link. When it arrives, press **Mark paid in full**.

The database refuses to skip a step or go backwards, so a wrong click can't corrupt an order. Every action
is recorded in the order's history, and most can be undone for 5 seconds.

Payment is **manual on purpose**: PayPal.me only gives you a link, so you confirm each payment yourself
in PayPal before marking it. The site never marks a payment as paid on its own.

---

## 4. Put it online (first time)

Do the checklist in section 5 in order. In short:

1. The code goes to a private GitHub repository.
2. A Vercel project is created from that repository.
3. The database (Neon) and file storage (Blob) are connected to it.
4. You fill in the environment variables (the secret settings) in Vercel.
5. You deploy. Database migrations run automatically on every deploy.

The live site checks its settings when it starts. If something required is missing, the deploy fails
with a message naming the missing variable, instead of going live half-working.

---

## 5. Things only you can do

These need your accounts, your money or your judgement, so nobody else can do them for you. Tick them off
in order. Never paste a password, API key or token into a chat, including with Claude. Keys go only into
Vercel's settings or GitHub's secrets screens.

### A. GitHub (done)

The code is in https://github.com/MalikWaleed11/Tech-Hub. Your GitHub account is connected to Claude,
so Claude can push changes there.

- [ ] **Recommended: make the repository private.** It is public now, so anyone can read the code, and
      the nightly database backups stay switched off (see J). To change it: **Tech-Hub** → **Settings** →
      **General** → scroll to **Danger Zone** → **Change repository visibility** → **Private**.
      Nothing else needs to change.
- [ ] **Protect `main`**, so a change only lands when all the automatic checks pass: 1. **Tech-Hub** → **Settings** → **Rules** → **Rulesets** → **New ruleset** → **New branch ruleset**. 2. Name it `Protect main` and set **Enforcement status** to **Active**. 3. **Bypass list** → **Add bypass** → **Repository admin**, so you can still fix things in an
      emergency. 4. **Target branches** → **Add target** → **Include default branch**. 5. Tick **Restrict deletions** and **Block force pushes**. 6. Tick **Require status checks to pass** → **Add checks**, and add these four (type the start of
      each name): `Lint, types, unit tests`, `Integration tests (real Postgres)`,
      `Build, end-to-end, accessibility and visual tests`, `Lighthouse budgets`. Also tick **Require
         branches to be up to date before merging**. 7. **Create**.

      On a free GitHub account this rule works for public repositories. If you make the repository
      private, GitHub may ask for a paid plan before it enforces rules there; it shows a notice on the
      ruleset page if so.
### B. Vercel (hosting) (done)

The project `tech-hub` in your Vercel team is connected to the GitHub repository, and every push to
`main` deploys. The site's address is **https://techhublaunch.vercel.app**.

- [ ] **Decide on Pro.** The team is on the free Hobby plan. Vercel's terms only allow Hobby for
      non-commercial use, so once you take paid orders, upgrade: avatar menu → **Settings** → **Billing**
      → **Upgrade to Pro**. Hobby also only allows scheduled jobs once a day, so a failed alert is
      retried daily instead of hourly. After upgrading, change `"17 6 * * *"` to `"17 * * * *"` in
      `vercel.json` to retry hourly again.

### C. Database and file storage

The database is a Neon project called `corner-sites` (the business's earlier name, kept on purpose: visitors
never see it) in Frankfurt with two branches: `production` for
real orders, and `preview`, the default, which holds no client data. File storage is a private Vercel Blob
store called `corner-sites-files`, already connected to the project (`BLOB_READ_WRITE_TOKEN`). It holds
logos and photos from the status page and the free-mockup form, and only you can open them from the admin.

Connect the database to Vercel with Neon's own integration, so no password is ever copied by hand:

- [ ] https://console.neon.tech → project `corner-sites` → **Integrations** → **Vercel** → **Add** →
      **Install from Vercel Marketplace**.
- [ ] In Vercel: **Install** → **Link Existing Neon Account** → **Continue** → allow it for the
      `Polyscript` team and the `tech-hub` project.
- [ ] In **Integrate Neon**: Vercel project `tech-hub`, Neon project `corner-sites`, **Production
      branch** `production` (not the default), database `corner_sites`, role `corner_sites_owner`.
- [ ] Leave **Create a branch for your development environment** off. Turn on **Automatically delete
      obsolete Neon branches**. **Connect** → **Done**.

This sets `DATABASE_URL` and `DATABASE_URL_UNPOOLED` in Vercel. Live deployments use the `production`
branch. Each test (Preview) deployment gets its own copy of the empty `preview` branch, so tests never
see or change real orders, and never email a real client.

### D. Your own secrets

- [ ] Make four random secrets. On a Mac or Linux terminal, run this four times and copy each result:

```bash
openssl rand -base64 32
```

(Or use your password manager's generator, with at least 32 random characters.)

- [ ] In Vercel: project → **Settings** → **Environment Variables**. Add each one for
      **Production** and **Preview**:
      `STATUS_LINK_SECRET`, `BETTER_AUTH_SECRET`, `CRON_SECRET`, `IP_HASH_SALT`.
- `APP_URL` is already set to `https://techhublaunch.vercel.app` for Production. Preview deployments
  use their own address automatically.

### E. Admin sign-in (GitHub)

- [ ] Go to https://github.com/settings/developers → **OAuth Apps** → **New OAuth App**. - Application name: `Tech-Hub Launch admin` - Homepage URL: `https://techhublaunch.vercel.app` - Authorization callback URL: `https://techhublaunch.vercel.app/api/auth/callback/github` - Click **Register application**.
- [ ] Copy the **Client ID** → Vercel variable `GITHUB_CLIENT_ID`.
- [ ] Click **Generate a new client secret**, copy it straight away → Vercel variable `GITHUB_CLIENT_SECRET`.
- `ADMIN_GITHUB_ID` is already set to your GitHub account's number. Only that account can ever sign
  in to the admin.

### F. Alerts

**Discord** (new orders arrive here within seconds):

- [ ] In your own Discord server: **Server Settings** → **Integrations** → **Webhooks** →
      **New Webhook** → pick a private channel → **Copy Webhook URL** → Vercel variable
      `DISCORD_WEBHOOK_URL`.
- [ ] Your profile link for the site: Discord **User Settings** → **Advanced** → turn on
      **Developer Mode**. Then right-click your own name → **Copy User ID**. In
      `src/config/site.ts`, set `discordUrl` to `https://discord.com/users/<that number>`.

**Email** (Resend):

- [ ] Sign up at https://resend.com **using the same email as `ownerEmail` in `src/config/site.ts`**.
      Until you verify a domain, Resend only delivers to your own account email. That is enough for your
      alerts.
- [ ] **API Keys** → **Create API Key** → permission **Sending access** → copy → Vercel variable
      `RESEND_API_KEY`.
- `EMAIL_FROM` = `Tech-Hub Launch <onboarding@resend.dev>` and `CLIENT_EMAILS_ENABLED` = `false` are
  already set. Change both after the domain step in K.

### G. Spam protection (Cloudflare Turnstile, free)

- [ ] Sign up at https://dash.cloudflare.com → **Turnstile** → **Add widget**.
      Name `Tech-Hub Launch`, hostname `techhublaunch.vercel.app`, mode **Managed** → **Create**.
- [ ] Copy the **Site Key** → Vercel variable `NEXT_PUBLIC_TURNSTILE_SITE_KEY`.
- [ ] Copy the **Secret Key** → Vercel variable `TURNSTILE_SECRET_KEY`.

### H. Deploy and test it yourself

- [ ] In Vercel: **Deployments** → **Redeploy** (or **Deploy** on the import screen).
- [ ] Open the site on your phone. Send a real test order with your own details.
- [ ] Check that the Discord message and the email arrived.
- [ ] Sign in at `/admin` with GitHub. Approve the test order, then cancel it.
- [ ] Open the test order's status link and check that it shows "Cancelled".

### I. Getting paid

- [ ] Create your PayPal.me link at https://www.paypal.com/paypalme (log in → choose a username).
- [ ] Put the username (the part after `paypal.me/`) in `src/config/site.ts` → `paypalMe`, commit
      and push. Until it is set, the admin shows a warning instead of a payment link.
- [ ] Ask a friend to send you $1 through the link to confirm your account can **receive** payments from
      your clients' countries. Check the fees PayPal shows on that payment.

### J. Monitoring and backups (all free)

- [ ] **Uptime alerts on Discord.** UptimeRobot's free plan allows business use and includes Discord
      alerts (checked December 2026: 50 monitors, a check every 5 minutes). 1. In Discord, make a second webhook for the same private channel (**Server Settings** →
      **Integrations** → **Webhooks** → **New Webhook** → **Copy Webhook URL**). A separate webhook
      makes it clear which messages come from the uptime monitor. 2. Sign up at https://uptimerobot.com. Open **Integrations** → **Discord** → paste the webhook URL →
      save it. 3. **New monitor** → type **HTTP(s)** → URL `https://techhublaunch.vercel.app/api/health` → every
      5 minutes → under alert contacts, tick **Discord** (and your email as a backup) → **Create**. 4. Use the plain `/api/health`, not `?deep=1`: the plain check never wakes the database, so it costs
      nothing.
- [ ] **Errors (optional):** at https://sentry.io create a **Next.js** project, copy its **DSN** → Vercel
      variable `SENTRY_DSN`. Personal data is stripped before anything is sent.
- [ ] **Nightly backups:** GitHub repository → **Settings** → **Secrets and variables** → **Actions** →
      **New repository secret**, three times: - `BACKUP_DATABASE_URL`: the **direct** connection string. Copy `DATABASE_URL_UNPOOLED` from
      Vercel → Settings → Environment Variables (click the eye icon). - `BACKUP_PASSPHRASE`: a long random passphrase. **Save it in your password manager.** Without it the
      backups cannot be opened, by you or by anyone else. - `DISCORD_WEBHOOK_URL`: the same webhook as above, so a failed backup alerts you.
- [ ] Backups only run while the repository is **private**, because files stored by a public repository can
      be downloaded by other GitHub users. On a public repository the backup stops and alerts you on Discord.
- [ ] Next day: GitHub → **Actions** → **Nightly database backup** should show a green tick.
      You can also start it by hand there with **Run workflow**.

### K. Your own domain (when you are ready)

- [ ] Buy the domain, for example at Cloudflare → **Domain Registration** → **Register Domains**.
- [ ] Vercel → project → **Settings** → **Domains** → **Add** → follow the DNS records it shows.
- [ ] Change `APP_URL` in Vercel to `https://<your-domain>`.
- [ ] Update the GitHub OAuth app's two URLs (step E) to the new domain.
- [ ] Add the domain as a hostname on your Turnstile widget (step G).
- [ ] Resend → **Domains** → **Add Domain** → add the DNS records it shows (these are your SPF and DKIM
      records) → wait for **Verified**.
- [ ] Add a DMARC record in your DNS: type `TXT`, name `_dmarc`, value
      `v=DMARC1; p=none; rua=mailto:<your email>`.
- [ ] In Vercel, set `EMAIL_FROM` = `Tech-Hub Launch <hello@<your-domain>>` and `CLIENT_EMAILS_ENABLED` =
      `true`, then redeploy. Clients now get order emails too.

### L. Read and decide

- [ ] Have a native Arabic speaker read the Arabic site and emails. The Arabic is a careful draft, but a
      draft.
- [ ] Read the privacy policy and terms (`/privacy`, `/terms`) and change anything that doesn't match how
      you work. In particular, the terms say the care plan can be stopped at any time. Decide if that's
      what you want. These are templates, not legal advice.
- [ ] Only promise reply times you can always keep (`reply` in `src/config/site.ts`).

---

## 6. Rotate a secret

Do this if a secret might have leaked (pasted somewhere, a laptop lost), or once a year anyway.

1. Make a new value (see step D) or, for third-party keys, create a new key on that service's site.
2. Vercel → **Settings** → **Environment Variables** → the variable → **Edit** → paste → **Save**.
3. **Deployments** → latest → **Redeploy**.
4. Delete the old key on the service's site (GitHub, Resend, Discord, Cloudflare).

What each rotation does:

| Variable              | Effect of changing it                                                                                                                                                                                                                             |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BETTER_AUTH_SECRET`  | You are signed out of the admin. Sign in again.                                                                                                                                                                                                   |
| `CRON_SECRET`         | Nothing visible. Vercel sends the new value to the scheduled jobs automatically.                                                                                                                                                                  |
| `IP_HASH_SALT`        | Spam-protection counters start fresh. Harmless.                                                                                                                                                                                                   |
| `STATUS_LINK_SECRET`  | **Every client's old status link stops working.** The next production deploy re-issues all links under the new secret, and the admin shows the new ones. Only change it if it really leaked, then send each open order's new link from the admin. |
| `DISCORD_WEBHOOK_URL` | Delete the old webhook in Discord, create a new one, and update the GitHub backup secret too.                                                                                                                                                     |

---

## 7. Backups and restoring

- **Neon** keeps a restore history of your database. Its length depends on your Neon plan.
- **GitHub Actions** takes an encrypted copy every night and keeps 30 nights.

The step-by-step guide is in [`docs/runbooks/restore.md`](docs/runbooks/restore.md). It has been tested
end to end: the restored copy had the same row counts, and the database rules still worked.

---

## 8. When something breaks

| What you see                                         | What to do                                                                                                                                                                                                   |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Deploy fails with "… is required in production"      | A variable from section 5 is missing in Vercel. Add it, then redeploy.                                                                                                                                       |
| Deploy fails with "Migration failed"                 | The database is unreachable or a migration has a problem. Check Vercel → Storage → Neon is connected. Never "fix" it by deleting tables.                                                                     |
| No Discord or email for a new order                  | Admin → **Alerts** shows every notification and why it failed. Fix the cause (usually an expired key), then press **Retry**. Failed alerts are retried automatically, with growing gaps, for about 32 hours. |
| Clients don't receive emails                         | Expected until step K is done: `CLIENT_EMAILS_ENABLED` must be `true` and the domain verified in Resend.                                                                                                     |
| The mockup form has no file picker, or uploads fail  | Check Vercel → **Storage** → the Blob store is connected to the project, then redeploy. Without it, uploads stay switched off on purpose. Requests still arrive either way.                                  |
| "Sign-in failed" on `/admin`                         | Check `ADMIN_GITHUB_ID` is your numeric id, and that the OAuth app's callback URL matches the site address exactly.                                                                                          |
| The mockup or order form says "something went wrong" | The order is not lost. If the database was down, it was sent straight to your Discord and email instead. Check Vercel → **Logs**.                                                                            |
| The uptime monitor says the site is down             | Open https://www.vercel-status.com, then Vercel → **Deployments**. To roll back: open the last good deployment → **⋯** → **Promote to Production**.                                                          |
| Backup workflow failed (red cross)                   | Open the run to see the step that failed. Usually a secret is missing or the connection string changed.                                                                                                      |
| Something else                                       | Vercel → project → **Logs**. Logs never contain client names, emails or phone numbers, only order references like `CS-12345`. Search by that reference.                                                      |

Known, harmless quirks are listed in [`docs/known-issues.md`](docs/known-issues.md).

---

## 9. Tests and checks

Every push runs the checks in GitHub Actions (`.github/workflows/ci.yml`). The same checks run locally:

| Command                 | What it checks                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check`            | Lint, types, unit tests and a production build. Run this before every push.                                               |
| `pnpm test`             | Prices, money, order rules (fast, no database).                                                                           |
| `pnpm test:integration` | The real database rules, ordering, notifications, retention and admin access. Needs `pnpm db:local start`.                |
| `pnpm e2e`              | Real browser tests on phone and laptop sizes: ordering, keyboard use, accessibility scans and screenshots. Needs a build. |
| `pnpm e2e:update`       | Accepts intentional design changes in the screenshot tests.                                                               |

GitHub keeps its own reference screenshots (the `*-ci.png` files), because fonts render slightly
differently on its machines. After an intentional design change: GitHub → **Actions** → **CI** →
**Run workflow** → tick **Make new reference screenshots** → **Run workflow**. When it finishes, download
`ci-screenshots` from the run's page and put the images in `tests/e2e/visual.spec.ts-snapshots/`, or ask
Claude to do it.

Before a commit, the formatter and linter run automatically, and commit messages must start with a type
such as `feat:`, `fix:` or `docs:`.

---

## 10. Where things live

```
src/config/        prices, contact details, currencies, projects, message templates   ← you edit these
src/messages/      every word on the site, English and Arabic                          ← and these
src/content/       privacy policy and terms                                            ← and these
src/core/          price calculator, money formatting, order rules (pure, fully tested)
src/server/        database, orders, admin actions, notifications, security, data export
src/app/           pages and API routes ([locale] = public site, admin = private admin)
src/components/    the design system (ui/), site sections (site/), order builder (order/)
src/emails/        email templates
drizzle/           database migrations (never edit an old one; add a new one)
tests/             integration and browser tests
docs/              decisions (adr/), restore guide (runbooks/), design QA screenshots, report
scripts/           local database, migrations, seed data, backups, screenshots
```
