"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Icon from "./Icon";
import { clearDeleteToken, listDeleteTokens, whatsappUrl } from "@/lib/utils";
import { getTemplate } from "@/lib/templates";

type Item = { slug: string; status: "ok" | "deleted" | "missing"; receiver?: string; template?: string; views?: number; unlockAt?: string | null };

export default function MyWishes() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState("");

  async function load() {
    setError("");
    const slugs = Object.keys(listDeleteTokens()).reverse().slice(0, 20); // newest first
    if (!slugs.length) { setItems([]); return; }
    try {
      const res = await fetch("/api/greetings/status", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slugs }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Could not load your wishes.");
      const byId = new Map<string, Item>((json.items as Item[]).map((i) => [i.slug, i]));
      setItems(slugs.map((s) => byId.get(s) ?? { slug: s, status: "missing" as const }));
    } catch (e) {
      setError(e instanceof TypeError ? "We couldn’t reach Wishoraa. Check your connection and try again." : e instanceof Error ? e.message : "Could not load your wishes.");
      setItems([]);
    }
  }
  useEffect(() => { void load(); }, []);

  const link = (slug: string) => `${window.location.origin}/w/${slug}`;
  async function copy(slug: string) {
    try { await navigator.clipboard.writeText(link(slug)); setCopied(slug); setTimeout(() => setCopied(""), 2000); } catch { /* clipboard unavailable */ }
  }
  async function remove(slug: string) {
    const token = listDeleteTokens()[slug];
    if (!token) return;
    setBusy(slug); setError("");
    try {
      const res = await fetch(`/api/greetings/${slug}`, { method: "DELETE", headers: { "x-delete-token": token } });
      if (!res.ok && res.status !== 404) throw new Error((await res.json().catch(() => ({}))).error || "Could not delete.");
      clearDeleteToken(slug);
      setItems((l) => (l ? l.filter((i) => i.slug !== slug) : l));
      setConfirm("");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not delete."); }
    setBusy("");
  }
  function forget(slug: string) { clearDeleteToken(slug); setItems((l) => (l ? l.filter((i) => i.slug !== slug) : l)); }

  if (items === null) return <div className="h-40 rounded-xl bg-surface-container animate-pulse" />;
  const btn = "inline-flex items-center gap-1.5 rounded-full bg-surface-container-high px-4 py-2 font-label-lg text-label-lg text-on-surface hover:bg-surface-bright transition-colors";

  return (
    <div className="flex flex-col gap-4">
      {error && <p className="rounded-lg bg-error-container/40 px-4 py-3 font-body-sm text-body-sm text-on-error-container" role="alert">{error}</p>}
      {items.length === 0 && !error && (
        <div className="rounded-xl bg-surface-container p-8 text-center flex flex-col items-center gap-4">
          <Icon name="redeem" className="text-primary text-[40px]" />
          <p className="font-body-lg text-body-lg text-on-surface-variant">You haven’t created any wishes on this device yet.</p>
          <Link href="/create" className="inline-flex items-center gap-2 rounded-full bg-primary-container text-on-primary-container px-6 py-3 font-label-lg text-label-lg hover:bg-primary hover:text-on-primary transition-colors">Create your first wish</Link>
        </div>
      )}
      {items.map((i) => {
        if (i.status !== "ok") {
          return (
            <div key={i.slug} className="rounded-xl bg-surface-container p-5 flex items-center justify-between gap-4">
              <span className="font-body-md text-body-md text-on-surface-variant">{i.status === "deleted" ? "This greeting was deleted." : "This greeting is no longer available."}</span>
              <button type="button" onClick={() => forget(i.slug)} className="font-label-lg text-label-lg text-primary">Remove from list</button>
            </div>
          );
        }
        const t = getTemplate(i.template ?? "");
        const sealed = !!i.unlockAt && Date.parse(i.unlockAt) > Date.now();
        const views = i.views ?? 0;
        return (
          <article key={i.slug} className="rounded-xl bg-surface-container overflow-hidden">
            <div className="h-1.5" style={{ background: t.gradient }} />
            <div className="p-5 md:p-6 flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-on-surface break-words">For {i.receiver}</h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">{t.name} · {t.category}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high font-label-sm text-label-sm text-primary-fixed"><Icon name={sealed ? "lock_clock" : "lock_open"} className="text-[16px]" /> {sealed ? "Sealed" : "Unlocked"}</span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high font-label-sm text-label-sm text-on-surface-variant"><Icon name="visibility" className="text-[16px]" /> {views === 0 ? "Not opened yet" : `Opened ${views}×`}</span>
                </div>
              </div>
              {i.unlockAt && <p className="font-body-sm text-body-sm text-on-surface-variant">{sealed ? "Unlocks" : "Unlocked"} {new Date(i.unlockAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</p>}
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => copy(i.slug)} className={btn}><Icon name={copied === i.slug ? "check" : "content_copy"} className="text-[18px]" /> {copied === i.slug ? "Copied" : "Copy link"}</button>
                <a href={whatsappUrl(`A New Year surprise is waiting for you 🎁 ${link(i.slug)}`)} target="_blank" rel="noopener noreferrer" className={btn}><Icon name="chat" className="text-[18px]" /> WhatsApp</a>
                <Link href={`/success/${i.slug}`} className={btn}><Icon name="share" className="text-[18px]" /> More options</Link>
                <Link href={`/w/${i.slug}`} className={btn}><Icon name="visibility" className="text-[18px]" /> View</Link>
                <span className="grow" />
                {confirm === i.slug ? (
                  <span className="flex items-center gap-3" role="alertdialog" aria-label="Confirm deletion">
                    <button type="button" onClick={() => remove(i.slug)} disabled={busy === i.slug} className="rounded-full bg-error-container px-4 py-2 font-label-lg text-label-lg text-on-error-container disabled:opacity-60">{busy === i.slug ? "Deleting…" : "Yes, delete"}</button>
                    <button type="button" onClick={() => setConfirm("")} className="font-label-lg text-label-lg text-on-surface-variant">Cancel</button>
                  </span>
                ) : (
                  <button type="button" onClick={() => setConfirm(i.slug)} className="inline-flex items-center gap-1.5 font-label-lg text-label-lg text-error hover:underline"><Icon name="delete" className="text-[18px]" /> Delete</button>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
