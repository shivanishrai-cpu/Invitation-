import { loadFont } from "@remotion/fonts";
import { Easing, staticFile } from "remotion";

// Reel design system: late-night editorial documentary.
// Palette is fixed; every scene and every vendored remocn component reads from here.
export const C = {
  plum: "#0D0816",
  plum2: "#170E24",
  plum3: "#241534",
  ivory: "#FFF3E2",
  ivoryMuted: "rgba(255,243,226,0.66)",
  ivoryFaint: "rgba(255,243,226,0.22)",
  ivoryGhost: "rgba(255,243,226,0.08)",
  orange: "#FF714B",
  violet: "#8D5CFF",
} as const;

export const FONT_DISPLAY = "Oswald, 'Arial Narrow', sans-serif";
export const FONT_BODY = "Inter, 'Helvetica Neue', sans-serif";

const FACES: Array<[string, string, string]> = [
  ["Oswald", "oswald-latin-600-normal.woff2", "600"],
  ["Oswald", "oswald-latin-700-normal.woff2", "700"],
  ["Inter", "inter-latin-400-normal.woff2", "400"],
  ["Inter", "inter-latin-500-normal.woff2", "500"],
  ["Inter", "inter-latin-600-normal.woff2", "600"],
  ["Inter", "inter-latin-700-normal.woff2", "700"],
];
for (const [family, file, weight] of FACES) {
  loadFont({ family, url: staticFile(`fonts/${file}`), weight });
}

export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const DURATION = 1800;

// Instagram Reel safe area. Top ~220px: header. Bottom ~420px: caption,
// audio and profile row. Right ~140px: like/comment/share rail.
export const SAFE = {
  top: 230,
  left: 80,
  right: 940, // max x for text
  captionBottom: 1470, // captions sit above this line
  contentBottom: 1190, // scene hero content stays above the caption band
};

export const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
export const CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
