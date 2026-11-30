# Project notes

## Reels: voiceover voice (always)
For every Reel / video voiceover in this repo, use **AI4Bharat Indic-TTS, Kannada
male voice** (FastPitch + HiFi-GAN, `kn` checkpoint from
https://github.com/AI4Bharat/Indic-TTS/releases/tag/v1-checkpoints-release,
speaker `male`). Do not substitute another TTS voice.

Reference implementation: `kudremukh-92/scripts/make_vo.py` (voice settings in
`VOICE` in `kudremukh-92/src/beats.ts`: speaker `male`, lengthScale 0.82).
The model reads Kannada script only — write the VO lines in Kannada.
Hugging Face is not reachable from the cloud environment; download the
checkpoint from the GitHub release above.
