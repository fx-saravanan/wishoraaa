import { Suspense } from "react";
import type { Metadata } from "next";
import fs from "node:fs";
import path from "node:path";
import CreateWishForm from "@/components/CreateWishForm";
import { TRACKS } from "@/lib/music";

export const metadata: Metadata = { title: "Create Wish — WISHORAA" };

export default function CreatePage() {
  // Only offer tracks whose audio file actually exists in public/audio.
  const availableTrackIds = TRACKS.filter((t) => fs.existsSync(path.join(process.cwd(), "public", t.src))).map((t) => t.id);
  return (
    <section className="relative">
      <div className="absolute inset-x-0 top-0 h-96 glow-purple pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-6 lg:px-12 py-12 lg:py-16">
        <div className="mb-10 max-w-2xl">
          <div className="font-label-sm text-label-sm uppercase tracking-widest text-primary-fixed mb-2">01 / Bespoke Studio</div>
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg text-on-surface mb-3">Craft Your New Year Keepsake</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant">Compose a luminous greeting, pick a canvas, optionally add music, and preview every detail in real time.</p>
        </div>
        <Suspense fallback={<div className="h-96 rounded-xl bg-surface-container animate-pulse" />}>
          <CreateWishForm availableTrackIds={availableTrackIds} />
        </Suspense>
      </div>
    </section>
  );
}
