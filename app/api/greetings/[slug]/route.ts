import { NextResponse } from "next/server";
import { deleteGreeting } from "@/lib/greetings";
import { allow } from "@/lib/rateLimit";
import { serverFailure } from "@/lib/http";

export const runtime = "nodejs";

export async function DELETE(req: Request, { params }: { params: { slug: string } }) {
  const token = req.headers.get("x-delete-token") ?? "";
  if (!token || token.length > 100) return NextResponse.json({ error: "Missing delete key." }, { status: 401 });
  try {
    if (!(await allow(req, "delete", 20, 3600))) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
    const r = await deleteGreeting(params.slug, token);
    if (r === "deleted") return NextResponse.json({ ok: true });
    if (r === "missing") return NextResponse.json({ error: "Greeting not found." }, { status: 404 });
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  } catch (e) {
    return serverFailure(e, "delete greeting", "Could not delete. Please try again.");
  }
}
