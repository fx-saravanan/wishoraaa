import type { Metadata } from "next";
import MyWishes from "@/components/MyWishes";

export const metadata: Metadata = { title: "My Wishes — WISHORAA", robots: { index: false } };

export default function MyWishesPage() {
  return (
    <section className="relative">
      <div className="absolute inset-x-0 top-0 h-96 glow-purple pointer-events-none" />
      <div className="relative max-w-3xl mx-auto px-6 py-12 lg:py-16">
        <div className="font-label-sm text-label-sm uppercase tracking-widest text-primary-fixed mb-2">Your keepsakes</div>
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg text-on-surface mb-3">My Wishes</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mb-8">Every greeting you created on this device, with its open count, unlock time and quick sharing. This list lives in your browser — clearing browser data removes it from here.</p>
        <MyWishes />
      </div>
    </section>
  );
}
