"use client";

import { useEffect, useState } from "react";
import Icon from "./Icon";
import { getAudio } from "@/lib/audio";
import { useAudioState } from "@/lib/useAudio";
import type { MusicTrack } from "@/lib/music";

export function Visualizer({ active }: { active: boolean }) {
  return <span className={`viz ${active ? "on" : ""}`} aria-hidden="true"><i /><i /><i /><i /></span>;
}

/** Recipient-side controls. Only rendered for greetings with music enabled. */
export default function MusicPlayer({ track }: { track: MusicTrack }) {
  const a = useAudioState();
  const audio = getAudio();
  const [volumeOk, setVolumeOk] = useState(false);
  useEffect(() => { setVolumeOk(getAudio()?.volumeSupported ?? false); }, []);
  const mine = a.src === track.src;
  const playing = mine && a.status === "playing";

  if (mine && a.status === "error") {
    return <p className="font-body-sm text-body-sm text-on-surface-variant text-center" role="status">The music couldn’t be loaded, but your greeting is complete.</p>;
  }
  const toggle = () => {
    if (!audio) return;
    if (!mine || a.status === "idle" || a.status === "blocked") void audio.play(track.src);
    else if (playing) audio.pause(); else audio.resume();
  };
  const btn = "w-10 h-10 rounded-full flex items-center justify-center bg-surface-container-high text-on-surface hover:bg-surface-bright transition-colors";
  return (
    <div className="inline-flex flex-wrap items-center justify-center gap-3 rounded-full bg-surface-container-high/90 backdrop-blur-md pl-3 pr-4 py-2 text-primary" role="group" aria-label={`Background music: ${track.name}`}>
      <button type="button" onClick={toggle} className={btn} aria-label={playing ? "Pause music" : "Play music"}><Icon name={playing ? "pause" : "play_arrow"} className="text-[22px]" /></button>
      <Visualizer active={playing} />
      <span className="font-label-lg text-label-lg text-on-surface max-w-[12rem] truncate">{a.status === "loading" && mine ? "Loading…" : track.name}</span>
      <button type="button" onClick={() => audio?.setMuted(!a.muted)} className={btn} aria-label={a.muted ? "Unmute" : "Mute"} aria-pressed={a.muted}><Icon name={a.muted ? "volume_off" : "volume_up"} className="text-[20px]" /></button>
      {volumeOk && (
        <label className="inline-flex items-center gap-2 text-on-surface-variant">
          <span className="sr-only">Volume</span>
          <input type="range" min={0} max={1} step={0.05} value={a.volume} onChange={(e) => audio?.setVolume(Number(e.target.value))} className="w-24 accent-[#f2ca50]" aria-label="Volume" />
        </label>
      )}
    </div>
  );
}
