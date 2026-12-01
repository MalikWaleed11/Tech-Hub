# 0003: Postgres on Neon with Drizzle ORM

**Decision.** PostgreSQL on Neon (Launch plan, Frankfurt), accessed with Drizzle ORM through the standard `pg` driver.
Migrations are versioned SQL files in `drizzle/`.

**Why Drizzle over Prisma.** Drizzle migrations are plain SQL you can read in review. The schema supports check
constraints, enums and partial indexes directly. There is no code-generation step to forget, and the runtime is small,
which suits serverless functions. The same `pg` driver works locally, in CI and on Neon.

**Correctness rules.**

- Money is integer cents with a currency code. Never floats. Exchange rates are stored as exact decimal strings.
- Each order stores a snapshot of every line item so later price edits never rewrite history.
- Order status changes are validated twice: by a pure tested function and by a database trigger.
- `order_events` and `admin_audit` are append-only; a trigger rejects updates and deletes.
- Public pages never query the database, so Neon's compute can sleep and costs stay low.
