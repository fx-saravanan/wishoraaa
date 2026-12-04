import { NextResponse } from "next/server";
import { getStats } from "@/lib/greetings";
import { allow } from "@/lib/rateLimit";
import { readJsonLimited, serverFailure } from "@/lib/http";

export const runtime = "nodejs";

/** Message-free status for the greetings created on this device (powers "My Wishes"). */
export async function POST(req: Request) {
  const body = await readJsonLimited(req, 2048);
  if (!body.ok) return NextResponse.json({ error: body.error }, { status: body.status });
  const raw = (body.data as { slugs?: unknown } | null)?.slugs;
  const slugs = Array.isArray(raw) ? raw.filter((s): s is string => typeof s === "string").slice(0, 20) : [];
  try {
    if (!(await allow(req, "status", 60, 3600))) return NextResponse.json({ error: "Please try again in a little while." }, { status: 429 });
    return NextResponse.json({ items: await getStats(slugs) }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return serverFailure(e, "greeting status", "We couldn’t load your wishes. Please try again.");
  }
}
