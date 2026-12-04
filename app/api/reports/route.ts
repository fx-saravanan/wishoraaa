import { NextResponse } from "next/server";
import { createReport } from "@/lib/greetings";
import { validateReport } from "@/lib/validation";
import { allow } from "@/lib/rateLimit";
import { readJsonLimited, serverFailure } from "@/lib/http";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await readJsonLimited(req, 2048);
  if (!body.ok) return NextResponse.json({ error: body.error }, { status: body.status });
  const v = validateReport(body.data);
  if (!v.ok) return NextResponse.json({ error: v.error }, { status: 422 });
  try {
    if (!(await allow(req, "report", 5, 3600))) return NextResponse.json({ error: "Too many reports. Please try again later." }, { status: 429 });
    const r = await createReport(v.data);
    if (r === "missing") return NextResponse.json({ error: "That greeting no longer exists." }, { status: 404 });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    return serverFailure(e, "create report", "We couldn’t send your report. Please try again.");
  }
}
