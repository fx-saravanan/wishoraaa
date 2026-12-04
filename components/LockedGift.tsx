"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import AmbientFx from "./AmbientFx";
import Countdown from "./Countdown";
import Icon from "./Icon";
import { getTemplate } from "@/lib/templates";
import { calendarUrl } from "@/lib/utils";

/** Sealed state of a timed greeting. The message itself is never sent to the browser until the server says it is unlocked. */
export default function LockedGift({ slug, sender, receiver, template, unlockAt }: { slug: string; sender: string; receiver: string; template: string; unlockAt: string }) {
  const router = useRouter();
  const t = getTemplate(template);
  const target = Date.parse(unlockAt);
  const [when, setWhen] = useState("");
  const [done, setDone] = useState(false);
  const retry = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => { setWhen(new Date(unlockAt).toLocaleString(undefined, { dateStyle: "full", timeStyle: "short" })); }, [unlockAt]);

  // When the clock reaches zero, ask the server again; keep asking until it agrees (covers small clock differences).
  useEffect(() => {
    if (!done) return;
    router.refresh();
    retry.current = setInterval(() => router.refresh(), 4000);
    return () => { if (retry.current) clearInterval(retry.current); };
  }, [done, router]);

  return (
    <section className="relative overflow-hidden min-h-[80vh] flex items-center justify-center px-6 py-16" style={{ background: t.gradient }}>
      <div className="absolute inset-0 glow-purple pointer-events-none" />
      <AmbientFx kind={t.ambient} accent={t.accent} count={16} />
      <div className="relative max-w-xl w-full text-center flex flex-col items-center gap-6">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6 }}
          className="w-28 h-28 rounded-full bg-surface-container-high/80 backdrop-blur-md flex items-center justify-center shadow-[0_0_60px_rgba(212,175,55,0.3)]">
          <Icon name={done ? "redeem" : "lock_clock"} className="text-[56px]" />
        </motion.div>
        <div className="font-label-sm text-label-sm uppercase tracking-widest" style={{ color: t.accent }}>{t.name}</div>
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg text-on-surface break-words">
          {sender} has sealed a surprise for {receiver}
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">
          {done ? "Unsealing your gift…" : "It opens when the countdown ends. No peeking — even we can’t see inside until then."}
        </p>
        <Countdown target={target} accent={t.accent} onDone={() => setDone(true)} />
        {when && <p className="font-body-sm text-body-sm text-on-surface-variant">Opens {when}</p>}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a href={calendarUrl(`Open your Wishoraa surprise from ${sender}`, unlockAt, `Your surprise is waiting: ${typeof window === "undefined" ? "" : window.location.origin}/w/${slug}`)} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-primary-container text-on-primary-container px-6 py-3 font-label-lg text-label-lg hover:bg-primary hover:text-on-primary transition-colors">
            <Icon name="event" className="text-[20px]" /> Remind me
          </a>
          <Link href="/create" className="inline-flex items-center gap-2 rounded-full bg-surface-container-high text-on-surface px-6 py-3 font-label-lg text-label-lg hover:bg-surface-bright transition-colors">
            Create your own wish
          </Link>
        </div>
      </div>
    </section>
  );
}
