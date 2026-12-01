import "server-only";

/**
 * Structured logs: one JSON object per line, readable in Vercel's log view and searchable.
 * NEVER pass personal data (names, contacts, emails, notes, IPs) to these functions: log ids and references only.
 */
type Fields = Record<string, string | number | boolean | null | undefined>;

function write(level: "info" | "warn" | "error", msg: string, fields: Fields = {}) {
  const line = JSON.stringify({ level, msg, time: new Date().toISOString(), ...fields });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.info(line);
}

export const log = {
  info: (msg: string, fields?: Fields) => write("info", msg, fields),
  warn: (msg: string, fields?: Fields) => write("warn", msg, fields),
  error: (msg: string, err?: unknown, fields?: Fields) => {
    write("error", msg, {
      ...fields,
      error: err instanceof Error ? `${err.name}: ${err.message}`.slice(0, 300) : String(err).slice(0, 300),
    });
    // Also report to Sentry when it's configured (no-op otherwise).
    if (process.env.SENTRY_DSN) {
      import("@sentry/nextjs")
        .then((Sentry) => Sentry.captureException(err ?? new Error(msg), { extra: { msg, ...fields } }))
        .catch(() => {});
    }
  },
};
