import { NextResponse } from "next/server";
import { recordOpen } from "@/lib/greetings";
import { allow } from "@/lib/rateLimit";

export const runtime = "nodejs";

/** Counts one open of an unlocked greeting. Always answers 204 so it can never break the reveal. */
export async function POST(req: Request, { params }: { params: { slug: string } }) {
  try {
    if (await allow(req, "open", 120, 3600)) await recordOpen(params.slug);
  } catch (e) {
    console.error("[record open]", e);
  }
  return new NextResponse(null, { status: 204 });
}
