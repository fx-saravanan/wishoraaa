"use client";

import { useEffect, useRef, useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");

/** Live countdown to a timestamp. Renders placeholders until mounted so server and client markup match. */
export default function Countdown({ target, accent = "#f2ca50", onDone, compact = false }: { target: number; accent?: string; onDone?: () => void; compact?: boolean }) {
  const [left, setLeft] = useState<number | null>(null);
  const done = useRef(false);
  const cb = useRef(onDone);
  cb.current = onDone;

  useEffect(() => {
    done.current = false;
    const tick = () => {
      const ms = Math.max(0, target - Date.now());
      setLeft(ms);
      if (ms === 0 && !done.current) { done.current = true; cb.current?.(); }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);

  const s = left === null ? null : Math.floor(left / 1000);
  const parts = [
    { l: "Days", v: s === null ? "--" : String(Math.floor(s / 86400)) },
    { l: "Hours", v: s === null ? "--" : pad(Math.floor((s % 86400) / 3600)) },
    { l: "Min", v: s === null ? "--" : pad(Math.floor((s % 3600) / 60)) },
    { l: "Sec", v: s === null ? "--" : pad(s % 60) },
  ];
  return (
    <div className={`flex items-stretch justify-center ${compact ? "gap-2" : "gap-3 sm:gap-4"}`} role="timer" aria-live="off" aria-label={s === null ? "Countdown" : `${parts[0].v} days ${parts[1].v} hours ${parts[2].v} minutes ${parts[3].v} seconds remaining`}>
      {parts.map((p) => (
        <div key={p.l} className={`flex flex-col items-center rounded-xl bg-surface-container-high/80 backdrop-blur-md ${compact ? "min-w-[56px] px-2 py-2" : "min-w-[68px] sm:min-w-[84px] px-3 py-3"}`}>
          <span className={`font-headline-md text-headline-md tabular-nums ${compact ? "!text-[22px] !leading-7" : ""}`} style={{ color: accent }}>{p.v}</span>
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant">{p.l}</span>
        </div>
      ))}
    </div>
  );
}
