import type { Template } from "@/lib/templates";

const GLYPH: Record<Template["ambient"], { ch: string[]; mode: "rise" | "fall" | "twinkle" }> = {
  embers: { ch: ["•", "✦"], mode: "rise" },
  sparkles: { ch: ["✦", "✧"], mode: "twinkle" },
  hearts: { ch: ["♥", "♡"], mode: "rise" },
  stars: { ch: ["✦", "·", "✧"], mode: "twinkle" },
  confetti: { ch: ["■", "●", "▲", "◆"], mode: "fall" },
  bells: { ch: ["✦", "♪"], mode: "rise" },
};

/** Lightweight CSS-only particles; deterministic positions so server and client markup match. */
export default function AmbientFx({ kind, accent, count = 14 }: { kind: Template["ambient"]; accent: string; count?: number }) {
  const g = GLYPH[kind];
  return (
    <div className={`fx ${g.mode === "fall" ? "fx-fall" : g.mode === "twinkle" ? "fx-twinkle" : ""}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const style = {
          "--x": `${(i * 37 + 11) % 96}%`, "--y": `${(i * 53 + 7) % 90}%`, "--s": `${10 + ((i * 7) % 10)}px`,
          "--d": `${7 + ((i * 5) % 7)}s`, "--delay": `${-((i * 3) % 9)}s`,
          "--c": kind === "confetti" ? ["#ffe088", "#d5bbff", "#f4a6c8", "#9ad7ff"][i % 4] : accent,
        } as React.CSSProperties;
        return <span key={i} style={style}>{g.ch[i % g.ch.length]}</span>;
      })}
    </div>
  );
}
