#!/usr/bin/env python3
"""Generates Wishoraa's six original background tracks (procedural synthesis, no samples).
All output is original work created for this project; released CC0 / public domain.
Requires: python3, numpy, scipy, ffmpeg.  Usage: python3 scripts/generate-audio.py
These are simple synthesised arrangements — swap in professionally produced tracks with the
same filenames in public/audio/ whenever you have them (see README)."""
import numpy as np, subprocess, os
from scipy.io import wavfile

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "audio")
rng = np.random.default_rng(11)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
CH = {"M": [0, 4, 7], "m": [0, 3, 7], "m7": [0, 3, 7, 10], "M7": [0, 4, 7, 11], "m9": [0, 3, 7, 10, 14], "M9": [0, 4, 7, 11, 14], "d13": [0, 4, 10, 14]}
chord = lambda root, kind, off=0: [root + off + i for i in CH[kind]]

def t_of(n): return np.arange(n) / SR
def adsr(n, a, r):
    e = np.ones(n); na = max(1, int(a * SR)); nr = max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e

def piano(f, dur, vel=0.5):
    n = int((dur + 1.2) * SR); t = t_of(n); y = np.zeros(n)
    for k in range(1, 8):
        y += (1 / k ** 1.25) * np.sin(2 * np.pi * f * k * t * (1 + 0.0004 * k * k)) * np.exp(-t * (1.1 + 0.9 * k) / (1 + dur * 0.6))
    y *= np.minimum(1, t / 0.004); return y * vel
def pluck(f, dur, vel=0.5):
    n = int((dur + 0.6) * SR); t = t_of(n); y = np.zeros(n)
    for k in range(1, 11): y += (1 / k) * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (2.0 + 2.2 * k))
    return y * np.minimum(1, t / 0.002) * vel
def pad(f, dur, vel=0.3, a=0.7, r=1.0):
    n = int((dur + r) * SR); t = t_of(n); y = np.zeros(n)
    for d, amp in ((-0.004, 1), (0, 1), (0.004, 1), (1.0, 0.35)):
        y += amp * np.sin(2 * np.pi * f * (1 + d) * t + 0.3 * np.sin(2 * np.pi * 0.2 * t))
    y *= 1 + 0.08 * np.sin(2 * np.pi * 4.8 * t)
    return y / 3 * adsr(n, a, r) * vel
def bell(f, vel=0.3, tau=2.2):
    n = int(5 * SR); t = t_of(n); y = np.zeros(n)
    for r, a in ((1, 1), (2.0, .55), (2.76, .4), (5.4, .22), (8.93, .12)): y += a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (tau / (1 + 0.5 * (r - 1))))
    return y * np.minimum(1, t / 0.003) * vel
def kick(vel=0.9):
    t = t_of(int(0.3 * SR)); return np.sin(2 * np.pi * (45 * t + 75 * (1 - np.exp(-t * 25)) / 25)) * np.exp(-t * 14) * vel
def noise_hit(dur, vel, hp=True, tau=30):
    n = int(dur * SR); x = rng.standard_normal(n)
    if hp: x = np.diff(x, prepend=0)
    return x * np.exp(-t_of(n) * tau) * vel

class Mix:
    def __init__(self, seconds): self.n = int(seconds * SR); self.b = np.zeros(self.n)
    def add(self, sound, at):
        i = int(at * SR)
        if i < 0: return
        end = min(self.n, i + len(sound))
        if end > i: self.b[i:end] += sound[: end - i]
        if i + len(sound) > self.n:  # wrap tail so the track loops without a gap
            tail = sound[self.n - i:]; self.b[: len(tail)] += tail[: self.n]

