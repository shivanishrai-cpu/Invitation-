// Render representative stills (one per beat by default) and tile them into a contact sheet.
// Usage: node scripts/stills.mjs [frame ...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const browserExecutable = process.env.REMOTION_BROWSER || undefined;
const frames = process.argv.slice(2).map(Number);
// Default: the last frame before each scene ends (every beat fully built) plus frame 0.
const timing = JSON.parse(readFileSync(path.join(root, "src/vo-timing.json")));
const list = frames.length ? frames : [0, ...timing.scenes.map((s) => s.to - 3)];
const outDir = path.join(root, "out", "stills");
mkdirSync(outDir, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "GTA6DeepResearch", browserExecutable });
const files = [];
for (const frame of list) {
  const output = path.join(outDir, `f${String(frame).padStart(4, "0")}.png`);
  await renderStill({ serveUrl, composition, frame, output, browserExecutable, scale: 0.5 });
  files.push(output);
  console.log("still", frame, output);
}
const sheet = path.join(root, "out", "contact-sheet.png");
const cols = Math.min(files.length, 3);
const rows = Math.ceil(files.length / cols);
const inputs = files.flatMap((f) => ["-i", f]);
const layout = files.map((_, i) => `${(i % cols) ? Array.from({ length: i % cols }, () => "w0").join("+") : "0"}_${Math.floor(i / cols) ? Array.from({ length: Math.floor(i / cols) }, () => "h0").join("+") : "0"}`).join("|");
execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...inputs, "-filter_complex", `xstack=inputs=${files.length}:layout=${layout}:fill=black`, sheet]);
console.log("contact sheet", sheet, `${cols}x${rows}`);
