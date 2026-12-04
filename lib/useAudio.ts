"use client";

import { useSyncExternalStore } from "react";
import { getAudio, SERVER_AUDIO_STATE, type AudioState } from "./audio";

const subscribe = (cb: () => void) => getAudio()?.subscribe(cb) ?? (() => {});
export function useAudioState(): AudioState {
  return useSyncExternalStore(
    subscribe,
    () => getAudio()?.getState() ?? SERVER_AUDIO_STATE,
    () => SERVER_AUDIO_STATE,
  );
}
