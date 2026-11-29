import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, CLAMP, EASE_OUT, FONT_BODY, FONT_DISPLAY } from "../design";
import { FACTS, sceneById, vo } from "../script";

const QUOTE = FACTS.quote; // "A BRITISH SUCCESS STORY"

const FROM = sceneById("success").from;
const local = (g: number) => g - FROM;

const SPEAKER_AT = local(vo("u1").from); // "Downing Street called Rockstar Games"
const QUOTE_AT = local(vo("u2").from); // "a British success story."
const LORDS_AT = local(vo("u3").from); // "The first GTA went to Parliament"
const LATER_AT = local(vo("u5").from); // "Nearly thirty years later"

const useIn = (at: number, len = 16) => {
  const f = useCurrentFrame();
  return interpolate(f, [at, at + len], [0, 1], { ...CLAMP, easing: EASE_OUT });
};

const Row: React.FC<{ year: string; text: string; p: number; tone: string }> = ({ year, text, p, tone }) => (
  <div style={{ display: "flex", alignItems: "baseline", gap: 24, opacity: p, transform: `translateX(${(1 - p) * -30}px)` }}>
    <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 64, lineHeight: 1, color: tone, width: 150 }}>{year}</span>
    <span style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 25, letterSpacing: "0.12em", color: C.ivoryMuted, lineHeight: 1.3 }}>{text}</span>
  </div>
);

/**
 * THE SUCCESS STORY. The attributed quote holds beside the day-one figure,
 * which sits in its own separately-sourced panel: the number is not offered as
 * evidence for the quote, and Parliament is shown only as where the 1997 game
 * was raised as a concern.
 */
export const Success: React.FC = () => {
  const f = useCurrentFrame();
  const speaker = useIn(SPEAKER_AT);
  const quote = useIn(QUOTE_AT, 18);
  const lords = useIn(LORDS_AT);
  const later = useIn(LATER_AT);
  const figure = interpolate(f, [0, 12], [0.6, 1], CLAMP); // carried over from the numbers beat

  return (
    <AbsoluteFill>
      {/* Attribution first (spoken first), then the quote */}
      <div style={{ position: "absolute", left: 80, top: 304, opacity: speaker, fontFamily: FONT_BODY, fontWeight: 700, fontSize: 22, letterSpacing: "0.22em", color: C.orange }}>
        DOWNING STREET · ON ROCKSTAR GAMES
      </div>
      <div style={{ position: "absolute", left: 80, top: 344, width: 860, opacity: quote, transform: `translateY(${(1 - quote) * 30}px)` }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 138, lineHeight: 0.94, color: C.ivory }}>
          <span style={{ color: C.orange }}>“</span>
          {QUOTE.replace(" SUCCESS STORY", "")}
          <br />
          SUCCESS
          <br />
          STORY<span style={{ color: C.orange }}>”</span>
        </div>
      </div>

      {/* The day-one figure: held beside the quote, in its own sourced panel */}
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 772,
          width: 860,
          boxSizing: "border-box",
          padding: "18px 26px",
          border: `2px solid ${C.ivoryFaint}`,
          borderRadius: 6,
          background: "rgba(23,14,36,0.85)",
          opacity: figure,
          display: "flex",
          alignItems: "center",
          gap: 26,
        }}
      >
        <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 86, lineHeight: 1, color: C.orange }}>$3.79B</span>
        <span style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 20, letterSpacing: "0.14em", color: C.ivoryMuted, lineHeight: 1.45 }}>
          DAY-ONE RETAIL SALES
          <br />
          SEPARATE SOURCE: TAKE-TWO ESTIMATE
        </span>
      </div>

      {/* 1997 -> 2026 */}
      <div style={{ position: "absolute", left: 80, top: 960, width: 860, display: "flex", flexDirection: "column", gap: 22 }}>
        <Row year="1997" text="FIRST GTA RAISED IN THE HOUSE OF LORDS AS A CONCERN" p={lords} tone={C.violet} />
        <Row year="2026" text="PRAISED BY DOWNING STREET" p={later} tone={C.orange} />
      </div>
    </AbsoluteFill>
  );
};
