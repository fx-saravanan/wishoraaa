import Icon from "./Icon";
import AmbientFx from "./AmbientFx";
import { getTemplate } from "@/lib/templates";
import { NEW_YEAR } from "@/lib/utils";

/** Template-styled greeting used in the live preview (mirrors what the recipient sees). */
export default function GreetingCard({ sender, receiver, message, relationship, template, musicLabel }: {
  sender: string; receiver: string; message: string; relationship: string; template: string; musicLabel: string | null;
}) {
  const t = getTemplate(template);
  const center = t.align === "center";
  return (
    <div className={`relative overflow-hidden rounded-xl p-6 md:p-8 flex flex-col gap-6 min-h-[340px] ${t.frameClass}`} style={{ background: t.gradient }}>
      <AmbientFx kind={t.ambient} accent={t.accent} count={10} />
      <div className="relative flex items-center justify-between gap-3">
        <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm uppercase">{relationship}</span>
        <span className="font-label-sm text-label-sm text-on-surface-variant truncate">{t.name}</span>
      </div>
      <div className={`relative flex flex-col gap-3 ${center ? "text-center items-center" : "text-left"}`}>
        <span className="font-label-sm text-label-sm uppercase tracking-widest" style={{ color: t.accent }}>Happy New Year {NEW_YEAR}</span>
        <h3 className={`font-headline-md text-headline-md text-on-surface break-words ${t.headingClass}`}>
          Dearest <span style={{ color: t.accent }}>{receiver || "Friend"}</span>,
        </h3>
        <p className="font-body-lg text-body-lg text-on-surface/90 whitespace-pre-line break-words">{message || "Your message will appear here…"}</p>
      </div>
      <div className="relative mt-auto flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="font-label-sm text-label-sm uppercase text-on-surface-variant">With warmth,</div>
          <div className="font-headline-sm text-headline-sm text-on-surface truncate">{sender || "You"}</div>
        </div>
        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-high/80 text-primary font-label-sm text-label-sm"><Icon name="redeem" className="text-[16px]" /> Golden Gift Box</span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-high/80 text-on-surface-variant font-label-sm text-label-sm max-w-[200px]">
            <Icon name={musicLabel ? "music_note" : "volume_off"} className="text-[16px] text-primary" /> <span className="truncate">{musicLabel ?? "Silent greeting"}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
