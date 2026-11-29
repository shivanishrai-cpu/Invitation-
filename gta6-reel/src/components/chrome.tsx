import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, CLAMP, EASE_OUT, FONT_BODY, SAFE, W } from "../design";
import { CUES, END_TITLE_AT, SCENES, TOTAL_FRAMES } from "../script";

/** Background layer: near-black plum with two slow, low glows. */
export const Backdrop: React.FC<{ warm?: number }> = ({ warm = 0 }) => {
  const f = useCurrentFrame();
  const dx = Math.sin(f / 140) * 6;
  const dy = Math.cos(f / 170) * 5;
  return (
    <AbsoluteFill
      style={{
        background: [
          `radial-gradient(ellipse 70% 40% at ${22 + dx}% ${18 + dy}%, rgba(141,92,255,0.16), transparent 70%)`,
          `radial-gradient(ellipse 80% 45% at ${80 - dx}% ${74 - dy}%, rgba(255,113,75,${0.08 + warm * 0.14}), transparent 72%)`,
          `linear-gradient(180deg, ${C.plum2} 0%, ${C.plum} 55%, ${C.plum} 100%)`,
        ].join(", "),
      }}
    />
  );
};

/** Foreground: light film grain, re-seeded every other frame (frame-driven, no timers). */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.055 }) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 24;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity, mixBlendMode: "screen" }}>
      <svg width="100%" height="100%" aria-hidden>
        <filter id={`grain-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 0.95  0 0 0 0 0.88  0 0 0 1.1 -0.2" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: [
        "linear-gradient(180deg, rgba(13,8,22,0.62) 0%, rgba(13,8,22,0) 19%)",
        "radial-gradient(ellipse 85% 70% at 50% 42%, transparent 55%, rgba(5,3,9,0.55) 100%)",
      ].join(", "),
    }}
  />
);

/** Bottom scrim so captions hold contrast over any scene. */
export const CaptionScrim: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background:
        "linear-gradient(180deg, transparent 58%, rgba(13,8,22,0.78) 70%, rgba(13,8,22,0.9) 100%)",
    }}
  />
);

/** Editorial chapter slug, top-left inside the safe area. */
export const ChapterSlug: React.FC = () => {
  const f = useCurrentFrame();
  const i = SCENES.findIndex((s) => f >= s.from && f < s.to);
  if (i < 0 || f >= END_TITLE_AT - 12) return null; // end card holds clean
  const s = SCENES[i];
  const local = f - s.from;
  const inP = interpolate(local, [4, 18], [0, 1], { ...CLAMP, easing: EASE_OUT });
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.left,
        top: SAFE.top + 16,
        width: SAFE.right - SAFE.left,
        display: "flex",
        alignItems: "center",
        gap: 18,
        fontFamily: FONT_BODY,
        fontWeight: 600,
        fontSize: 22,
        letterSpacing: "0.22em",
        color: C.ivoryMuted,
      }}
    >
      <span style={{ color: C.orange, opacity: inP }}>{String(i + 1).padStart(2, "0")}</span>
      <span
        style={{
          height: 2,
          width: 40 * inP,
          background: C.ivoryFaint,
        }}
      />
      <span style={{ opacity: inP, transform: `translateX(${(1 - inP) * -10}px)` }}>{s.chapter}</span>
      <span style={{ flex: 1 }} />
      <span style={{ opacity: 0.55, letterSpacing: "0.18em", fontSize: 18 }}>HYPE VS FACTS</span>
    </div>
  );
};

/** Thin runtime progress rule under the slug. */
export const ProgressRule: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= END_TITLE_AT - 12) return null;
  return (
    <div style={{ position: "absolute", left: SAFE.left, top: SAFE.top, width: SAFE.right - SAFE.left, height: 2, background: C.ivoryGhost }}>
      <div style={{ height: 2, width: `${(f / TOTAL_FRAMES) * 100}%`, background: C.orange, opacity: 0.8 }} />
    </div>
  );
};

function renderWithKey(text: string, key?: string): React.ReactNode {
  if (!key) return text;
  const at = text.indexOf(key);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <span style={{ color: C.orange }}>{key}</span>
      {text.slice(at + key.length)}
    </>
  );
}

/** Captions: short phrases, max two lines, one key word in orange. */
export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const cue = CUES.find((c) => f >= c.from && f < c.to);
  if (!cue) return null;
  const inP = interpolate(f - cue.from, [0, 6], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const outP = interpolate(cue.to - f, [0, 4], [0, 1], CLAMP);
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.left,
        width: SAFE.right - SAFE.left,
        bottom: 1920 - SAFE.captionBottom,
        display: "flex",
        justifyContent: "flex-start",
      }}
    >
      <div
        style={{
          fontFamily: FONT_BODY,
          fontWeight: 600,
          fontSize: 50,
          lineHeight: 1.22,
          letterSpacing: "-0.012em",
          color: C.ivory,
          maxWidth: W - SAFE.left - (W - SAFE.right) - 40,
          opacity: Math.min(inP, outP),
          transform: `translateY(${(1 - inP) * 14}px)`,
          textShadow: "0 2px 18px rgba(13,8,22,0.8)",
          borderLeft: `4px solid ${C.orange}`,
          whiteSpace: "pre-line",
          paddingLeft: 24,
        }}
      >
        {renderWithKey(cue.text, cue.key)}
      </div>
    </div>
  );
};
