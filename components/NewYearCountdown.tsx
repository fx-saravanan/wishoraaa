"use client";

import { useEffect, useState } from "react";
import Countdown from "./Countdown";
import { NEW_YEAR, newYearLocal } from "@/lib/utils";

/** Home-page countdown to midnight of the upcoming New Year, in the visitor's own time zone. */
export default function NewYearCountdown() {
  const [target, setTarget] = useState<number | null>(null);
  const [arrived, setArrived] = useState(false);
  useEffect(() => { setTarget(newYearLocal().getTime()); }, []);
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="font-label-sm text-label-sm uppercase tracking-widest text-primary-fixed">{arrived ? `Happy New Year ${NEW_YEAR}!` : `Midnight ${NEW_YEAR} is coming`}</div>
      {target !== null && !arrived ? <Countdown target={target} onDone={() => setArrived(true)} /> : arrived ? <p className="font-headline-md text-headline-md text-primary">It’s here — send your wishes now ✨</p> : <div className="h-[84px]" />}
    </div>
  );
}
