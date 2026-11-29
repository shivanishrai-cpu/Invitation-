# GTA 6: Hype vs Facts (79.5 s Instagram Reel)

Remotion project. Composition `GTA6DeepResearch`: 1080×1920, 30 fps, 2,384 frames (hard cap 2,400 = 80 s).

Eight beats: hook, setting, characters, 13-year gap, launch, **payoff in numbers**, **success story**, hype test (end title). Scene lengths follow the narration: `scripts/voiceover.py` sizes each scene to its voiceover and writes the boundaries to `src/vo-timing.json`. Current boundaries are 0 / 180 / 447 / 720 / 979 / 1280 / 1809 / 2124 / 2384.

- `src/script.ts`: VO, caption cues, scene table and the scoped facts. All GTA-specific content lives here.
- `src/design.ts`: palette, fonts (local woff2 in `public/fonts`) and safe areas.
- `src/scenes/*`: one file per beat. `src/components/*`: shared chrome (captions, slug, grain) and the procedural skyline.
- `src/remocn/*`: three vendored remocn components, restyled to the reel: `rolling-number` (hook), `ruler-scrub` (13-year gap), `caption-stamp` (UNVERIFIED stamps).
- `out/`: `gta6-deep-research.mp4`, `cover.png`, `contact-sheet.png`, `voiceover.txt`, `sources.md`.

## Commands
```bash
npm install
export REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell  # omit on a normal machine
node scripts/stills.mjs                       # QA stills + out/contact-sheet.png
npx remotion still src/index.ts GTA6Cover out/cover.png ${REMOTION_BROWSER:+--browser-executable=$REMOTION_BROWSER}
npx remotion render src/index.ts GTA6DeepResearch out/gta6-deep-research.mp4 --codec=h264 --audio-codec=aac --audio-bitrate=192k --pixel-format=yuv420p --color-space=bt709 --crf=20 --concurrency=4 ${REMOTION_BROWSER:+--browser-executable=$REMOTION_BROWSER}
node scripts/verify.mjs out/gta6-deep-research.mp4
```

## Voiceover
`public/assets/voiceover.wav` is a male synthetic voice (Kokoro TTS, voice `am_fenrir`, Apache-2.0, run locally on CPU), added at the user's request. Each caption phrase in `src/vo-plan.json` is one TTS clip. `scripts/voiceover.py` reads every line at a minimum of 1.15× ("a bit faster than normal"; the hook is 1.2× to fit its fixed 6 s window, and its last phrase runs ~0.8 s into scene 2), lays scenes back to back sized to their narration, and fails if the reel would exceed 80 s. It then normalizes loudness to about -15 LUFS / -1.5 dBTP and writes `src/vo-timing.json`. Captions and visual hits (match cut, hard cut, TRUST line, PC line, stamps, "where's the proof?") read their frames from that file, so regenerating the voice keeps everything in sync.

To regenerate it (model files from the kokoro-onnx GitHub release `model-files-v1.0`):
```bash
python -m venv .venv && .venv/bin/pip install kokoro-onnx soundfile
.venv/bin/python scripts/voiceover.py /path/to/kokoro-models   # holds kokoro-v1.0.onnx + voices-v1.0.bin
```
To change the voice, edit `"voice"` in `src/vo-plan.json` (for example `am_michael` or `bm_george`) and rerun. To use a real recording instead, replace the WAV and update the `from`/`to` frames in `src/vo-timing.json` to match the take.

## Still missing
No approved footage or character art (silhouettes used), and no licensed music (voice only; the "music drop" cue is unused).