def reverb(x, wet, secs=2.2):
    n = int(secs * SR); ir = rng.standard_normal(n) * np.exp(-t_of(n) / (secs / 4.5))
    ir = np.convolve(ir, np.ones(8) / 8, "same")
    ext = np.concatenate([x, np.zeros(n)]); y = np.fft.irfft(np.fft.rfft(ext) * np.fft.rfft(ir / np.sqrt((ir ** 2).sum()), len(ext)), len(ext))
    y *= np.abs(x).max() / (np.abs(y).max() + 1e-9)
    out = y[: len(x)].copy(); out[: n] += y[len(x):][: n] if len(y) - len(x) >= n else 0
    return (1 - wet) * x + wet * out

def finish(name, m, wet):
    y = reverb(m.b, wet); y = y / (np.abs(y).max() + 1e-9) * 0.8
    wav = os.path.join(OUT, name + ".wav"); wavfile.write(wav, SR, (y * 32767).astype(np.int16))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-ac", "1", "-b:a", "72k", os.path.join(OUT, name + ".mp3")], check=True)
    os.remove(wav)

def humanize(): return rng.uniform(-0.008, 0.008)

def romantic():  # 72 BPM, Am–F–C–G: soft piano arpeggios, strings, lyrical melody
    bpm = 72; beat = 60 / bpm; bars = 16; m = Mix(bars * 4 * beat)
    prog = [(45, "m"), (41, "M"), (48, "M"), (43, "M")]
    for b in range(bars):
        root, kind = prog[b % 4]; ch = chord(root, kind, 24); t0 = b * 4 * beat
        m.add(piano(hz(root + 12), 2 * beat, .55), t0); m.add(piano(hz(root + 19), 2 * beat, .4), t0 + 2 * beat)
        for i in range(8): m.add(piano(hz(ch[[0, 1, 2, 1, 2, 1, 2, 1][i]]), beat, .32), t0 + i * beat / 2 + humanize())
        for n in chord(root, kind, 12): m.add(pad(hz(n), 4 * beat, .16, 1.0, 1.2), t0)
        if b % 8 >= 4:
            for q, d in enumerate([2, 1, 2, 0]): m.add(piano(hz(chord(root, kind, 36)[d]), beat, .45), t0 + q * beat)
    finish("velvet-candlelight", m, .32)

def friendship():  # 112 BPM, G–D–Em–C: acoustic strums, shaker, bouncy bass
    bpm = 112; beat = 60 / bpm; bars = 16; m = Mix(bars * 4 * beat)
    prog = [(43, "M"), (50, "M"), (52, "m"), (48, "M")]; penta = [67, 69, 71, 74, 76, 79]
    for b in range(bars):
        root, kind = prog[b % 4]; t0 = b * 4 * beat; ch = chord(root, kind, 12) + [root + 19]
        for s in (0, 1.5, 2, 3, 3.5):
            for j, n in enumerate(ch): m.add(pluck(hz(n), .4, .22 if s % 1 == 0 else .15), t0 + s * beat + j * .012)
        for i in range(8): m.add(noise_hit(.06, .05, True, 60), t0 + i * beat / 2)
        for s in (0, 2): m.add(pluck(hz(root), beat, .5), t0 + s * beat)
        if b % 8 >= 4:
            for q in range(4): m.add(pluck(hz(penta[(b * 3 + q * 2) % 6]), beat * .9, .35), t0 + q * beat)
    finish("sunny-side-up", m, .18)

def family():  # 80 BPM, F–Dm–Bb–C: warm piano, string pad, gentle melody
    bpm = 80; beat = 60 / bpm; bars = 16; m = Mix(bars * 4 * beat)
    prog = [(41, "M"), (38, "m"), (46, "M"), (48, "M")]
    for b in range(bars):
        root, kind = prog[b % 4]; t0 = b * 4 * beat; ch = chord(root, kind, 24)
        m.add(piano(hz(root + 12), 2 * beat, .6), t0); m.add(piano(hz(root + 24), 2 * beat, .35), t0 + 2 * beat)
        for q in range(4): m.add(piano(hz(ch[[0, 2, 1, 2][q]]), beat, .34), t0 + q * beat + humanize())
        for n in chord(root, kind, 12): m.add(pad(hz(n), 4 * beat, .2, .9, 1.1), t0)
        if b % 8 >= 4:
            for q, d in enumerate([2, 2, 1, 0]): m.add(pad(hz(chord(root, kind, 36)[d]), beat * .95, .22, .12, .5), t0 + q * beat)
    finish("hearth-and-home", m, .28)

