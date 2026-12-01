/** Shared result shape for the public form endpoints. */
export type SubmitError =
  | { kind: "validation"; fields: Record<string, string> }
  | { kind: "rate_limited" }
  | { kind: "bot" }
  | { kind: "server" }
  | { kind: "network" };

export type SubmitResult<T> = { ok: true; data: T } | { ok: false; error: SubmitError };

/** POSTs JSON and maps every failure to something the form can explain in plain words. */
export async function postJson<T>(
  url: string,
  body: unknown,
  headers: Record<string, string> = {},
): Promise<SubmitResult<T>> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
    });
  } catch {
    return { ok: false, error: { kind: "network" } };
  }
  let json: unknown = null;
  try {
    json = await res.json();
  } catch {
    // Non-JSON error page: treated as a server error below.
  }
  if (res.ok) return { ok: true, data: json as T };
  const code = (json as { error?: string } | null)?.error;
  if (res.status === 429) return { ok: false, error: { kind: "rate_limited" } };
  if (code === "bot") return { ok: false, error: { kind: "bot" } };
  if (res.status === 400 || res.status === 422) {
    const fields = (json as { fields?: Record<string, string> } | null)?.fields ?? {};
    return { ok: false, error: { kind: "validation", fields } };
  }
  return { ok: false, error: { kind: "server" } };
}
