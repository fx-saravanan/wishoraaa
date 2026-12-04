"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "./Icon";
import { clearDeleteToken, getDeleteToken, mailtoUrl, smsUrl, telegramUrl, whatsappUrl, xUrl } from "@/lib/utils";

export default function ShareActions({ slug, sender, receiver, theme, shareUrl, music, unlockAt, views }: { slug: string; sender: string; receiver: string; theme: string; shareUrl: string; music: string; unlockAt: string | null; views: number }) {
  const router = useRouter();
  const url = shareUrl;
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [unlockText, setUnlockText] = useState("");
  const sealed = !!unlockAt && Date.parse(unlockAt) > Date.now();
  const pitch = `${sender} sent ${receiver} a New Year surprise 🎁`;

  useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
    setToken(getDeleteToken(slug));
    if (unlockAt) setUnlockText(new Date(unlockAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }));
  }, [slug, unlockAt]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } finally { ta.remove(); }
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function remove() {
    if (!token) return;
    setDeleting(true); setError("");
    try {
      const res = await fetch(`/api/greetings/${slug}`, { method: "DELETE", headers: { "x-delete-token": token } });
      if (!res.ok && res.status !== 404) throw new Error((await res.json().catch(() => ({}))).error || "Could not delete.");
      clearDeleteToken(slug);
      router.push("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete.");
      setDeleting(false);
    }
  }

  const btn = "inline-flex items-center justify-center gap-2 rounded-full px-space-xl py-3 font-label-lg text-label-lg transition-all";
  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex items-center gap-3 rounded-xl bg-surface-container-high px-4 py-3">
        <Icon name="link" className="text-primary shrink-0" />
        <span className="font-body-md text-body-md text-on-surface truncate select-all" data-testid="share-url">{url}</span>
      </div>
      <div className="flex flex-col sm:flex-row flex-wrap gap-3">
        <button type="button" onClick={copy} className={`${btn} bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary`}>
          <Icon name={copied ? "check" : "content_copy"} className="text-[20px]" /> {copied ? "Copied!" : "Copy Link"}
        </button>
        <a href={whatsappUrl(`${sender} sent ${receiver} a New Year surprise 🎁 Open it here: ${url}`)} target="_blank" rel="noopener noreferrer" className={`${btn} bg-[#25D366] text-[#073b1c] hover:brightness-110`}>
          <Icon name="chat" className="text-[20px]" /> Share on WhatsApp
        </a>
        <a href={telegramUrl(url, pitch)} target="_blank" rel="noopener noreferrer" className={`${btn} bg-surface-container-high text-on-surface hover:bg-surface-bright`}><Icon name="send" className="text-[20px]" /> Telegram</a>
        <a href={smsUrl(`${pitch} Open it here: ${url}`)} className={`${btn} bg-surface-container-high text-on-surface hover:bg-surface-bright`}><Icon name="sms" className="text-[20px]" /> SMS</a>
        <a href={mailtoUrl(pitch, `Open your surprise here: ${url}`)} className={`${btn} bg-surface-container-high text-on-surface hover:bg-surface-bright`}><Icon name="mail" className="text-[20px]" /> Email</a>
        <a href={xUrl(url, pitch)} target="_blank" rel="noopener noreferrer" className={`${btn} bg-surface-container-high text-on-surface hover:bg-surface-bright`}><Icon name="share" className="text-[20px]" /> X</a>
        {canShare && (
          <button type="button" onClick={() => navigator.share({ title: "WISHORAA", text: `${sender} sent ${receiver} a New Year surprise 🎁`, url }).catch(() => {})} className={`${btn} bg-surface-container-high text-on-surface hover:bg-surface-bright`}>
            <Icon name="ios_share" className="text-[20px]" /> Share…
          </button>
        )}
        <Link href={`/w/${slug}`} className={`${btn} bg-surface-container-high text-on-surface hover:bg-surface-bright`}>
          <Icon name="visibility" className="text-[20px]" /> Preview Greeting
        </Link>
      </div>

      <dl className="grid grid-cols-2 gap-4 rounded-xl bg-surface-container-low p-5">
        <div><dt className="font-label-sm text-label-sm uppercase text-on-surface-variant">Theme</dt><dd className="font-title-md text-title-md text-on-surface">{theme}</dd></div>
        <div><dt className="font-label-sm text-label-sm uppercase text-on-surface-variant">Music</dt><dd className="font-title-md text-title-md text-on-surface">{music}</dd></div>
        <div><dt className="font-label-sm text-label-sm uppercase text-on-surface-variant">Status</dt><dd className="font-title-md text-title-md text-primary">{sealed ? "Sealed" : "Live & Ready"}</dd></div>
        <div><dt className="font-label-sm text-label-sm uppercase text-on-surface-variant">Opened</dt><dd className="font-title-md text-title-md text-on-surface">{views === 0 ? "Not yet" : `${views} ${views === 1 ? "time" : "times"}`}</dd></div>
        {unlockAt && <div className="col-span-2"><dt className="font-label-sm text-label-sm uppercase text-on-surface-variant">{sealed ? "Unlocks" : "Unlocked"}</dt><dd className="font-title-md text-title-md text-on-surface">{unlockText || "…"}</dd></div>}
      </dl>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <Link href="/create" className="inline-flex items-center gap-2 font-label-lg text-label-lg text-primary hover:text-primary-fixed"><Icon name="add_circle" className="text-[20px]" /> Create Another Wish</Link>
        {token && (confirming ? (
          <div className="flex items-center gap-3" role="alertdialog" aria-label="Confirm deletion">
            <span className="font-body-sm text-body-sm text-on-surface-variant">Delete this greeting permanently?</span>
            <button type="button" onClick={remove} disabled={deleting} className="rounded-full bg-error-container px-4 py-2 font-label-lg text-label-lg text-on-error-container disabled:opacity-60">{deleting ? "Deleting…" : "Yes, delete"}</button>
            <button type="button" onClick={() => setConfirming(false)} className="font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface">Cancel</button>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} className="inline-flex items-center gap-1.5 font-label-lg text-label-lg text-error hover:underline"><Icon name="delete" className="text-[18px]" /> Delete greeting</button>
        ))}
      </div>
      {error && <p className="font-body-sm text-body-sm text-error" role="alert">{error}</p>}
    </div>
  );
}
