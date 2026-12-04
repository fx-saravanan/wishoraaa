import { RELATIONSHIPS, type MusicMode, type Relationship } from "./types";
import { TEMPLATES } from "./templates";
import { getTrack, trackForTemplate } from "./music";

export const LIMITS = { name: 40, message: 320, reportDetails: 300 } as const;
export const MAX_LOCK_DAYS = 366;
export const SLUG_RE = /^[A-Za-z0-9]{10}$/;
export const REPORT_REASONS = ["Offensive or hateful", "Harassment or bullying", "Spam or scam", "Other"] as const;

// Strip control characters, collapse whitespace in single-line fields.
const clean = (s: string, multiline = false) =>
  s
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(multiline ? /[ \t]+/g : /\s+/g, " ")
    .trim();

export type WishInput = {
  sender: string;
  receiver: string;
  relationship: Relationship;
  message: string;
  template: string;
  musicEnabled: boolean;
  musicMode: MusicMode | null;
  musicTrackId: string | null;
  unlockAt: string | null;
};
export type WishErrors = Partial<Record<keyof WishInput, string>>;

export function validateWish(raw: unknown): { ok: true; data: WishInput } | { ok: false; errors: WishErrors } {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const template = str(r.template);
  const musicEnabled = r.musicEnabled === true;
  const musicMode = str(r.musicMode);
  const data: WishInput = {
    sender: clean(str(r.sender)),
    receiver: clean(str(r.receiver)),
    relationship: str(r.relationship) as Relationship,
    message: clean(str(r.message), true),
    template,
    musicEnabled,
    musicMode: null,
    musicTrackId: null,
    unlockAt: null,
  };
  const errors: WishErrors = {};
  if (!data.sender) errors.sender = "Please enter your name.";
  else if (data.sender.length > LIMITS.name) errors.sender = `Max ${LIMITS.name} characters.`;
  if (!data.receiver) errors.receiver = "Please enter the receiver's name.";
  else if (data.receiver.length > LIMITS.name) errors.receiver = `Max ${LIMITS.name} characters.`;
  if (!RELATIONSHIPS.includes(data.relationship)) errors.relationship = "Choose a relationship.";
  if (!data.message) errors.message = "Please write a message.";
  else if (data.message.length > LIMITS.message) errors.message = `Max ${LIMITS.message} characters.`;
  const templateOk = TEMPLATES.some((t) => t.id === template);
  if (!templateOk) errors.template = "Choose a template.";

  if (musicEnabled) {
    if (musicMode === "automatic") {
      data.musicMode = "automatic";
      if (templateOk) data.musicTrackId = trackForTemplate(template).id; // server decides: always matches the template
    } else if (musicMode === "manual") {
      data.musicMode = "manual";
      const track = getTrack(str(r.musicTrackId));
      if (track) data.musicTrackId = track.id;
      else errors.musicTrackId = "Choose a track, or switch to Automatic.";
    } else {
      errors.musicMode = "Choose how to select your music.";
    }
  }
  // Optional timed reveal. A time that is already (nearly) past simply means "open right away".
  const rawUnlock = r.unlockAt;
  if (rawUnlock !== null && rawUnlock !== undefined && rawUnlock !== "") {
    const ms = typeof rawUnlock === "string" ? Date.parse(rawUnlock) : NaN;
    if (!Number.isFinite(ms)) errors.unlockAt = "Pick a valid date and time.";
    else if (ms > Date.now() + MAX_LOCK_DAYS * 86_400_000) errors.unlockAt = "Choose a time within the next year.";
    else if (ms > Date.now() + 60_000) data.unlockAt = new Date(ms).toISOString();
  }
  // Silent greeting: mode and track stay null regardless of what the client sent.
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}

export type ReportInput = { slug: string; reason: (typeof REPORT_REASONS)[number]; details: string };
export function validateReport(raw: unknown): { ok: true; data: ReportInput } | { ok: false; error: string } {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const slug = typeof r.slug === "string" ? r.slug : "";
  const reason = REPORT_REASONS.find((x) => x === r.reason);
  const details = clean(typeof r.details === "string" ? r.details : "", true);
  if (!SLUG_RE.test(slug)) return { ok: false, error: "Invalid greeting link." };
  if (!reason) return { ok: false, error: "Please choose a reason." };
  if (details.length > LIMITS.reportDetails) return { ok: false, error: `Details must be ${LIMITS.reportDetails} characters or fewer.` };
  return { ok: true, data: { slug, reason, details } };
}
