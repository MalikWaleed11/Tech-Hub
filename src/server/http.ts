import "server-only";
import { NextResponse } from "next/server";
import type { z } from "zod";

export function json(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return NextResponse.json(data, { status, headers: { "cache-control": "no-store", ...headers } });
}

/** Reads a JSON body with a size cap, so huge payloads are rejected before parsing. */
export async function readJson(req: Request, maxBytes = 20_000): Promise<unknown | undefined> {
  const length = Number(req.headers.get("content-length") ?? "0");
  if (length > maxBytes) return undefined;
  const text = await req.text();
  if (text.length > maxBytes) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** Turns Zod issues into { field: message } using the first path segment that names a form field. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const path = issue.path.filter((p) => typeof p === "string") as string[];
    const field = path[path.length - 1] ?? "form";
    if (!out[field]) out[field] = issue.message;
  }
  return out;
}

/** Same-origin check for browser POSTs (defence in depth on top of SameSite cookies and JSON bodies). */
export function sameOrigin(req: Request, appUrl: string): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser clients; protected by validation and rate limits
  try {
    const o = new URL(origin);
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    return o.host === host || o.origin === new URL(appUrl).origin;
  } catch {
    return false;
  }
}
