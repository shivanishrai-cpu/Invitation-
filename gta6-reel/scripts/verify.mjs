// Verify the rendered MP4 against the spec. Exits non-zero on any failure.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";

const file = process.argv[2] ?? "out/gta6-deep-research.mp4";
const timing = JSON.parse(readFileSync(new URL("../src/vo-timing.json", import.meta.url)));
const expect = { width: 1080, height: 1920, fps: 30, frames: timing.totalFrames, codec: "h264" };
if (expect.frames > 2400) { console.error(`FAIL: timeline is ${expect.frames} frames, over the 80 s cap`); process.exit(1); }
if (!existsSync(file)) { console.error(`FAIL: ${file} does not exist`); process.exit(1); }
const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-count_frames", "-show_streams", "-show_format", "-of", "json", file]).toString());
const v = probe.streams.find((s) => s.codec_type === "video");
const a = probe.streams.find((s) => s.codec_type === "audio");
const [n, d] = v.r_frame_rate.split("/").map(Number);
const fps = n / d;
const frames = Number(v.nb_read_frames);
const duration = Number(probe.format.duration);
const needAudio = existsSync("public/assets/voiceover.wav");
const checks = [
  ["codec", v.codec_name, v.codec_name === expect.codec],
  ["dimensions", `${v.width}x${v.height}`, v.width === expect.width && v.height === expect.height],
  ["frame rate", fps, Math.abs(fps - expect.fps) < 1e-6],
  ["frame count", frames, frames === expect.frames],
  ["duration (s)", duration.toFixed(3), Math.abs(duration - expect.frames / expect.fps) < 0.05],
  ["pixel format", v.pix_fmt, v.pix_fmt === "yuv420p"],
  ["audio stream", a ? `${a.codec_name} ${a.sample_rate}Hz ${a.channels}ch` : "none", needAudio ? !!a && a.codec_name === "aac" : !a || a.codec_name === "aac"],
  ...(a ? [["audio duration (s)", Number(a.duration).toFixed(3), Math.abs(Number(a.duration) - expect.frames / expect.fps) < 0.1]] : []),
];
let ok = true;
if (needAudio) console.log("voiceover present at public/assets/voiceover.wav: AAC audio required");
for (const [name, value, pass] of checks) { console.log(`${pass ? "PASS" : "FAIL"}  ${name}: ${value}`); ok &&= pass; }
console.log(`size: ${(statSync(file).size / 1e6).toFixed(2)} MB`);
process.exit(ok ? 0 : 1);
