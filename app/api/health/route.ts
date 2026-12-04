import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Liveness probe for uptime monitors. Does not touch the database. */
export function GET() {
  return NextResponse.json({ ok: true, app: "wishoraa", time: new Date().toISOString() }, { headers: { "Cache-Control": "no-store" } });
}
