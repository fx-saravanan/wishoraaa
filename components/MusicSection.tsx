"use client";

import { useEffect } from "react";
import Icon from "./Icon";
import { Visualizer } from "./MusicPlayer";
import { getAudio } from "@/lib/audio";
import { useAudioState } from "@/lib/useAudio";
import { TRACKS, trackForTemplate, type MusicTrack } from "@/lib/music";
import type { MusicMode } from "@/lib/types";

export type MusicChoice = { enabled: boolean; mode: MusicMode; manualTrackId: string | null };

/** The track that will actually be attached to the greeting (null for a silent greeting). */
export function effectiveTrack(m: MusicChoice, template: string): MusicTrack | null {
  if (!m.enabled) return null;
  if (m.mode === "automatic") return trackForTemplate(template);
  return TRACKS.find((t) => t.id === m.manualTrackId) ?? null;
}

export function PreviewButton({ track, label }: { track: MusicTrack; label?: string }) {
  const a = useAudioState();
  const mine = a.src === track.src;
  const playing = mine && a.status === "playing";
  const failed = mine && a.status === "error";
  return (
    <button type="button" disabled={failed}
      onClick={(e) => { e.stopPropagation(); const au = getAudio(); if (!au) return; if (playing) au.pause(); else if (mine && a.status === "paused") au.resume(); else void au.play(track.src, 600); }}
      className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high px-3 py-1.5 font-label-sm text-label-sm text-primary hover:bg-surface-bright disabled:opacity-60 transition-colors"
      aria-label={`${playing ? "Pause" : "Play"} preview of ${track.name}`}>
      <Icon name={failed ? "error" : playing ? "pause" : "play_arrow"} className="text-[18px]" />
      {failed ? "Unavailable" : label ?? (playing ? "Pause" : "Preview")}
      {playing && <Visualizer active />}
    </button>
  );
}

const card = (on: boolean) => `text-left rounded-xl p-4 transition-colors ${on ? "bg-surface-container-high ring-1 ring-primary" : "bg-surface-container-low hover:bg-surface-container-high"}`;

export default function MusicSection({ value, onChange, template, availableIds, error }: {
  value: MusicChoice; onChange: (v: MusicChoice) => void; template: string; availableIds: string[]; error?: string;
}) {
  const available = TRACKS.filter((t) => availableIds.includes(t.id));
  const auto = trackForTemplate(template);
  const autoOk = availableIds.includes(auto.id);
  const none = available.length === 0;

  // Stop any preview when music is switched off or the section unmounts (navigation).
  useEffect(() => { if (!value.enabled) getAudio()?.stop(); }, [value.enabled]);
  useEffect(() => () => getAudio()?.stop(), []);

  const setEnabled = (enabled: boolean) => {
    if (!enabled) { onChange({ enabled: false, mode: "automatic", manualTrackId: null }); return; } // clears any selected track
    onChange({ enabled: true, mode: autoOk ? "automatic" : "manual", manualTrackId: null });
  };
  const track = effectiveTrack(value, template);

  return (
    <div className="flex flex-col gap-4">
      <div role="radiogroup" aria-label="Music" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button type="button" role="radio" aria-checked={!value.enabled} onClick={() => setEnabled(false)} className={card(!value.enabled)}>
          <div className="flex items-center gap-2 font-title-md text-title-md text-on-surface"><Icon name="volume_off" className="text-primary text-[20px]" /> Without Music</div>
          <div className="font-body-sm text-body-sm text-on-surface-variant">Silent greeting — all visuals and 3D effects included.</div>
        </button>
        <button type="button" role="radio" aria-checked={value.enabled} disabled={none} onClick={() => setEnabled(true)} className={`${card(value.enabled)} disabled:opacity-50 disabled:cursor-not-allowed`}>
          <div className="flex items-center gap-2 font-title-md text-title-md text-on-surface"><Icon name="music_note" className="text-primary text-[20px]" /> With Music</div>
          <div className="font-body-sm text-body-sm text-on-surface-variant">{none ? "Music isn’t available right now." : "Plays after your recipient taps to open."}</div>
        </button>
      </div>

      {value.enabled && (
        <div className="flex flex-col gap-4">
          <div role="radiogroup" aria-label="Music selection mode" className="inline-flex self-start rounded-full bg-surface-container-low p-1">
            {(["automatic", "manual"] as const).map((m) => (
              <button key={m} type="button" role="radio" aria-checked={value.mode === m} disabled={m === "automatic" && !autoOk}
                onClick={() => onChange({ ...value, mode: m })}
                className={`px-4 py-1.5 rounded-full font-label-lg text-label-lg transition-colors disabled:opacity-40 ${value.mode === m ? "bg-primary-container text-on-primary-container" : "text-on-surface-variant hover:text-on-surface"}`}>
                {m === "automatic" ? "Automatic" : "Choose Music"}
              </button>
            ))}
          </div>

          {value.mode === "automatic" ? (
            <div className="rounded-xl bg-surface-container-low p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-label-sm text-label-sm uppercase text-primary-fixed">Matched to your template · {auto.category}</div>
                <div className="font-title-md text-title-md text-on-surface">{auto.name}</div>
                <div className="font-body-sm text-body-sm text-on-surface-variant">{auto.description}</div>
              </div>
              <PreviewButton track={auto} />
            </div>
          ) : (
            <div className="flex flex-col gap-2" role="radiogroup" aria-label="Available tracks">
              {available.map((t) => {
                const on = value.manualTrackId === t.id;
                return (
                  <div key={t.id} role="radio" aria-checked={on} tabIndex={0}
                    onClick={() => onChange({ ...value, manualTrackId: t.id })}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onChange({ ...value, manualTrackId: t.id }); } }}
                    className={`cursor-pointer flex flex-wrap items-center justify-between gap-3 ${card(on)}`}>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 font-title-md text-title-md text-on-surface">{t.name}{on && <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label-sm text-label-sm">Selected</span>}</div>
                      <div className="font-label-sm text-label-sm uppercase text-primary-fixed">{t.category}</div>
                      <div className="font-body-sm text-body-sm text-on-surface-variant">{t.description}</div>
                    </div>
                    <PreviewButton track={t} />
                  </div>
                );
              })}
              {value.manualTrackId && (
                <button type="button" onClick={() => { onChange({ ...value, manualTrackId: null }); getAudio()?.stop(); }} className="self-start font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface underline underline-offset-4">Clear selection</button>
              )}
            </div>
          )}
          {track && <p className="font-body-sm text-body-sm text-on-surface-variant" aria-live="polite">Selected: <span className="text-primary">{track.name}</span> ({value.mode === "automatic" ? "automatic" : "your choice"})</p>}
          {error && <p className="font-body-sm text-body-sm text-error" role="alert">{error}</p>}
        </div>
      )}
    </div>
  );
}
