# GTA 6: Hype vs Facts (60 s Instagram Reel)

Remotion project. Composition `GTA6DeepResearch`: 1080×1920, 30 fps, 1,800 frames. Scene boundaries are at frames 0 / 180 / 480 / 870 / 1230 / 1530 / 1800.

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
npx remotion render src/index.ts GTA6DeepResearch out/gta6-deep-research.mp4 --codec=h264 --concurrency=4 ${REMOTION_BROWSER:+--browser-executable=$REMOTION_BROWSER}
node scripts/verify.mjs out/gta6-deep-research.mp4
```

## Missing assets
`public/assets/` was not supplied: no `voiceover.wav`, approved footage or character art, or licensed music. This render is a text-led draft with no audio. Record `out/voiceover.txt`, drop the file at `public/assets/voiceover.wav`, then add an `<Audio>` and retime `CUES` to the take.
