import type { Metadata } from "next";
import TemplateGallery from "@/components/TemplateGallery";
import Icon from "@/components/Icon";
import { TEMPLATES } from "@/lib/templates";
import { NEW_YEAR } from "@/lib/utils";

export const metadata: Metadata = { title: "Templates — WISHORAA" };

export default function TemplatesPage() {
  return (
    <section className="relative">
      <div className="absolute inset-x-0 top-0 h-96 glow-purple pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-6 lg:px-12 py-12 lg:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="font-label-sm text-label-sm uppercase tracking-widest text-primary-fixed mb-2">01 / Keepsake Collection</div>
            <h1 className="font-headline-lg-mobile text-headline-lg-mobile md:font-display-lg md:text-display-lg text-on-surface mb-3">Curated New Year Templates</h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant">Select a bespoke midnight canvas crafted with editorial typography, luminous starlight, and tactile glassmorphism.</p>
          </div>
          <div className="inline-flex items-center gap-2 self-start md:self-auto px-4 py-2 rounded-full bg-surface-container-high font-label-sm text-label-sm uppercase text-primary-fixed">
            <Icon name="auto_awesome" className="text-[16px]" /> {NEW_YEAR} Edition • {TEMPLATES.length} Signature Designs
          </div>
        </div>
        <TemplateGallery />
      </div>
    </section>
  );
}
