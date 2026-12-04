"use client";

// One shared HTMLAudioElement for the whole app, so two streams can never play at once.
// Audio only starts from a user gesture (callers invoke play() inside click handlers).

export type AudioStatus = "idle" | "loading" | "playing" | "paused" | "blocked" | "error";
export type AudioState = { src: string | null; status: AudioStatus; muted: boolean; volume: number };

const SERVER_STATE: AudioState = { src: null, status: "idle", muted: false, volume: 0.7 };

class Controller {
  private el: HTMLAudioElement | null = null;
  private state: AudioState = { ...SERVER_STATE };
  private subs = new Set<() => void>();
  private fadeTimer: ReturnType<typeof setInterval> | null = null;
  private resumeOnVisible = false;
  private token = 0;

  constructor() {
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (this.state.status === "playing") { this.resumeOnVisible = true; this.el?.pause(); this.set({ status: "paused" }); }
      } else if (this.resumeOnVisible) {
        this.resumeOnVisible = false;
        this.el?.play().then(() => this.set({ status: "playing" })).catch(() => this.set({ status: "paused" }));
      }
    });
    window.addEventListener("pagehide", () => this.stop());
  }

  getState = () => this.state;
  subscribe = (fn: () => void) => { this.subs.add(fn); return () => { this.subs.delete(fn); }; };
  private set(p: Partial<AudioState>) { this.state = { ...this.state, ...p }; this.subs.forEach((f) => f()); }

  /** iOS Safari ignores programmatic volume; detect so the UI can hide the slider. */
  get volumeSupported() {
    const a = new Audio(); a.volume = 0.5; return a.volume === 0.5;
  }

  private fadeTo(target: number, ms: number, done?: () => void) {
    if (this.fadeTimer) clearInterval(this.fadeTimer);
    const el = this.el; if (!el) return;
    if (!this.volumeSupported || ms <= 0) { el.volume = target; done?.(); return; }
    const from = el.volume, steps = Math.max(1, Math.round(ms / 50)); let i = 0;
    this.fadeTimer = setInterval(() => {
      i++; el.volume = Math.min(1, Math.max(0, from + (target - from) * (i / steps)));
      if (i >= steps) { clearInterval(this.fadeTimer!); this.fadeTimer = null; done?.(); }
    }, 50);
  }

  private release() {
    if (this.fadeTimer) { clearInterval(this.fadeTimer); this.fadeTimer = null; }
    if (this.el) { this.el.pause(); this.el.removeAttribute("src"); this.el.load(); this.el = null; }
  }

  /** Stops anything playing, then starts `src` with a fade-in. Must be called from a user gesture. */
  async play(src: string, fadeMs = 1200) {
    const mine = ++this.token;
    this.release();
    const el = new Audio();
    el.preload = "auto"; el.loop = true; el.volume = 0; el.muted = this.state.muted;
    el.addEventListener("error", () => { if (this.el === el) this.set({ status: "error" }); });
    this.el = el;
    this.set({ src, status: "loading" });
    el.src = src;
    try {
      await el.play();
      if (mine !== this.token) return;
      this.set({ status: "playing" });
      this.fadeTo(this.state.volume, fadeMs);
    } catch (e) {
      if (mine !== this.token) return;
      this.set({ status: (e as DOMException)?.name === "NotAllowedError" ? "blocked" : "error" });
    }
  }

  pause() {
    if (!this.el || this.state.status !== "playing") return;
    this.fadeTo(0, 350, () => { this.el?.pause(); this.set({ status: "paused" }); });
  }
  resume() {
    const el = this.el; if (!el) return;
    el.play().then(() => { this.set({ status: "playing" }); this.fadeTo(this.state.volume, 600); }).catch(() => this.set({ status: "blocked" }));
  }
  stop() { this.token++; this.release(); this.set({ src: null, status: "idle" }); }
  setMuted(muted: boolean) { if (this.el) this.el.muted = muted; this.set({ muted }); }
  setVolume(v: number) { const volume = Math.min(1, Math.max(0, v)); if (this.el && this.state.status === "playing") this.el.volume = volume; this.set({ volume }); }
}

let instance: Controller | null = null;
export const getAudio = () => (typeof window === "undefined" ? null : (instance ??= new Controller()));
export const SERVER_AUDIO_STATE = SERVER_STATE;
