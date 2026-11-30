# MythBuster #92 — "Kudremukh after mining"

60-second vertical Instagram Reel built with Remotion.
1080×1920 · 30 fps · 1800 frames · H.264 → `out/kudremukh-92.mp4`

## Edit
Everything you'd want to change (voiceover lines, overlays, timings, shot
labels, colours, end card, audio levels, voice settings) is in **`src/beats.ts`**.
One `<Sequence>` per beat is created from that list in `src/Composition.tsx`.

## Render
```bash
npm i
npx remotion render          # → out/kudremukh-92.mp4  (or: npm run render)
npx remotion studio          # preview
```

## Footage, music, SFX (drop-in, no code changes)
| File | Effect |
|---|---|
| `public/clips/shot1.mp4` … `shot8.mp4` | replaces the placeholder card for beat 1…8 |
| `public/vo.mp3` | voiceover; captions use `src/vo-words.generated.ts`. If missing, captions fall back to the English script spread over each beat |
| `public/music.mp3` | looped at −18 dB under the VO |
| `public/sfx/*.mp3` | buzzer (MYTH), paper (10 s), wind-down (22 s), birds+stream (30 s). Synth placeholders from `npm run sfx` — replace freely |

The regrowth half of beat 6 carries an **"AI illustration"** tag; beat 2 is tagged **"representative"**.
No gavel, Supreme Court emblem or news footage is used (the court is a generic facade silhouette).

## Voiceover — house voice: AI4Bharat Kannada male
Voice: **AI4Bharat Indic-TTS** (open source, MIT) — Kannada FastPitch + HiFi-GAN, speaker `male`.
Use this voice for every Reel. Settings live in `VOICE` in `src/beats.ts`.

After editing any `voKn` line:
```bash
# one-time setup
curl -L -o kn.zip https://github.com/AI4Bharat/Indic-TTS/releases/download/v1-checkpoints-release/kn.zip
unzip kn.zip -d models            # → models/kn/{fastpitch,hifigan}
python3.11 -m venv .venv && . .venv/bin/activate
pip install torch torchaudio "coqui-tts[codec]" six soundfile
# every time
python scripts/make_vo.py         # writes public/vo.mp3 + src/vo-words.generated.ts
```
The script places each line at its beat start, speeds it up (pitch-preserving,
max ×`VOICE.maxTempo`) only if it would overrun the beat, and warns you if a line
is too long. Word timings come straight from FastPitch's per-character durations,
so the Kannada word highlight is exact.

The model only reads Kannada script, so the VO is a Kannada rendering of the
English script (`voEn`), lightly condensed so every line fits its beat.

## Fonts
Montserrat and Noto Sans Kannada (SIL OFL), self-hosted in `public/fonts/`.
