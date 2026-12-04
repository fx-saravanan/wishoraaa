import Link from "next/link";
import Icon from "./Icon";
import SafeImage from "./SafeImage";
import { trackForTemplate } from "@/lib/music";
import type { Template } from "@/lib/templates";

export default function TemplateCard({ t, index }: { t: Template; index?: number }) {
  return (
    <article className="group flex flex-col rounded-xl bg-surface-container overflow-hidden transition-transform hover:-translate-y-1">
      <div className="relative h-48 overflow-hidden" style={{ background: t.gradient }}>
        {t.image && <SafeImage src={t.image} sizes="(max-width:768px) 100vw, 400px" className="transition-transform duration-500 group-hover:scale-105" />}
        <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-transparent to-transparent" />
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-surface-container-lowest/80 backdrop-blur-md font-label-sm text-label-sm uppercase text-primary-fixed">{t.category}</span>
        {index !== undefined && <span className="absolute top-3 right-3 font-headline-sm text-headline-sm text-primary/80">{String(index + 1).padStart(2, "0")}</span>}
        <p className="absolute bottom-3 left-4 right-4 font-headline-sm text-headline-sm italic text-on-surface/90 line-clamp-2">“{t.quote.replace(/[“”]/g, "")}”</p>
      </div>
      <div className="flex flex-col gap-2 p-6 flex-1">
        <h3 className="font-headline-sm text-headline-sm text-on-surface">{t.name}</h3>
        <p className="font-body-sm text-body-sm text-on-surface-variant">{t.description}</p>
        <p className="inline-flex items-center gap-1.5 font-label-sm text-label-sm text-primary-fixed"><Icon name="music_note" className="text-[16px]" /> Music: {trackForTemplate(t.id).name}</p>
        <Link href={`/create?template=${t.id}`} className="mt-auto pt-3 inline-flex items-center gap-1.5 font-label-lg text-label-lg text-primary hover:gap-2.5 transition-all">
          Use Template <Icon name="arrow_forward" className="text-[18px]" />
        </Link>
      </div>
    </article>
  );
}
