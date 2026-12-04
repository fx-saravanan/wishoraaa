"use client";

import { useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Icon from "./Icon";
import SafeImage from "./SafeImage";
import GreetingCard from "./GreetingCard";
import Link from "next/link";
import MusicSection, { PreviewButton, effectiveTrack, type MusicChoice } from "./MusicSection";
import { RELATIONSHIPS, type Relationship } from "@/lib/types";
import { QUICK_MESSAGES, TEMPLATES } from "@/lib/templates";
import { LIMITS, validateWish, type WishErrors } from "@/lib/validation";
import { NEW_YEAR, newYearLocal, saveDeleteToken } from "@/lib/utils";

const inputCls = "w-full rounded-lg bg-surface-container-high px-4 py-3 font-body-md text-body-md text-on-surface placeholder:text-outline border border-transparent focus:border-primary focus:outline-none transition-colors";
const Section = ({ n, title, icon, children, aside }: { n: string; title: string; icon: string; children: React.ReactNode; aside?: React.ReactNode }) => (
  <section className="rounded-xl bg-surface-container p-6 md:p-8 flex flex-col gap-5">
    <div className="flex items-center justify-between">
      <h2 className="font-label-sm text-label-sm uppercase tracking-widest text-primary-fixed">{n}. {title}</h2>
      {aside ?? <Icon name={icon} className="text-primary text-[20px]" />}
    </div>
    {children}
  </section>
);

export default function CreateWishForm({ availableTrackIds }: { availableTrackIds: string[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const initial = TEMPLATES.find((t) => t.id === params?.get("template"))?.id ?? TEMPLATES[0].id;

  const [sender, setSender] = useState((params?.get("from") ?? "").slice(0, LIMITS.name));
  const [receiver, setReceiver] = useState((params?.get("to") ?? "").slice(0, LIMITS.name));
  const [relationship, setRelationship] = useState<Relationship>("Friend");
  const [message, setMessage] = useState(QUICK_MESSAGES[0].text);
  const [template, setTemplate] = useState(initial);
  const [errors, setErrors] = useState<WishErrors>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const [music, setMusic] = useState<MusicChoice>({ enabled: false, mode: "automatic", manualTrackId: null });
  const track = effectiveTrack(music, template);
  const [lockMode, setLockMode] = useState<"now" | "newyear" | "custom">("now");
  const [customWhen, setCustomWhen] = useState("");

  // Resolve the delivery choice in the sender's own time zone (the browser's).
  function resolveUnlock(): { value: string | null; error?: string } {
    if (lockMode === "now") return { value: null };
    if (lockMode === "newyear") return { value: newYearLocal().toISOString() };
    const ms = customWhen ? new Date(customWhen).getTime() : NaN;
    return Number.isFinite(ms) ? { value: new Date(ms).toISOString() } : { value: null, error: "Pick a date and time." };
  }
  const unlock = resolveUnlock();
  const unlockLabel = unlock.value && Date.parse(unlock.value) > Date.now() ? new Date(unlock.value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : null;
  const minLocal = (() => { const d = new Date(Date.now() + 5 * 60_000); d.setSeconds(0, 0); return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16); })();

  async function submit() {
    setFormError("");
    if (submitting.current) return; // prevent duplicate submissions
    const u = resolveUnlock();
    const v = validateWish({ sender, receiver, relationship, message, template, musicEnabled: music.enabled, musicMode: music.enabled ? music.mode : null, musicTrackId: music.manualTrackId, unlockAt: u.value });
    if (!v.ok) { setErrors(u.error ? { ...v.errors, unlockAt: u.error } : v.errors); return; }
    if (u.error) { setErrors({ unlockAt: u.error }); return; }
    setErrors({});
    submitting.current = true;
    setBusy(true);
    try {
      const res = await fetch("/api/greetings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v.data) });
      const json = await res.json().catch(() => ({}));
      if (res.status === 422 && json.errors) { setErrors(json.errors); submitting.current = false; setBusy(false); return; }
      if (!res.ok) throw new Error(json.error || "Something went wrong.");
      saveDeleteToken(json.slug, json.deleteToken);
      router.push(`/success/${json.slug}`);
    } catch (e) {
      // Network failures surface as TypeError ("Failed to fetch"); never show raw technical text.
      setFormError(e instanceof TypeError ? "We couldn’t reach Wishoraa. Check your connection and try again — your wish is still here." : e instanceof Error ? e.message : "Something went wrong. Please try again.");
      submitting.current = false;
      setBusy(false);
    }
  }

  const err = (k: keyof WishErrors) => errors[k] && <p className="mt-1 font-body-sm text-body-sm text-error" role="alert">{errors[k]}</p>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
      <div className="lg:col-span-7 flex flex-col gap-gutter">
        <Section n="01" title="Recipients" icon="edit_note">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-2 font-label-lg text-label-lg text-on-surface">
              From (Sender Name)
              <input className={inputCls} value={sender} maxLength={LIMITS.name} placeholder="Your name" autoComplete="name" onChange={(e) => setSender(e.target.value)} aria-invalid={!!errors.sender} />
              {err("sender")}
            </label>
            <label className="flex flex-col gap-2 font-label-lg text-label-lg text-on-surface">
              To (Receiver Name)
              <input className={inputCls} value={receiver} maxLength={LIMITS.name} placeholder="Their name" onChange={(e) => setReceiver(e.target.value)} aria-invalid={!!errors.receiver} />
              {err("receiver")}
            </label>
          </div>
          <div>
            <div className="font-label-lg text-label-lg text-on-surface mb-2" id="rel-label">Relationship</div>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="rel-label">
              {RELATIONSHIPS.map((r) => (
                <button key={r} type="button" role="radio" aria-checked={relationship === r} onClick={() => setRelationship(r)}
                  className={`px-4 py-1.5 rounded-full font-label-lg text-label-lg transition-colors ${relationship === r ? "bg-primary-container text-on-primary-container" : "bg-surface-container-high text-on-surface-variant hover:text-on-surface"}`}>
                  {r}
                </button>
              ))}
            </div>
          </div>
        </Section>

        <Section n="02" title="Personalised Message" icon="edit"
          aside={<span className={`font-label-sm text-label-sm ${message.length > LIMITS.message ? "text-error" : "text-primary-fixed"}`}>{message.length} / {LIMITS.message}</span>}>
          <label className="flex flex-col gap-2 font-label-lg text-label-lg text-on-surface">
            Greeting Message
            <textarea className={`${inputCls} min-h-[150px] resize-y`} value={message} maxLength={LIMITS.message} onChange={(e) => setMessage(e.target.value)} aria-invalid={!!errors.message} />
            {err("message")}
          </label>
          <div>
            <div className="flex items-center gap-1.5 font-label-sm text-label-sm uppercase text-primary-fixed mb-2"><Icon name="auto_awesome" className="text-[16px]" /> Ready-Made Wishes</div>
            <div className="flex flex-wrap gap-2">
              {QUICK_MESSAGES.filter((q) => !q.rel || q.rel.includes(relationship)).map((q) => (
                <button key={q.label} type="button" onClick={() => setMessage(q.text)} className="px-4 py-1.5 rounded-full bg-surface-container-high text-on-surface-variant hover:text-on-surface font-body-sm text-body-sm transition-colors">{q.label}</button>
              ))}
            </div>
          </div>
        </Section>

        <Section n="03" title="Canvas & 3D Experience" icon="deployed_code">
          <div className="font-label-lg text-label-lg text-on-surface -mb-2">Template Selection</div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3" role="radiogroup" aria-label="Template">
            {TEMPLATES.map((t) => {
              const on = t.id === template;
              return (
                <button key={t.id} type="button" role="radio" aria-checked={on} onClick={() => setTemplate(t.id)}
                  className={`relative text-left rounded-xl p-2 transition-colors ${on ? "bg-surface-container-high ring-1 ring-primary" : "bg-surface-container-low hover:bg-surface-container-high"}`}>
                  <div className="relative h-20 rounded-lg overflow-hidden" style={{ background: t.gradient }}>
                    {t.image && <SafeImage src={t.image} sizes="(max-width:768px) 45vw, 200px" />}
                    {on && <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-primary flex items-center justify-center"><Icon name="check" className="text-on-primary text-[14px]" /></span>}
                  </div>
                  <div className="mt-2 font-title-md text-[15px] leading-5 text-on-surface">{t.name}</div>
                  <div className="font-body-sm text-body-sm text-on-surface-variant">{t.subtitle}</div>
                </button>
              );
            })}
          </div>
          {err("template")}
          <div>
            <div className="font-label-lg text-label-lg text-on-surface mb-2">3D Experience</div>
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-primary-container text-on-primary-container font-label-lg text-label-lg"><Icon name="redeem" className="text-[18px]" /> Golden Gift Box</span>
          </div>
        </Section>

        <Section n="04" title="Make your wish more special with music 🎵" icon="music_note">
          <MusicSection value={music} onChange={(m) => { setMusic(m); setErrors((x) => ({ ...x, musicTrackId: undefined })); }} template={template} availableIds={availableTrackIds} error={errors.musicTrackId ?? errors.musicMode} />
        </Section>

        <Section n="05" title="Surprise timing" icon="schedule">
          <p className="font-body-sm text-body-sm text-on-surface-variant -mt-2">Seal your wish so it opens exactly when you want. Until then, your recipient only sees a countdown — the message stays hidden.</p>
          <div className="flex flex-col gap-2" role="radiogroup" aria-label="Surprise timing">
            {([
              { id: "now", icon: "bolt", title: "Open right away", text: "They can open it as soon as they get the link." },
              { id: "newyear", icon: "celebration", title: `Unlock at midnight, New Year ${NEW_YEAR}`, text: "Sealed until the stroke of midnight in your time zone." },
              { id: "custom", icon: "event", title: "Pick a date & time", text: "Birthdays, anniversaries or any moment you choose." },
            ] as const).map((o) => (
              <button key={o.id} type="button" role="radio" aria-checked={lockMode === o.id} onClick={() => setLockMode(o.id)}
                className={`flex items-start gap-3 text-left rounded-xl p-4 transition-colors ${lockMode === o.id ? "bg-surface-container-high ring-1 ring-primary" : "bg-surface-container-low hover:bg-surface-container-high"}`}>
                <Icon name={o.icon} className="text-primary text-[22px] mt-0.5" />
                <span><span className="block font-title-md text-[15px] leading-5 text-on-surface">{o.title}</span><span className="block font-body-sm text-body-sm text-on-surface-variant">{o.text}</span></span>
              </button>
            ))}
          </div>
          {lockMode === "custom" && (
            <label className="flex flex-col gap-2 font-label-lg text-label-lg text-on-surface">
              Unlock date &amp; time
              <input type="datetime-local" className={inputCls} value={customWhen} min={minLocal} onChange={(e) => setCustomWhen(e.target.value)} aria-invalid={!!errors.unlockAt} />
            </label>
          )}
          {err("unlockAt")}
        </Section>
      </div>

      <aside className="lg:col-span-5 lg:sticky lg:top-28 rounded-xl bg-surface-container p-6 md:p-8 flex flex-col gap-5" aria-label="Live preview">
        <div className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-surface-container-high font-label-sm text-label-sm text-primary-fixed uppercase"><Icon name="visibility" className="text-[16px]" /> Live Preview</div>
        <GreetingCard sender={sender.trim()} receiver={receiver.trim()} message={message.trim()} relationship={relationship} template={template} musicLabel={track ? track.name : null} />
        {track && <div className="flex items-center justify-between gap-3 rounded-lg bg-surface-container-low px-4 py-3"><span className="font-body-sm text-body-sm text-on-surface-variant">Preview your music</span><PreviewButton track={track} /></div>}
        {unlockLabel && <div className="flex items-center gap-2 rounded-lg bg-surface-container-low px-4 py-3 font-body-sm text-body-sm text-on-surface-variant"><Icon name="lock_clock" className="text-primary text-[18px]" /> Sealed until {unlockLabel}</div>}
        {formError && <p className="rounded-lg bg-error-container/40 px-4 py-3 font-body-sm text-body-sm text-on-error-container" role="alert">{formError}</p>}
        <button type="button" onClick={submit} disabled={busy}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary-container text-on-primary-container py-4 font-label-lg text-label-lg uppercase hover:bg-primary hover:text-on-primary transition-all disabled:opacity-60 disabled:cursor-not-allowed shadow-[0_0_24px_rgba(212,175,55,0.25)]">
          {busy ? <><span className="w-4 h-4 rounded-full border-2 border-on-primary-container/30 border-t-on-primary-container animate-spin" /> Creating…</> : <><Icon name="auto_awesome" className="text-[20px]" /> Generate My Wish</>}
        </button>
        <p className="font-body-sm text-body-sm text-on-surface-variant text-center">Anyone with your greeting link can view it. <Link href="/privacy" className="text-primary underline underline-offset-4">Privacy &amp; reporting</Link></p>
      </aside>
    </div>
  );
}
