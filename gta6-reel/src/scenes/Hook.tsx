import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, CLAMP, EASE_IO, FONT_DISPLAY } from "../design";
import { RollingNumber } from "../remocn/rolling-number";
import { vo } from "../script";
import { makeSkyline, Palm, SkylineLayer, SunsetSky } from "../components/Skyline";

const far = makeSkyline("hook-far", 1080, 120, 260, 40, 90);
const near = makeSkyline("hook-near", 1080, 60, 330, 50, 130);

const NUM_SIZE = 700;
const NUM_BASE = 930;
const YEARS_BASE = 1150;

/** 00:00–00:06. "13 YEARS" readable on frame one; 2013 rolls to 2026 behind it; sunset skyline revealed through the numerals. */
export const Hook: React.FC<{ revealOverride?: number }> = ({ revealOverride }) => {
  const f = useCurrentFrame();
  const reveal =
    revealOverride ?? interpolate(f, [vo("h2").from - 6, vo("h2").from + 40], [0, 1], { ...CLAMP, easing: EASE_IO });
  const rise = (1 - reveal) * 280;
  const push = interpolate(f, [0, 180], [1, 1.045], CLAMP);
  const yearOpacity = interpolate(f, [0, 8, 96, 130], [0, 0.2, 0.2, 0.09], CLAMP);
  const sunDrift = interpolate(f, [0, 180], [790, 760], CLAMP);
  const yearsIn = interpolate(f, [0, 1], [1, 1], CLAMP);

  return (
    <AbsoluteFill>
      {/* Midground: the year rolls 2013 -> 2026 behind the title (remocn RollingNumber, restyled). */}
      <AbsoluteFill style={{ opacity: yearOpacity, transform: `translateY(-330px) scale(${1 + (push - 1) * 0.4})` }}>
        <RollingNumber from={2013} to={2026} fontSize={330} color={C.ivory} speed={1.55} />
      </AbsoluteFill>

      {/* Foreground: the title. */}
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 45%" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <defs>
            <clipPath id="hook-num">
              <text x={540} y={NUM_BASE} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={NUM_SIZE} letterSpacing={-10}>
                13
              </text>
            </clipPath>
          </defs>

          <g clipPath="url(#hook-num)" opacity={Math.max(0.0001, reveal)}>
            <SunsetSky id="hook" y={250} w={1080} h={720} sunY={sunDrift} sunR={150} />
            <g transform={`translate(0 ${rise * 0.55})`}>
              <SkylineLayer buildings={far} baseY={NUM_BASE - 30} fill="#5B3A8C" />
            </g>
            <g transform={`translate(0 ${rise})`}>
              <SkylineLayer buildings={near} baseY={NUM_BASE + 6} fill={C.plum} windows={C.orange} windowSeed="hook-w" windowOpacity={0.8} />
              <Palm x={300} baseY={NUM_BASE + 6} h={300} fill={C.plum} lean={-22} />
              <Palm x={760} baseY={NUM_BASE + 6} h={250} fill={C.plum} lean={20} />
            </g>
          </g>

          {/* Solid ivory numerals on frame one, handing over to the skyline. */}
          <text
            x={540}
            y={NUM_BASE}
            textAnchor="middle"
            fontFamily={FONT_DISPLAY}
            fontWeight={700}
            fontSize={NUM_SIZE}
            letterSpacing={-10}
            fill={C.ivory}
            opacity={1 - reveal}
          >
            13
          </text>
          <text
            x={540}
            y={NUM_BASE}
            textAnchor="middle"
            fontFamily={FONT_DISPLAY}
            fontWeight={700}
            fontSize={NUM_SIZE}
            letterSpacing={-10}
            fill="none"
            stroke={C.ivory}
            strokeOpacity={0.55 * reveal}
            strokeWidth={3}
          >
            13
          </text>

          <text
            x={540}
            y={YEARS_BASE}
            textAnchor="middle"
            fontFamily={FONT_DISPLAY}
            fontWeight={600}
            fontSize={220}
            letterSpacing={28}
            fill={C.ivory}
            opacity={yearsIn}
          >
            YEARS
          </text>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Cover frame: the hook fully revealed with the series title. */
export const HookCoverTitle: React.FC = () => {
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 140,
        top: 1250,
        fontFamily: FONT_DISPLAY,
        fontWeight: 700,
        fontSize: 92,
        lineHeight: 1,
        color: C.ivory,
        letterSpacing: "0.01em",
      }}
    >
      <div style={{ fontSize: 30, fontFamily: "Inter", fontWeight: 600, letterSpacing: "0.24em", color: C.orange, marginBottom: 18 }}>GTA 6</div>
      HYPE <span style={{ color: C.orange }}>VS</span> FACTS
    </div>
  );
};

