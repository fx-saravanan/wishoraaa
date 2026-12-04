import { db } from "./supabase";
import { clientIp, hashIp } from "./http";

// Fallback only (used if the shared limiter is unreachable). Per-instance, best effort.
const local = new Map<string, number[]>();
function localAllow(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const recent = (local.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) { local.set(key, recent); return false; }
  recent.push(now); local.set(key, recent);
  if (local.size > 5000) local.clear();
  return true;
}

/** Shared (Supabase-backed) rate limit that works across serverless instances. Returns true if the request is allowed. */
export async function allow(req: Request, bucket: string, max: number, windowSeconds: number): Promise<boolean> {
  const key = `${bucket}:${hashIp(clientIp(req))}`;
  try {
    const { data, error } = await db().rpc("rate_limit_hit", { p_key: key, p_max: max, p_window_seconds: windowSeconds });
    if (error) throw new Error(error.message);
    return data === true;
  } catch (e) {
    console.error("shared rate limit unavailable, using local fallback", e);
    return localAllow(key, max, windowSeconds * 1000);
  }
}
