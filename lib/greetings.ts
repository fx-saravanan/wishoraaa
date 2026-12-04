import { randomBytes, createHash, timingSafeEqual } from "node:crypto";
import { cache } from "react";
import { db } from "./supabase";
import { SLUG_RE, type ReportInput, type WishInput } from "./validation";
import type { Greeting, GreetingLookup } from "./types";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
const makeSlug = () => Array.from(randomBytes(10), (b) => ALPHABET[b % ALPHABET.length]).join("");
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createGreeting(input: WishInput): Promise<{ slug: string; deleteToken: string }> {
  const deleteToken = randomBytes(24).toString("base64url");
  const row = {
    sender: input.sender, receiver: input.receiver, relationship: input.relationship, message: input.message, template: input.template,
    music_enabled: input.musicEnabled, music_mode: input.musicMode, music_track_id: input.musicTrackId, unlock_at: input.unlockAt,
    delete_token_hash: hash(deleteToken),
  };
  for (let attempt = 0; attempt < 4; attempt++) {
    const slug = makeSlug();
    const { error } = await db().from("greetings").insert({ slug, ...row });
    if (!error) return { slug, deleteToken };
    if (error.code !== "23505") throw new Error(error.message); // retry only on slug collision
  }
  throw new Error("Could not generate a unique link.");
}

const COLUMNS = "slug, sender, receiver, relationship, message, template, music_enabled, music_mode, music_track_id, unlock_at, view_count";

/** Distinguishes a live greeting, a deleted one (tombstone) and a link that never existed. Throws on DB failure. */
export const getGreeting = cache(async (slug: string): Promise<GreetingLookup> => {
  if (!SLUG_RE.test(slug)) return { status: "missing" };
  const { data, error } = await db().from("greetings").select(COLUMNS).eq("slug", slug).maybeSingle();
  if (error) throw new Error(error.message);
  if (data) {
    const g: Greeting = {
      slug: data.slug, sender: data.sender, receiver: data.receiver, relationship: data.relationship, message: data.message, template: data.template,
      musicEnabled: data.music_enabled === true, musicMode: data.music_enabled ? data.music_mode : null, musicTrackId: data.music_enabled ? data.music_track_id : null,
      unlockAt: data.unlock_at ?? null, views: typeof data.view_count === "number" ? data.view_count : 0,
    };
    return { status: "ok", greeting: g };
  }
  const { data: gone, error: e2 } = await db().from("deleted_greetings").select("slug").eq("slug", slug).maybeSingle();
  if (e2) throw new Error(e2.message);
  return { status: gone ? "deleted" : "missing" };
});

export async function deleteGreeting(slug: string, token: string): Promise<"deleted" | "forbidden" | "missing"> {
  if (!SLUG_RE.test(slug)) return "missing";
  const { data, error } = await db().from("greetings").select("delete_token_hash").eq("slug", slug).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return "missing";
  const a = Buffer.from(hash(token), "hex");
  const b = Buffer.from(data.delete_token_hash as string, "hex");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return "forbidden";
  const { error: delErr } = await db().from("greetings").delete().eq("slug", slug);
  if (delErr) throw new Error(delErr.message);
  // Tombstone (slug only, no content) so the link shows "deleted" instead of "invalid".
  await db().from("deleted_greetings").upsert({ slug }, { onConflict: "slug" });
  return "deleted";
}

export async function createReport(r: ReportInput): Promise<"ok" | "missing"> {
  const { data, error } = await db().from("greetings").select("slug").eq("slug", r.slug).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return "missing";
  const { error: insErr } = await db().from("reports").insert({ slug: r.slug, reason: r.reason, details: r.details || null });
  if (insErr) throw new Error(insErr.message);
  return "ok";
}

/** True while a greeting is still sealed. Evaluated on the server so the message never reaches the browser early. */
export const isLocked = (g: Pick<Greeting, "unlockAt">, now = Date.now()) => !!g.unlockAt && Date.parse(g.unlockAt) > now;

/** Counts one open of an unlocked greeting. Best effort: failures are logged and ignored. */
export async function recordOpen(slug: string): Promise<void> {
  if (!SLUG_RE.test(slug)) return;
  const { error } = await db().rpc("greeting_opened", { p_slug: slug });
  if (error) throw new Error(error.message);
}

export type GreetingStat = { slug: string; status: "ok" | "deleted" | "missing"; receiver?: string; template?: string; views?: number; unlockAt?: string | null };

/** Minimal, message-free info for the "My Wishes" page. */
export async function getStats(slugs: string[]): Promise<GreetingStat[]> {
  const valid = Array.from(new Set(slugs.filter((s) => SLUG_RE.test(s)))).slice(0, 20);
  if (!valid.length) return [];
  const { data, error } = await db().from("greetings").select("slug, receiver, template, view_count, unlock_at").in("slug", valid);
  if (error) throw new Error(error.message);
  type Row = { slug: string; receiver: string; template: string; view_count: number | null; unlock_at: string | null };
  const found = new Map(((data ?? []) as Row[]).map((r) => [r.slug, r] as const));
  const missing = valid.filter((s) => !found.has(s));
  let gone = new Set<string>();
  if (missing.length) {
    const { data: d2, error: e2 } = await db().from("deleted_greetings").select("slug").in("slug", missing);
    if (e2) throw new Error(e2.message);
    gone = new Set((d2 ?? []).map((r) => r.slug as string));
  }
  return valid.map((slug) => {
    const r = found.get(slug);
    if (r) return { slug, status: "ok", receiver: r.receiver, template: r.template, views: r.view_count ?? 0, unlockAt: r.unlock_at ?? null };
    return { slug, status: gone.has(slug) ? "deleted" : "missing" };
  });
}
