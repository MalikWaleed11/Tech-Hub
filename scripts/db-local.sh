#!/usr/bin/env bash
# Local development database on port 5433.
#   pnpm db:local start   start it (creates it the first time)
#   pnpm db:local stop    stop it
#   pnpm db:local reset   delete all local data and start fresh
# Uses Docker when it is running, otherwise the Postgres programs installed on this machine.
set -euo pipefail
cmd="${1:-start}"
cd "$(dirname "$0")/.."

if docker info >/dev/null 2>&1; then
  case "$cmd" in
    start) docker compose up -d db ;;
    stop) docker compose stop db ;;
    reset) docker compose down -v && docker compose up -d db ;;
  esac
  exit 0
fi

BIN="$(dirname "$(command -v initdb 2>/dev/null || ls /usr/lib/postgresql/*/bin/initdb | sort -V | tail -1)")"
DATA="$PWD/.pgdata"
LOG="$DATA.log"
as_pg() { if [ "$(id -u)" = "0" ]; then su postgres -s /bin/bash -c "$*"; else bash -c "$*"; fi; }

start() {
  if [ ! -d "$DATA" ]; then
    mkdir -p "$DATA" && [ "$(id -u)" = "0" ] && chown postgres "$DATA"
    echo postgres > /tmp/.pgpass-init && chmod 644 /tmp/.pgpass-init
    as_pg "$BIN/initdb -D '$DATA' -U postgres --pwfile=/tmp/.pgpass-init -A scram-sha-256 >/dev/null"
    rm -f /tmp/.pgpass-init
  fi
  touch "$LOG" && [ "$(id -u)" = "0" ] && chown postgres "$LOG"
  as_pg "$BIN/pg_ctl -D '$DATA' -l '$LOG' -o '-p 5433 -k /tmp' -w start" || true
  for db in corner_sites corner_test; do
    PGPASSWORD=postgres psql -h localhost -p 5433 -U postgres -tc "select 1 from pg_database where datname='$db'" | grep -q 1 \
      || PGPASSWORD=postgres psql -h localhost -p 5433 -U postgres -c "create database $db" >/dev/null
  done
  echo "Local database running on port 5433 (databases: corner_sites, corner_test)."
}
stop() { as_pg "$BIN/pg_ctl -D '$DATA' -w stop" || true; }

case "$cmd" in
  start) start ;;
  stop) stop ;;
  reset) stop; rm -rf "$DATA" "$LOG"; start ;;
  *) echo "Usage: pnpm db:local [start|stop|reset]"; exit 1 ;;
esac
