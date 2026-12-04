"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import GiftBox3D from "./GiftBoxLoader";
import AmbientFx from "./AmbientFx";
import MusicPlayer from "./MusicPlayer";
import Icon from "./Icon";
import { getAudio } from "@/lib/audio";
import { getTemplate } from "@/lib/templates";
import { getTrack } from "@/lib/music";
import { NEW_YEAR, getDeleteToken } from "@/lib/utils";
import type { Greeting } from "@/lib/types";

export default function RevealExperience({ greeting }: { greeting: Greeting }) {
  const [opened, setOpened] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [note, setNote] = useState("");
  const cardRef = useRef<HTMLDivElement>(null);
  const t = getTemplate(greeting.template);
  const track = greeting.musicEnabled ? getTrack(greeting.musicTrackId) : null; // null => silent greeting, no audio is ever loaded
  const center = t.align === "center";

  useEffect(() => { if (revealed) cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }, [revealed]);
  useEffect(() => () => getAudio()?.stop(), []);

  // Called from a tap/click, so browsers (including iOS and Android) allow audio to start.
  const open = (withSound: boolean) => {
    if (opened) return;
    setOpened(true);
    // Count the open, but not when the sender previews their own greeting (their browser holds the delete key).
    if (!getDeleteToken(greeting.slug)) void fetch(`/api/greetings/${greeting.slug}/open`, { method: "POST", keepalive: true }).catch(() => {});
    if (withSound && track) void getAudio()?.play(track.src, 1500);
  };
  const replay = () => { getAudio()?.stop(); setRevealed(false); setOpened(false); window.scrollTo({ top: 0, behavior: "smooth" }); };

  async function share() {
    const url = window.location.href;
    const text = `${greeting.sender} sent ${greeting.receiver} a New Year surprise 🎁`;
    try {
      if (navigator.share) { await navigator.share({ title: "WISHORAA", text, url }); return; }
      await navigator.clipboard.writeText(url);
      setNote("Link copied!"); setTimeout(() => setNote(""), 2000);
    } catch { /* share dismissed */ }
  }

  const primary = "inline-flex items-center gap-2 rounded-full bg-primary-container text-on-primary-container px-8 py-4 font-title-md text-title-md hover:bg-primary hover:text-on-primary transition-colors shadow-[0_0_30px_rgba(212,175,55,0.35)]";
  const secondary = "inline-flex items-center gap-2 rounded-full bg-surface-container-high text-on-surface px-6 py-3 font-label-lg text-label-lg hover:bg-surface-bright transition-colors";

  return (
    <section className="relative overflow-hidden" style={{ background: t.gradient }}>
      <div className="absolute inset-0 glow-purple pointer-events-none" />
      <AmbientFx kind={t.ambient} accent={t.accent} count={18} />
      <div className="relative max-w-3xl mx-auto px-6 py-10 flex flex-col items-center gap-6">
        <div className="w-full flex items-center justify-between font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant">
          <span>Wishoraa Edition • {NEW_YEAR}</span>
          <span style={{ color: t.accent }}>{t.name}</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-high/80 backdrop-blur-md font-body-md text-body-md text-on-surface text-center">
          <Icon name="auto_awesome" className="text-primary text-[20px]" />
          {opened ? `Happy New Year, ${greeting.receiver}!` : "Someone has a special surprise for you!"}
        </motion.div>

        <div className="relative w-full h-[min(60vh,440px)] min-h-[300px]">
          <GiftBox3D opened={opened} onTap={() => open(!!track)} onOpened={() => setRevealed(true)} className="absolute inset-0 cursor-pointer rounded-xl" />
        </div>

        {!opened && (
          <div className="flex flex-col items-center gap-3">
            <p className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant">Tap to open your surprise</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <motion.button type="button" onClick={() => open(!!track)} whileTap={{ scale: 0.96 }} className={primary}>
                <Icon name={track ? "music_note" : "redeem"} /> {track ? "Open with music" : "Open Your Gift"}
              </motion.button>
              {track && <button type="button" onClick={() => open(false)} className={secondary}><Icon name="volume_off" className="text-[18px]" /> Open without sound</button>}
            </div>
            {track && <p className="font-body-sm text-body-sm text-on-surface-variant">🎵 This greeting includes music: {track.name}</p>}
          </div>
        )}

        <div className="sr-only" aria-live="polite">{revealed ? `Your greeting from ${greeting.sender} is revealed.` : ""}</div>

        {revealed && (
          <motion.div ref={cardRef} initial={{ opacity: 0, y: 32, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.8, ease: "easeOut" }}
            className={`w-full rounded-xl bg-surface-container/90 backdrop-blur-xl p-6 md:p-10 flex flex-col gap-6 ${t.frameClass}`}>
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 font-label-sm text-label-sm uppercase tracking-widest" style={{ color: t.accent }}><span className="w-2 h-2 rounded-full" style={{ background: t.accent }} /> Personalised Keepsake</span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm uppercase"><Icon name="celebration" className="text-[16px]" /> Happy New Year {NEW_YEAR}</span>
            </div>
            <div className={`flex flex-col gap-6 ${center ? "text-center items-center" : "text-left"}`}>
              <h1 className={`font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg break-words ${t.headingClass}`} style={{ color: t.accent }}>Happy New Year, {greeting.receiver}!</h1>
              <p className="font-body-lg text-body-lg text-on-surface whitespace-pre-line break-words">{greeting.message}</p>
              <div className="font-headline-md text-headline-md italic break-words" style={{ color: t.accent }}>— {greeting.sender}</div>
            </div>
            {track && <div className="flex justify-center"><MusicPlayer track={track} /></div>}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button type="button" onClick={replay} className={secondary}><Icon name="replay" className="text-[18px]" /> Replay</button>
              <button type="button" onClick={share} className={secondary}><Icon name="ios_share" className="text-[18px]" /> {note || "Share this greeting"}</button>
              <Link href={`/create?from=${encodeURIComponent(greeting.receiver)}&to=${encodeURIComponent(greeting.sender)}&template=${t.id}`} className={secondary}><Icon name="reply" className="text-[18px]" /> Send a wish back</Link>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl bg-surface-container-low p-5">
              <div className="flex items-center gap-3 font-body-md text-body-md text-on-surface-variant"><Icon name="auto_awesome" className="text-primary" /> Inspired by this keepsake? Craft your own.</div>
              <Link href="/create" className="shrink-0 inline-flex items-center gap-2 rounded-full bg-secondary-container text-on-secondary-container px-6 py-3 font-label-lg text-label-lg hover:brightness-125 transition">Create Your Own Wish <Icon name="arrow_forward" className="text-[18px]" /></Link>
            </div>
            <Link href={`/report/${greeting.slug}`} className="self-center font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface underline underline-offset-4">Report this greeting</Link>
          </motion.div>
        )}
      </div>
    </section>
  );
}
