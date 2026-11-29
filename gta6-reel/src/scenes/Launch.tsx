import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, CLAMP, EASE_IO, EASE_OUT, FONT_BODY, FONT_DISPLAY } from "../design";
import { FACTS, sceneById, vo } from "../script";

const FROM = sceneById("launch").from;

const PLATFORMS_AT = vo("l3").from - FROM;
const PC_AT = vo("l4").from - FROM; // only while "PC wasn't part of that launch" is spoken

/** 00:41–00:51. Date first, then the two console names, then the PC line. Clean type, no fake store UI. */
export const Launch: React.FC = () => {
  const f = useCurrentFrame();
  const d = FACTS.launchDate;
  const dateIn = interpolate(f, [8, 28], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const yearIn = interpolate(f, [22, 42], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const move = interpolate(f, [PLATFORMS_AT - 22, PLATFORMS_AT], [0, 1], { ...CLAMP, easing: EASE_IO });
  const dateScale = 1 - move * 0.38;
  const dateY = 330 + (1 - move) * 120;
  const pcIn = interpolate(f, [PC_AT, PC_AT + 12], [0, 1], { ...CLAMP, easing: EASE_OUT });

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 80, top: dateY, transform: `scale(${dateScale})`, transformOrigin: "0 0" }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 28, letterSpacing: "0.24em", color: C.orange, opacity: dateIn, marginBottom: 8 }}>LAUNCH DAY</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 30, opacity: dateIn, transform: `translateY(${(1 - dateIn) * 40}px)` }}>
          <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 300, lineHeight: 0.92, color: C.ivory }}>{d.month}</span>
          <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 300, lineHeight: 0.92, color: C.orange }}>{d.day}</span>
        </div>
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontWeight: 700,
            fontSize: 300,
            lineHeight: 0.92,
            color: "transparent",
            WebkitTextStroke: `3px ${C.ivory}`,
            opacity: yearIn,
            transform: `translateY(${(1 - yearIn) * 30}px)`,
          }}
        >
          {d.year}
        </div>
      </div>

      {FACTS.launchPlatforms.map((p, i) => {
        const pin = interpolate(f, [PLATFORMS_AT + i * 14, PLATFORMS_AT + i * 14 + 16], [0, 1], { ...CLAMP, easing: EASE_OUT });
        return (
          <div
            key={p}
            style={{
              position: "absolute",
              left: 80,
              width: 860,
              top: 740 + i * 128,
              opacity: pin,
              transform: `translateX(${(1 - pin) * -40}px)`,
              borderTop: `2px solid ${C.ivoryFaint}`,
              paddingTop: 16,
              display: "flex",
              alignItems: "baseline",
              gap: 22,
            }}
          >
            <span style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 24, color: C.orange, letterSpacing: "0.2em" }}>{String(i + 1).padStart(2, "0")}</span>
            <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 84, lineHeight: 1, color: C.ivory, letterSpacing: "0.02em" }}>{p}</span>
          </div>
        );
      })}

      {f >= PC_AT ? (
        <div
          style={{
            position: "absolute",
            left: 80,
            top: 1020,
            opacity: pcIn,
            transform: `translateY(${(1 - pcIn) * 16}px)`,
            fontFamily: FONT_BODY,
            fontWeight: 700,
            fontSize: 34,
            letterSpacing: "0.18em",
            color: C.orange,
            border: `3px solid ${C.orange}`,
            padding: "14px 22px",
          }}
        >
          PC NOT PART OF LAUNCH
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
