# Restoring the database

You have two safety nets. Use the first one whenever you can.

## 1. Neon point-in-time restore (any moment inside your plan's restore window)

How far back you can go depends on your Neon plan: on the Free plan it is a few hours, on paid plans
it can be set to days. Check yours in the Neon console under **Settings** (look for the restore or
history window) before you need it.

Best for "I deleted something by mistake an hour ago" or "the data looks wrong since yesterday".

1. Open the Neon console (through Vercel: Storage → your database → Open in Neon).
2. Go to **Branches** → **Create branch**.
3. Choose **Past data**, pick a time just before the problem, name it `restore-YYYY-MM-DD`.
4. Open the new branch, look at the data in **Tables** and check it's what you expect.
5. When you're sure: **Branches** → `main` → **Restore** → choose your restore branch (or the same time).
   Neon keeps a backup of `main` as it was, so this step can be undone too.
6. Nothing changes on Vercel: the connection string stays the same.

## 2. Nightly encrypted backups (last 30 nights, kept on GitHub)

Use this if the Neon project itself is gone, or you need something older than Neon's restore window.

1. GitHub → your repository → **Actions** → **Nightly database backup** → pick a night → download the
   `backup-…` artifact and unzip it. You get `backup.dump.gpg`.
2. Create an empty database to restore into (Neon → **Create branch** with **No data**, or a new project),
   and copy its connection string (the **direct**, non-pooled one).
3. On your computer (needs PostgreSQL 17 client tools and GnuPG installed):

   ```bash
   BACKUP_PASSPHRASE='your passphrase' bash scripts/restore.sh backup.dump.gpg 'postgres://…direct connection string…'
   ```

4. The script prints row counts for orders, clients, payments and history. Compare with what you expect.
5. Point Vercel at the restored database (Project → Settings → Environment Variables → `DATABASE_URL` and
   `DATABASE_URL_UNPOOLED`), then redeploy.

## Tested

The restore script was tested on 2026-12-01: an encrypted dump of the development database was restored into an
empty database, every row count matched, and the integrity triggers (status rules, append-only history) were
present afterwards. Repeat this test every few months: restore last night's backup into a throwaway Neon branch.
