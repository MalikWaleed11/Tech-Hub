import { auth } from "@/server/auth";

export const runtime = "nodejs";

export async function GET(req: Request) {
  return auth().handler(req);
}

export async function POST(req: Request) {
  return auth().handler(req);
}
