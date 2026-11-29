import type React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { C, CLAMP, EASE_IO, EASE_OUT, FONT_BODY, FONT_DISPLAY } from "../design";
import { RulerScrub } from "../remocn/ruler-scrub";
import { FACTS, sceneById, vo } from "../script";

const FROM = sceneById("gap").from;

const HANDOFF = 108; // ruler lands on 2026 during "thirteen years actually means", timeline follows
const LX = 120;
const RX = 960 - 20;
const LINE_Y = 700;

/** 00:29–00:41. Ruler scrubs 2013 -> 2026, then a held two-endpoint timeline: MAINLINE RELEASES. */
export const Gap: React.FC = () => {
  const f = useCurrentFrame();
  const a = FACTS.previousMainline;
  const b = FACTS.newMainline;
  const rulerOut = interpolate(f, [HANDOFF - 10, HANDOFF + 14], [1, 0], CLAMP);
  const t = f - HANDOFF;
  const lineP = interpolate(t, [6, 50], [0, 1], { ...CLAMP, easing: EASE_IO });
  const leftIn = interpolate(t, [0, 16], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const rightIn = interpolate(t, [44, 60], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const takeIn = interpolate(t, [60, 80], [0, 1], { ...CLAMP, easing: EASE_OUT });
  // "went quiet in between": the in-between years light up softly (activity, not releases).
  const between = interpolate(f, [vo("g4").from - FROM, vo("g4").from - FROM + 40], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const years = b.year - a.year;

  return (
    <AbsoluteFill>
      {/* Midground: remocn RulerScrub, restyled to the reel palette, lifted out of the caption band. */}
      {rulerOut > 0 ? (
        <AbsoluteFill style={{ opacity: rulerOut, transform: "translateY(-120px) scale(1.2)", transformOrigin: "50% 50%" }}>
          <Sequence durationInFrames={HANDOFF + 20} layout="none">
            <RulerScrub from={a.year} to={b.year} label="" background="transparent" grain={false} scrubLength={80} theme="dark" />
          </Sequence>
        </AbsoluteFill>
      ) : null}

      {t >= 0 ? (
        <AbsoluteFill>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <line x1={LX} x2={LX + (RX - LX) * lineP} y1={LINE_Y} y2={LINE_Y} stroke={C.ivory} strokeWidth={4} />
            {Array.from({ length: years - 1 }).map((_, i) => {
              const x = LX + ((RX - LX) * (i + 1)) / years;
              const vis = lineP * (RX - LX) + LX >= x ? 1 : 0;
              return (
                <g key={i} opacity={vis}>
                  <line x1={x} x2={x} y1={LINE_Y - 14} y2={LINE_Y + 14} stroke={C.ivoryFaint} strokeWidth={2} />
                  <circle cx={x} cy={LINE_Y} r={7} fill={C.violet} opacity={between * (0.55 + 0.45 * Math.sin(i * 1.7) ** 2)} />
                </g>
              );
            })}
            <circle cx={LX} cy={LINE_Y} r={16} fill={C.orange} opacity={leftIn} />
            <circle cx={RX} cy={LINE_Y} r={16} fill={C.orange} opacity={rightIn} />
          </svg>

          <div style={{ position: "absolute", left: LX - 10, top: LINE_Y - 260, opacity: leftIn }}>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 170, lineHeight: 1, color: C.ivory }}>{a.year}</div>
          </div>
          <div style={{ position: "absolute", left: LX - 10, top: LINE_Y + 34, opacity: leftIn, fontFamily: FONT_BODY, fontWeight: 700, fontSize: 38, letterSpacing: "0.12em", color: C.ivoryMuted }}>{a.title}</div>

          <div style={{ position: "absolute", right: 1080 - RX - 10, top: LINE_Y - 260, opacity: rightIn, textAlign: "right" }}>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 170, lineHeight: 1, color: C.ivory }}>{b.year}</div>
          </div>
          <div style={{ position: "absolute", right: 1080 - RX - 10, top: LINE_Y + 34, opacity: rightIn, fontFamily: FONT_BODY, fontWeight: 700, fontSize: 38, letterSpacing: "0.12em", color: C.ivoryMuted, textAlign: "right" }}>{b.title}</div>

          <div style={{ position: "absolute", left: 0, right: 0, top: LINE_Y - 64, textAlign: "center", opacity: rightIn, fontFamily: FONT_BODY, fontWeight: 600, fontSize: 24, letterSpacing: "0.26em", color: C.ivoryMuted }}>
            {years} YEARS
          </div>

          <div style={{ position: "absolute", left: LX - 10, top: 880, opacity: takeIn, transform: `translateY(${(1 - takeIn) * 24}px)` }}>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 26, letterSpacing: "0.24em", color: C.orange, marginBottom: 6 }}>THE GAP IS BETWEEN</div>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 150, lineHeight: 0.98, color: C.ivory, letterSpacing: "0.01em" }}>
              MAINLINE
              <br />
              RELEASES
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
