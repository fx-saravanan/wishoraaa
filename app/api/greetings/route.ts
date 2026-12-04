import { NextResponse } from "next/server";
import { createGreeting } from "@/lib/greetings";
import { validateWish } from "@/lib/validation";
import { allow } from "@/lib/rateLimit";
import { readJsonLimited, serverFailure } from "@/lib/http";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await readJsonLimited(req, 4096);
  if (!body.ok) return NextResponse.json({ error: body.error }, { status: body.status });

  const result = validateWish(body.data);
  if (!result.ok) return NextResponse.json({ error: "Please fix the highlighted fields.", errors: result.errors }, { status: 422 });

  try {
    if (!(await allow(req, "create", 10, 3600))) return NextResponse.json({ error: "You’ve created a lot of wishes recently. Please try again later." }, { status: 429 });
    const { slug, deleteToken } = await createGreeting(result.data);
    return NextResponse.json({ slug, deleteToken }, { status: 201 });
  } catch (e) {
    return serverFailure(e, "create greeting", "We couldn’t save your wish. Please try again.");
  }
}
