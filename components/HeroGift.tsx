"use client";

import { useEffect, useState } from "react";
import GiftBox3D from "./GiftBoxLoader";
import Icon from "./Icon";

export default function HeroGift() {
  const [opened, setOpened] = useState(false);

  // Close again a few seconds after opening so visitors can replay it.
  useEffect(() => {
    if (!opened) return;
    const t = setTimeout(() => setOpened(false), 5500);
    return () => clearTimeout(t);
  }, [opened]);

  return (
    <div className="relative w-full aspect-square max-h-[520px] mx-auto">
      <div className="absolute inset-0 glow-gold rounded-full pointer-events-none" />
      <GiftBox3D opened={opened} onTap={() => setOpened(true)} className="absolute inset-0 cursor-pointer" />
      <div className="absolute top-2 right-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-lowest/80 backdrop-blur-md">
        <Icon name="view_in_ar" className="text-primary text-[14px]" />
        <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">Interactive 3D</span>
      </div>
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant pointer-events-none">
        {opened ? "✦ Happy New Year ✦" : "Tap the gift to unbox"}
      </div>
    </div>
  );
}
