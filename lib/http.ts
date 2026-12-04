import { createHash } from "node:crypto";

/** Client IP from headers a platform sets itself. The leftmost x-forwarded-for entry is client-controlled, so it is never used. */
export function clientIp(req: Request): string {
  const h = req.headers;
  const ip = h.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip")?.trim();
  if (ip) return ip;
  return process.env.NODE_ENV === "production" ? "unknown" : "dev";
}
export const hashIp = (ip: string) => createHash("sha256").update(`wishora:${ip}`).digest("hex").slice(0, 32);

type Parsed = { ok: true; data: unknown } | { ok: false; status: number; error: string };

/** Reads and parses a JSON body, aborting as soon as it exceeds maxBytes (does not trust Content-Length alone). */
export async function readJsonLimited(req: Request, maxBytes: number): Promise<Parsed> {
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > maxBytes) return { ok: false, status: 413, error: "Request too large." };
  if (!(req.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) return { ok: false, status: 415, error: "Invalid request." };
  if (!req.body) return { ok: false, status: 400, error: "Invalid request." };
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) { await reader.cancel(); return { ok: false, status: 413, error: "Request too large." }; }
      chunks.push(value);
    }
    const text = new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks));
    return { ok: true, data: JSON.parse(text) };
  } catch {
    return { ok: false, status: 400, error: "Invalid request." };
  }
}

import { NextResponse } from "next/server";
import { ConfigError } from "./supabase";

/** Maps an unexpected server failure to a friendly response; technical details stay in the server log. */
export function serverFailure(e: unknown, context: string, friendly: string) {
  console.error(`[${context}]`, e);
  if (e instanceof ConfigError) return NextResponse.json({ error: "Wishoraa is temporarily unavailable. Please try again later." }, { status: 503 });
  return NextResponse.json({ error: friendly }, { status: 500 });
}