def celebration():  # 128 BPM, D–A–Bm–G: four-on-the-floor, claps, bells, bright arps
    bpm = 128; beat = 60 / bpm; bars = 16; m = Mix(bars * 4 * beat)
    prog = [(50, "M"), (45, "M"), (47, "m"), (43, "M")]
    for b in range(bars):
        root, kind = prog[b % 4]; t0 = b * 4 * beat; ch = chord(root, kind, 24)
        for q in range(4):
            m.add(kick(), t0 + q * beat)
            m.add(noise_hit(.09, .12, True, 45), t0 + (q + .5) * beat)
            if q in (1, 3): m.add(noise_hit(.18, .35, False, 18), t0 + q * beat)
            m.add(pluck(hz(root), beat / 2, .45), t0 + (q + .5) * beat)
        for i in range(16): m.add(pluck(hz(ch[[0, 1, 2, 1][i % 4]] + (12 if i % 8 >= 4 else 0)), beat / 4, .2), t0 + i * beat / 4)
        if b >= 2: m.add(bell(hz(ch[2] + 12), .3, 1.4), t0); m.add(bell(hz(ch[0] + 24), .22, 1.4), t0 + 2 * beat)
    finish("midnight-countdown", m, .15)

def elegant():  # 64 BPM, Dm9–G13–Cmaj9–Fmaj7: sparse sophisticated piano, cello-like strings
    bpm = 64; beat = 60 / bpm; bars = 16; m = Mix(bars * 4 * beat)
    prog = [(38, "m9"), (43, "d13"), (48, "M9"), (41, "M7")]
    for b in range(bars):
        root, kind = prog[b % 4]; t0 = b * 4 * beat
        m.add(piano(hz(root + 12), 3 * beat, .6), t0)
        for j, n in enumerate(chord(root, kind, 24)[1:]): m.add(piano(hz(n), 2 * beat, .3), t0 + 1.5 * beat + j * .03)
        for n in (root + 12, root + 19): m.add(pad(hz(n), 4 * beat, .22, 1.4, 1.6), t0)
        if b % 4 in (1, 3): m.add(piano(hz(chord(root, kind, 36)[(b // 4 + 2) % 4]), 2 * beat, .4), t0 + 2.5 * beat)
    finish("gilded-evening", m, .4)

def magical():  # 60 BPM, C lydian: ambient pads, shimmering bells
    bpm = 60; beat = 60 / bpm; bars = 16; m = Mix(bars * 4 * beat)
    prog = [(48, "M9"), (50, "M"), (52, "m7"), (43, "M9")]; scale = [72, 74, 76, 79, 81, 83, 84, 86]
    for b in range(bars):
        root, kind = prog[b % 4]; t0 = b * 4 * beat
        for n in chord(root, kind, 0) + chord(root, kind, 12): m.add(pad(hz(n), 4 * beat, .17, 1.6, 2.0), t0)
        m.add(pad(hz(root - 12), 4 * beat, .25, 1.0, 2.0), t0)
        for i in range(8):
            if rng.random() < .6: m.add(bell(hz(scale[rng.integers(0, len(scale))]), .2, 2.6), t0 + i * beat / 2 + humanize())
        if b % 4 == 0: m.add(bell(hz(scale[0] + 12), .28, 3.4), t0)
    finish("stardust-bells", m, .5)

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for f in (romantic, friendship, family, celebration, elegant, magical): print("rendering", f.__name__, flush=True); f()
