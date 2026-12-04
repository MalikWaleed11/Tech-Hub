import { getAdmin } from "@/server/auth";
import { exportAll, exportClient, toCsv } from "@/server/data";
import { db } from "@/server/db";
import { adminAudit } from "@/server/db/schema";

export const runtime = "nodejs";

/** Downloads: everything as JSON, one table as CSV, or one client's data. Owner only, and logged. */
export async function GET(req: Request) {
  const admin = await getAdmin();
  if (!admin) return new Response("Not found", { status: 404 });
  const url = new URL(req.url);
  const stamp = new Date().toISOString().slice(0, 10);
  const clientId = url.searchParams.get("client");
  const headers = (name: string, type: string) => ({
    "content-type": type,
    "content-disposition": `attachment; filename="${name}"`,
    "cache-control": "no-store",
  });

  if (clientId) {
    const data = await exportClient(clientId);
    if (!data) return new Response("Not found", { status: 404 });
    await db()
      .insert(adminAudit)
      .values({ actor: admin.id, action: "client_exported", targetType: "client", targetId: clientId });
    return new Response(JSON.stringify(data, null, 2), {
      headers: headers(`client-${stamp}.json`, "application/json"),
    });
  }

  const all = await exportAll();
  await db()
    .insert(adminAudit)
    .values({ actor: admin.id, action: "data_exported", detail: { format: url.searchParams.get("format") } });
  if (url.searchParams.get("format") === "csv") {
    const table = url.searchParams.get("table") ?? "orders";
    const rows = (all as unknown as Record<string, Record<string, unknown>[]>)[table];
    if (!Array.isArray(rows)) return new Response("Unknown table", { status: 400 });
    return new Response(`﻿${toCsv(rows)}`, {
      headers: headers(`${table}-${stamp}.csv`, "text/csv; charset=utf-8"),
    });
  }
  return new Response(JSON.stringify(all, null, 2), {
    headers: headers(`tech-hub-launch-${stamp}.json`, "application/json"),
  });
}
