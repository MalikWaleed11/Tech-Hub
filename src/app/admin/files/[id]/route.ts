import { get } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { getAdmin } from "@/server/auth";
import { db } from "@/server/db";
import { uploads } from "@/server/db/schema";

export const runtime = "nodejs";

/** Streams a client's private file to you. Only the signed-in owner can open it. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return new Response("Not found", { status: 404 });
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Not found", { status: 404 });
  const [file] = await db().select().from(uploads).where(eq(uploads.id, id));
  if (!file) return new Response("Not found", { status: 404 });
  const blob = await get(file.pathname, { access: "private" });
  if (!blob) return new Response("File is missing from storage", { status: 410 });
  const name = (file.originalName ?? file.pathname.split("/").pop() ?? "file").replace(/["\r\n]/g, "");
  return new Response(blob.stream, {
    headers: {
      "content-type": file.contentType,
      "content-disposition": `inline; filename="${name}"`,
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
