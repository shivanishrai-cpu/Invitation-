import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, CLAMP, EASE_OUT, FONT_BODY, FONT_DISPLAY } from "../design";
import { FACTS, sceneById, vo, voWord } from "../script";

const FROM = sceneById("numbers").from;
const local = (globalFrame: number) => globalFrame - FROM;

const SOURCE_AT = local(vo("n1").from);
const FIGURE_AT = local(vo("n2").from); // "$3.79 billion"
const DAY_ONE_AT = local(vo("n3").from); // "on day one"
const SERIES_AT = local(vo("n6").from); // "the wider Grand Theft Auto series"
const UNITS_AT = local(voWord("n7", "nearly")); // "nearly 480 million units"

const useIn = (at: number, len = 16) => {
  const f = useCurrentFrame();
  return interpolate(f, [at, at + len], [0, 1], { ...CLAMP, easing: EASE_OUT });
};

/** THE PAYOFF IN NUMBERS: three clean cards, each revealed on its words. Company-reported figures only. */
export const Numbers: React.FC = () => {
  const source = useIn(SOURCE_AT);
  const fig = useIn(FIGURE_AT, 18);
  const day = useIn(DAY_ONE_AT);
  const series = useIn(SERIES_AT);
  const units = useIn(UNITS_AT);
  const [dollar, word] = FACTS.dayOneRetail.split(" "); // "$3.79", "BILLION"

  return (
    <AbsoluteFill>
      {/* Source label */}
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 306,
          opacity: source,
          fontFamily: FONT_BODY,
          fontWeight: 700,
          fontSize: 21,
          letterSpacing: "0.22em",
          color: C.orange,
          border: `2px solid ${C.orange}`,
          padding: "7px 13px",
        }}
      >
        TAKE-TWO · COMPANY ESTIMATES
      </div>

      {/* Card 1: the dominant figure */}
      <div style={{ position: "absolute", left: 80, top: 372, opacity: fig, transform: `translateY(${(1 - fig) * 36}px)` }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 236, lineHeight: 0.9, color: C.orange, letterSpacing: "-0.01em" }}>{dollar}</div>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 150, lineHeight: 0.95, color: C.ivory, letterSpacing: "0.02em" }}>{word}</div>
        <div style={{ marginTop: 14, fontFamily: FONT_BODY, fontWeight: 600, fontSize: 19, letterSpacing: "0.14em", color: C.ivoryMuted }}>
          ESTIMATED · WORLDWIDE RETAIL SALES · NOT REVENUE OR PROFIT
        </div>
      </div>

      {/* Card 2 */}
      <div
        style={{
          position: "absolute",
          left: 80,
          width: 860,
          top: 806,
          opacity: day,
          transform: `translateX(${(1 - day) * -40}px)`,
          borderTop: `2px solid ${C.ivoryFaint}`,
          paddingTop: 14,
        }}
      >
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 80, lineHeight: 1, color: C.ivory, letterSpacing: "0.02em" }}>DAY-ONE RETAIL SALES</div>
      </div>

      {/* Card 3 */}
      <div
        style={{
          position: "absolute",
          left: 80,
          width: 860,
          top: 928,
          opacity: series,
          transform: `translateX(${(1 - series) * -40}px)`,
          borderTop: `2px solid ${C.ivoryFaint}`,
          paddingTop: 14,
        }}
      >
        <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 21, letterSpacing: "0.2em", color: C.violet }}>GRAND THEFT AUTO SERIES · ALL GAMES</div>
        <div style={{ marginTop: 8, opacity: units, transform: `translateY(${(1 - units) * 18}px)` }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 92, lineHeight: 1, color: C.ivory }}>
            {FACTS.seriesUnits}
          </div>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 62, lineHeight: 1.05, color: C.ivoryMuted, letterSpacing: "0.04em" }}>UNITS SOLD</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
