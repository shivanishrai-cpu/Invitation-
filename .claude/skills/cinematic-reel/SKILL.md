---
name: cinematic-reel
description: Design, build and QA a vertical 9:16 editorial "documentary" Reel/Short in Remotion (1080x1920, 30 fps), optionally restyling remocn components so the piece reads as one design. Use when asked to make an Instagram Reel, TikTok or YouTube Short that should look cinematic and editorial rather than a template slideshow, or to check such a video before export.
---

# Cinematic Reel

A reusable recipe for vertical explainer and documentary reels. It holds design rules, a build workflow and QA gates. Project facts, scripts and sources belong in the project, never in this file.

## 1. Lock the frame and the timeline first
- Composition: 1080 × 1920, 30 fps, exact `durationInFrames` from the brief. Register it in `Root.tsx` with a stable id.
- Keep the scene table (id, `from`, `to` with an exclusive end, chapter name, VO) in one project `script.ts`. Render each scene in `<Sequence from durationInFrames>`. Transitions happen inside a scene's window and never change the runtime.
- Animate only from `useCurrentFrame()`: `interpolate`, `spring` or `Easing`. No `setTimeout`, no CSS `animation`/`transition`, no `Date.now()`. Randomness comes from `random(seed)`.

## 2. Design system (one file: `design.ts`)
- Define the palette as tokens: a near-black ground, a warm off-white ink, one hot accent and one restrained secondary. The accent marks the single most important thing in a frame. The secondary is for depth and quiet detail.
- Type: a bold condensed display face for headlines and numbers, and a plain, legible sans for captions and labels. Load font files locally with `@remotion/fonts` and `staticFile()`, without network font fetches at render time. `@fontsource/*` packages from npm are a good source.
- Use one dominant element per beat. Everything else is smaller, dimmer or absent.
- Use three depth layers: a background (ground with slow drifting glows), a midground (the beat's main graphic), and a foreground (grain, vignette, captions, chapter slug).
- Grain is light (opacity ≈ 0.05), re-seeded every 2 frames. Use a vignette plus a top scrim so the slug stays readable over bright art.
- Editorial chrome: a numbered chapter slug and a thin progress rule inside the top safe line. These repeat across scenes so the piece feels authored.

## 3. Instagram safe areas (1080 × 1920)
- Top 230 px: platform header. Keep it clear except for the slug just below it.
- Bottom about 420 px (y > 1500): caption, audio and profile row. Nothing important goes here.
- Right about 140 px (x > 940): action rail. Keep text left of x = 940.
- Scene hero content lives in y ≈ 250–1190. Captions sit in a band anchored at y ≈ 1470, with a bottom scrim behind them.

## 4. Captions
- Use short phrases, at most two lines, about 50 px semibold sans, left-aligned with an accent rule.
- Highlight one key word or phrase per cue in the accent color, and nothing else.
- Use explicit `\n` breaks to avoid one-word orphans.
- If narration exists, time cues to the recording. If not, time them for reading (≥ 1.3 s for ~5 words), ship a text-led draft, and write the recording script with per-scene timecodes. Never insert a synthetic voice without approval.
- Mix music well under the voice. Duck or drop it where the script calls for a beat.
- Synthetic voice only with explicit approval. Prefer a free local model such as Kokoro via `kokoro-onnx` (CPU, Apache-2.0), with no paid APIs or accounts. Synthesize one clip per caption phrase, check tricky names at the phoneme level, and fit each scene at the slowest speed that fits (cap about 1.3×). If a line can't fit naturally, let it spill a few frames into a scene with slack rather than rushing it.
- Write per-phrase frame timings to JSON and drive captions and every visual hit from it, so a new take re-syncs automatically.
- Loudness-normalize the voice (two-pass `loudnorm`, about -14 to -16 LUFS, -1.5 dBTP). Verify the AAC stream's presence and duration in the final MP4.

## 5. Restyling third-party components (remocn and similar)
- Vendor the source into the project and rewrite `@/` aliases to relative paths if the registry host is unreachable. The plugin's local clone usually contains `registry/remocn/*`.
- Replace each component's font loader with the project tokens, swap its theme colors for the palette, and turn off its own grain or background (`background="transparent"`, `grain={false}`) so the reel's layers own those jobs.
- Re-place components so they respect the safe areas, for example by wrapping one in a transformed `AbsoluteFill`. Hide any element that would state something the script does not, such as ruler labels past the endpoint.
- Use at most three components. Each should earn its place: a kinetic headline, a timeline, an evidence or stamp card.

## 6. Honesty rules for visuals
- Don't pass original illustrations off as gameplay, product UI or official art. Label diagrams "ILLUSTRATION" and silhouettes "NOT OFFICIAL ART".
- Don't build fake store pages or screenshots. Use clean type instead.
- Stamp rumors "UNVERIFIED". Show a negative fact (for example "X not part of launch") only while it is spoken.
- Every factual claim on screen maps to a row in the project's `out/sources.md`.

## 7. QA gates (in order)
1. `tsc --noEmit` is clean.
2. Stills: render at least six representative frames (one per beat, plus every hard cut and the final frame) at 0.5 scale and tile them into a contact sheet (`ffmpeg xstack`). Look at it and fix:
   - clipping or overflow, including the right rail and the bottom band;
   - weak contrast, especially text over bright art;
   - a blank or mid-fade frame at a required hold point. If a title must "hold for the final N seconds", it is fully visible at that first frame;
   - repetitive layouts. Vary the anchor (centered, left-column, diagonal, split) between beats;
   - collisions between a moving component and the slug or captions.
   Re-render only the changed frames until clean.
3. Cover: make a separate `<Still>` that shows the hook headline in its most finished state, plus the series title.
4. Full render: H.264, yuv420p, AAC if audio exists. Use `--concurrency` no higher than the CPU count. In sandboxed containers, pass `--browser-executable` pointing at a pre-installed headless shell.
5. Verify the actual file with ffprobe (`-count_frames`): codec, dimensions, frame rate, exact frame count, duration, pixel format and audio stream. Report a render as successful only if the file exists and every check passes.

## 8. Hand-off
Report the output files, any missing assets (voiceover, music, approved imagery), what was substituted, and the exact rerender command.
