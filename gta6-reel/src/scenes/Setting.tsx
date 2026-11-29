import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, CLAMP, EASE_IO, EASE_OUT, FONT_BODY, FONT_DISPLAY } from "../design";
import { makeSkyline, Palm, SkylineLayer, SunsetSky } from "../components/Skyline";
import { FACTS, sceneById, vo, voWord } from "../script";

const FROM = sceneById("setting").from;

const far = makeSkyline("set-far", 1080, 160, 330, 36, 80);
const mid = makeSkyline("set-mid", 1080, 120, 400, 46, 110);
const near = makeSkyline("set-near", 1080, 70, 470, 70, 170);

const CUT = voWord("s2", "Leonida") - FROM - 20;

// Abstract route nodes (illustration, not geography).
const NODES: Array<[number, number]> = [
  [170, 650],
  [330, 700],
  [420, 820],
  [560, 860],
  [640, 980],
  [790, 1040],
  [880, 1120],
];

const ParallaxSkyline: React.FC<{ f: number }> = ({ f }) => {
  const p = interpolate(f, [0, CUT - 4], [0, 1], { ...CLAMP, easing: EASE_IO });
  const layer = (from: number) => `translate(540 1060) scale(${from + (1 - from) * p}) translate(-540 -1060)`;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <g transform={layer(1.1)}>
        <SunsetSky id="set" y={-200} w={1080} h={1400} sunY={860} sunR={200} />
      </g>
      <g transform={layer(1.18)}>
        <SkylineLayer buildings={far} baseY={1010} fill="#4E3180" />
      </g>
      <g transform={layer(1.36)}>
        <SkylineLayer buildings={mid} baseY={1075} fill="#2C1A45" windows="#FFB089" windowSeed="mid-w" windowOpacity={0.45} />
      </g>
      <g transform={layer(1.7)}>
        <SkylineLayer buildings={near} baseY={1150} fill={C.plum} windows={C.orange} windowSeed="near-w" windowOpacity={0.85} />
        <Palm x={120} baseY={1150} h={360} fill={C.plum} lean={26} />
        <Palm x={980} baseY={1150} h={300} fill={C.plum} lean={-24} />
        <rect x={-400} y={1148} width={1900} height={900} fill={C.plum} />
      </g>
    </svg>
  );
};

const RouteDiagram: React.FC<{ f: number }> = ({ f }) => {
  const t = f - CUT;
  const gridFade = interpolate(t, [0, 40], [0.55, 0.12], CLAMP);
  const ghost = interpolate(t, [0, 14], [0.7, 0], CLAMP);
  const draw = interpolate(t, [26, 110], [0, 1], { ...CLAMP, easing: EASE_IO });
  const pts = NODES.map(([x, y]) => `${x},${y}`).join(" L ");
  const routeLen = NODES.reduce((acc, p, i) => (i === 0 ? 0 : acc + Math.hypot(p[0] - NODES[i - 1][0], p[1] - NODES[i - 1][1])), 0);
  const headIn = interpolate(t, [14, 36], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const tagIn = interpolate(t, [30, 48], [0, 1], { ...CLAMP, easing: EASE_OUT });
  // "stretches across the state": nodes light in sequence late in the beat.
  const sweep = interpolate(f, [vo("s4").from - FROM, vo("s4").to - FROM + 12], [0, NODES.length], CLAMP);
  const streets = near.map((b) => b.x).filter((x) => x > 10 && x < 1070);

  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {/* Match cut: the skyline's building edges become the street grid. */}
        <g opacity={ghost}>
          <SkylineLayer buildings={near} baseY={1150} fill="none" />
          {near.map((b, i) => (
            <rect key={i} x={b.x} y={1150 - b.h} width={b.w} height={b.h} fill="none" stroke={C.orange} strokeWidth={2} />
          ))}
        </g>
        <g opacity={gridFade}>
          {streets.map((x, i) => (
            <line key={`v${i}`} x1={x} x2={x} y1={560} y2={1180} stroke={C.ivory} strokeWidth={i % 3 === 0 ? 3 : 1.4} />
          ))}
          {Array.from({ length: 7 }).map((_, i) => (
            <line key={`h${i}`} x1={60} x2={1020} y1={590 + i * 96} y2={590 + i * 96} stroke={C.ivory} strokeWidth={i % 2 === 0 ? 2.5 : 1.2} />
          ))}
        </g>
        {/* Route */}
        <path
          d={`M ${pts}`}
          fill="none"
          stroke={C.orange}
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={routeLen}
          strokeDashoffset={routeLen * (1 - draw)}
        />
        {NODES.map(([x, y], i) => {
          const at = i / (NODES.length - 1);
          const on = draw >= at - 0.001 ? 1 : 0;
          const lit = interpolate(sweep - i, [0, 1], [0, 1], CLAMP);
          const isCity = i === NODES.length - 1;
          return (
            <g key={i} opacity={on}>
              <circle cx={x} cy={y} r={isCity ? 22 : 12} fill={C.plum} stroke={isCity ? C.orange : C.ivory} strokeWidth={4} />
              <circle cx={x} cy={y} r={isCity ? 9 : 5} fill={isCity ? C.orange : C.ivory} />
              <circle cx={x} cy={y} r={14 + lit * 30} fill="none" stroke={C.violet} strokeWidth={3} opacity={(1 - lit) * (lit > 0 ? 1 : 0)} />
            </g>
          );
        })}
        {draw > 0.98 ? (
          <text x={846} y={1132} textAnchor="end" fontFamily={FONT_BODY} fontWeight={700} fontSize={30} letterSpacing={5} fill={C.ivory}>
            {FACTS.setting.city}
          </text>
        ) : null}
      </svg>

      {/* Heading + honesty tag */}
      <div style={{ position: "absolute", left: 80, top: 320, opacity: headIn, transform: `translateY(${(1 - headIn) * 30}px)` }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 26, letterSpacing: "0.24em", color: C.ivoryMuted }}>THE STATE OF</div>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 210, lineHeight: 0.95, letterSpacing: "0.02em", color: C.ivory }}>
          {FACTS.setting.state}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 590,
          opacity: tagIn,
          fontFamily: FONT_BODY,
          fontWeight: 700,
          fontSize: 20,
          letterSpacing: "0.2em",
          color: C.orange,
          border: `2px solid ${C.orange}`,
          padding: "6px 12px",
          background: C.plum,
        }}
      >
        ILLUSTRATION · NOT AN OFFICIAL MAP
      </div>
    </AbsoluteFill>
  );
};

/** 00:06–00:16. Three-layer parallax pull-back, match-cut to an abstract LEONIDA route diagram. */
export const Setting: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill>{f < CUT ? <ParallaxSkyline f={f} /> : <RouteDiagram f={f} />}</AbsoluteFill>;
};
