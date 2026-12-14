import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { readRequestSession } from "@/lib/session";
import { readUsageStats } from "@/lib/usage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await readRequestSession(request);
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!isAdmin(session)) return NextResponse.json({ error: "not found" }, { status: 404 });
  try {
    return NextResponse.json(await readUsageStats(), { headers: { "cache-control": "no-store" } });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "database unavailable" }, { status: 503 });
  }
}
