import type React from "react";
import { random } from "remotion";

export interface Building {
  x: number;
  w: number;
  h: number;
  spire: boolean;
}

/** Deterministic original skyline: a row of blocks across `width`. */
export function makeSkyline(seed: string, width: number, minH: number, maxH: number, minW = 46, maxW = 120): Building[] {
  const out: Building[] = [];
  let x = -40;
  let i = 0;
  while (x < width + 40) {
    const r = random(`${seed}-w-${i}`);
    const w = minW + r * (maxW - minW);
    // Taller cluster near the middle, like a downtown core.
    const centre = 1 - Math.abs((x + w / 2) / width - 0.52) * 1.5;
    const h = minH + (maxH - minH) * Math.max(0.12, centre) * (0.45 + random(`${seed}-h-${i}`) * 0.55);
    out.push({ x, w, h, spire: random(`${seed}-s-${i}`) > 0.86 });
    x += w + 2 + random(`${seed}-g-${i}`) * 6;
    i++;
  }
  return out;
}

export const SkylineLayer: React.FC<{
  buildings: Building[];
  baseY: number;
  fill: string;
  windows?: string;
  windowSeed?: string;
  windowOpacity?: number;
}> = ({ buildings, baseY, fill, windows, windowSeed = "win", windowOpacity = 1 }) => (
  <g>
    {buildings.map((b, i) => (
      <g key={i}>
        <rect x={b.x} y={baseY - b.h} width={b.w} height={b.h + 2000} fill={fill} />
        {b.spire ? <rect x={b.x + b.w / 2 - 3} y={baseY - b.h - 60} width={6} height={62} fill={fill} /> : null}
        {windows
          ? Array.from({ length: Math.floor((b.h - 30) / 34) }).map((_, row) =>
              Array.from({ length: Math.max(1, Math.floor((b.w - 16) / 22)) }).map((__, col) =>
                random(`${windowSeed}-${i}-${row}-${col}`) > 0.72 ? (
                  <rect
                    key={`${row}-${col}`}
                    x={b.x + 10 + col * 22}
                    y={baseY - b.h + 20 + row * 34}
                    width={9}
                    height={14}
                    fill={windows}
                    opacity={windowOpacity * (0.45 + random(`${windowSeed}-o-${i}-${row}-${col}`) * 0.55)}
                  />
                ) : null,
              ),
            )
          : null}
      </g>
    ))}
  </g>
);

/** A simple original palm silhouette. */
export const Palm: React.FC<{ x: number; baseY: number; h: number; fill: string; lean?: number }> = ({ x, baseY, h, fill, lean = 18 }) => {
  const topX = x + lean;
  const topY = baseY - h;
  const fronds = [-150, -115, -70, -35, -5, 25];
  return (
    <g>
      <path d={`M ${x - 7} ${baseY} Q ${x + lean * 0.3} ${baseY - h * 0.5} ${topX - 3} ${topY} L ${topX + 3} ${topY} Q ${x + lean * 0.3 + 8} ${baseY - h * 0.5} ${x + 7} ${baseY} Z`} fill={fill} />
      {fronds.map((a, i) => {
        const rad = (a * Math.PI) / 180;
        const len = h * 0.42;
        const ex = topX + Math.cos(rad) * len;
        const ey = topY + Math.sin(rad) * len * 0.5 + len * 0.35;
        const cx = topX + Math.cos(rad) * len * 0.5;
        const cy = topY - len * 0.22;
        return <path key={i} d={`M ${topX} ${topY} Q ${cx} ${cy} ${ex} ${ey} Q ${cx} ${cy + 14} ${topX} ${topY + 6} Z`} fill={fill} />;
      })}
    </g>
  );
};

/** Sunset sky + sun, drawn into an SVG region. */
export const SunsetSky: React.FC<{ id: string; x?: number; y: number; w: number; h: number; sunY: number; sunR: number }> = ({ id, x = 0, y, w, h, sunY, sunR }) => (
  <g>
    <defs>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2A1748" />
        <stop offset="38%" stopColor="#8D5CFF" />
        <stop offset="70%" stopColor="#FF714B" />
        <stop offset="100%" stopColor="#FFD7B5" />
      </linearGradient>
      <radialGradient id={`${id}-sun`}>
        <stop offset="0%" stopColor="#FFF3E2" />
        <stop offset="60%" stopColor="#FFC49E" />
        <stop offset="100%" stopColor="#FF714B" />
      </radialGradient>
    </defs>
    <rect x={x} y={y} width={w} height={h} fill={`url(#${id}-sky)`} />
    <circle cx={x + w / 2} cy={sunY} r={sunR} fill={`url(#${id}-sun)`} />
  </g>
);
