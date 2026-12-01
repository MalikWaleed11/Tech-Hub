/**
 * Runs once when the server starts.
 * - Checks every environment variable, so a missing secret stops the deploy instead of failing mid-order.
 * - Turns on Sentry error tracking for server code when SENTRY_DSN is set. Personal data is never sent.
 */
import type { Instrumentation } from "next";

export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { env } = await import("./server/env");
  const config = env();
  if (config.SENTRY_DSN) {
    const Sentry = await import("@sentry/nextjs");
    Sentry.init({
      dsn: config.SENTRY_DSN,
      environment: config.VERCEL_ENV ?? config.NODE_ENV,
      tracesSampleRate: 0,
      sendDefaultPii: false,
      beforeSend(event) {
        // Strip anything that could identify a client: request bodies, cookies, IPs, query strings.
        if (event.request) {
          delete event.request.data;
          delete event.request.cookies;
          delete event.request.query_string;
          if (event.request.headers) event.request.headers = {};
        }
        delete event.user;
        return event;
      },
    });
  }
}

export const onRequestError: Instrumentation.onRequestError = async (...args) => {
  if (!process.env.SENTRY_DSN) return;
  const Sentry = await import("@sentry/nextjs");
  Sentry.captureRequestError(...args);
};
