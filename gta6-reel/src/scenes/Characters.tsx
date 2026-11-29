import type React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, CLAMP, EASE_IO, EASE_OUT, FONT_BODY, FONT_DISPLAY } from "../design";
import { FACTS, sceneById, vo, voWord } from "../script";

const FROM = sceneById("characters").from;

const CUT = vo("c2").from - FROM; // hard cut on "It goes wrong."
const CARD_W = 400;
const CARD_H = 560;

const Silhouette: React.FC<{ id: string; tint: string; hair: "short" | "long" }> = ({ id, tint, hair }) => (
  <svg width={CARD_W} height={CARD_H} viewBox={`0 0 ${CARD_W} ${CARD_H}`} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={C.plum3} />
        <stop offset="100%" stopColor={C.plum} />
      </linearGradient>
      <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor={tint} stopOpacity={0.9} />
        <stop offset="45%" stopColor={tint} stopOpacity={0} />
      </linearGradient>
    </defs>
    <rect width={CARD_W} height={CARD_H} fill={`url(#${id}-bg)`} />
    <circle cx={CARD_W / 2} cy={210} r={170} fill={tint} opacity={0.16} />
    <g>
      {hair === "long" ? <path d="M 128 190 Q 120 300 150 360 L 250 360 Q 282 300 272 190 Z" fill="#07040C" /> : null}
      <ellipse cx={200} cy={200} rx={70} ry={86} fill="#07040C" />
      {hair === "short" ? <path d="M 132 186 Q 140 112 200 110 Q 262 112 268 186 Q 240 150 200 152 Q 160 150 132 186 Z" fill="#07040C" /> : null}
      <path d="M 150 270 L 250 270 L 262 320 Q 360 340 372 440 L 380 560 L 20 560 L 28 440 Q 40 340 138 320 Z" fill="#07040C" />
      <ellipse cx={200} cy={200} rx={70} ry={86} fill={`url(#${id}-rim)`} opacity={0.45} />
    </g>
  </svg>
);

const Card: React.FC<{ name: string; tint: string; hair: "short" | "long"; id: string; style: React.CSSProperties; borderColor: string }> = ({ name, tint, hair, id, style, borderColor }) => (
  <div
    style={{
      position: "absolute",
      width: CARD_W,
      height: CARD_H,
      overflow: "hidden",
      borderRadius: 6,
      boxShadow: `0 30px 80px rgba(0,0,0,0.55), 0 0 0 2px ${borderColor}`,
      ...style,
    }}
  >
    <Silhouette id={id} tint={tint} hair={hair} />
    <div style={{ position: "absolute", left: 28, bottom: 26, right: 28 }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 92, lineHeight: 1, color: C.ivory, letterSpacing: "0.03em" }}>{name}</div>
      <div style={{ marginTop: 10, fontFamily: FONT_BODY, fontWeight: 600, fontSize: 15, letterSpacing: "0.14em", whiteSpace: "nowrap", color: C.ivoryMuted }}>
        SILHOUETTE · NOT OFFICIAL ART
      </div>
    </div>
  </div>
);

/** 00:16–00:29. Two cards approach; hard cut on "It goes wrong"; one line connects them. */
export const Characters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [jason, lucia] = FACTS.leads;

  if (f < CUT) {
    // Calm: the cards drift toward one another.
    const s = spring({ frame: f, fps, config: { damping: 200 }, durationInFrames: 70 });
    const gap = interpolate(s, [0, 1], [380, 40]);
    const drift = interpolate(f, [0, CUT], [0, 14], CLAMP);
    const y = 370;
    return (
      <AbsoluteFill>
        <Card id="j1" name={jason} tint={C.violet} hair="short" borderColor="rgba(255,243,226,0.12)" style={{ left: 540 - CARD_W - gap / 2 + drift, top: y, opacity: s }} />
        <Card id="l1" name={lucia} tint={C.orange} hair="long" borderColor="rgba(255,243,226,0.12)" style={{ left: 540 + gap / 2 - drift, top: y + 40, opacity: s }} />
        <div
          style={{
            position: "absolute",
            left: 80,
            top: 1010,
            fontFamily: FONT_BODY,
            fontWeight: 600,
            fontSize: 26,
            letterSpacing: "0.2em",
            color: C.ivoryMuted,
            opacity: interpolate(f, [30, 50], [0, 1], CLAMP),
          }}
        >
          THE PLAN: AN EASY SCORE
        </div>
      </AbsoluteFill>
    );
  }

  // After the hard cut: off-balance layout, warm alarm wash, then the line.
  const t = f - CUT;
  const drawAt = vo("c4").from - FROM - CUT - 8;
  const trustAt = voWord("c4", "trust") - FROM - CUT;
  const draw = interpolate(t, [drawAt, drawAt + 56], [0, 1], { ...CLAMP, easing: EASE_IO });
  const trustIn = interpolate(t, [trustAt - 2, trustAt + 14], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const settle = interpolate(t, [0, 10], [1.06, 1], { ...CLAMP, easing: EASE_OUT });
  const shake = t < 8 ? Math.sin(t * 2.7) * (8 - t) * 1.2 : 0;
  const J = { x: 80, y: 350, rot: -4 };
  const L = { x: 590, y: 610, rot: 4 };
  const sx = J.x + CARD_W * 0.86;
  const sy = J.y + CARD_H * 0.42;
  const ex = L.x + 30;
  const ey = L.y + CARD_H * 0.36;
  const path = `M ${sx} ${sy} C ${sx + 180} ${sy + 20}, ${ex - 200} ${ey - 30}, ${ex} ${ey}`;
  const len = 640;
  const scale = 0.82;

  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px) scale(${settle})` }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 50% at 50% 45%, rgba(255,113,75,${interpolate(t, [0, 40], [0.22, 0.1], CLAMP)}), transparent 70%)` }} />
      <Card id="j2" name={jason} tint={C.violet} hair="short" borderColor="rgba(255,113,75,0.5)" style={{ left: J.x, top: J.y, transform: `rotate(${J.rot}deg) scale(${scale})`, transformOrigin: "0 0" }} />
      <Card id="l2" name={lucia} tint={C.orange} hair="long" borderColor="rgba(255,113,75,0.5)" style={{ left: L.x, top: L.y, transform: `rotate(${L.rot}deg) scale(${scale})`, transformOrigin: "0 0" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={path} fill="none" stroke={C.orange} strokeWidth={6} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
        {draw > 0 ? <circle cx={sx} cy={sy} r={11} fill={C.orange} /> : null}
        {draw > 0.99 ? <circle cx={ex} cy={ey} r={11} fill={C.orange} /> : null}
      </svg>
      <div
        style={{
          position: "absolute",
          left: 500,
          top: 470,
          opacity: trustIn,
          transform: `translateY(${(1 - trustIn) * 14}px)`,
          fontFamily: FONT_BODY,
          fontWeight: 700,
          fontSize: 24,
          letterSpacing: "0.28em",
          color: C.plum,
          background: C.ivory,
          padding: "8px 14px",
        }}
      >
        TRUST
      </div>
    </AbsoluteFill>
  );
};
