#!/usr/bin/env bash
# Restores a backup into a database.
#   bash scripts/restore.sh <backup.dump or backup.dump.gpg> <target database URL>
# Encrypted backups ask for your BACKUP_PASSPHRASE (or read it from the environment).
# WARNING: the target's existing tables are replaced. Restore into a NEW Neon branch first, check it, then switch.
set -euo pipefail
file="${1:?Usage: restore.sh <backup file> <target database URL>}"
target="${2:?Usage: restore.sh <backup file> <target database URL>}"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
if [[ "$file" == *.gpg ]]; then
  if [[ -n "${BACKUP_PASSPHRASE:-}" ]]; then
    gpg --batch --yes --quiet --passphrase "$BACKUP_PASSPHRASE" -o "$work/backup.dump" -d "$file"
  else
    gpg --yes --quiet -o "$work/backup.dump" -d "$file"
  fi
  file="$work/backup.dump"
fi
pg_restore --clean --if-exists --no-owner --no-privileges --dbname "$target" "$file"
echo "Restored. Row counts:"
psql "$target" -Atc "select 'orders', count(*) from orders union all select 'clients', count(*) from clients union all select 'payments', count(*) from payments union all select 'order_events', count(*) from order_events"
