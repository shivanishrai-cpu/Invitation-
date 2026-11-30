// MythBuster #92 — "Kudremukh after mining"
// ---------------------------------------------------------------
// EVERY piece of on-screen text and every timing lives in this file.
// Times are in SECONDS. The composition is 60 s @ 30 fps = 1800 frames.
//
// voKn  = Kannada voiceover line (spoken by AI4Bharat Indic-TTS, Kannada
//         male voice). After editing it, re-run:  npm run vo
// voEn  = the original English script (reference + fallback captions).
// overlays = big title text. `at` is seconds from the START OF THE BEAT.
// shot  = placeholder label shown until public/clips/shotN.mp4 exists.
// ---------------------------------------------------------------
// NOTE: keep this file free of imports and TS-only runtime syntax
// (enums, namespaces): scripts/make_vo.py loads it with plain Node.

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_SECONDS = 60;

export const TITLE = 'MythBuster #92 · Kudremukh after mining';

// Safe zone for overlays/captions (Instagram UI chrome).
export const SAFE_TOP = 250;
export const SAFE_BOTTOM = 400;

// Audio mix
export const MUSIC_DB = -18; // music bed under the voiceover
export const SFX_DB = -10;

// Voice settings — keep this voice for every Reel.
export const VOICE = {
  engine: 'AI4Bharat Indic-TTS (FastPitch + HiFi-GAN), v1-checkpoints-release',
  language: 'kn',
  speaker: 'male',
  // < 1 speaks faster (FastPitch duration scale)
  lengthScale: 0.82,
  // pause inserted between sentences inside a beat
  sentencePauseSeconds: 0.18,
  // the line is sped up (pitch-preserving) up to this factor to fit its beat
  maxTempo: 1.45,
  // gap left at the end of each beat
  tailSeconds: 0.12,
};

export type Transition =
  | 'hard-cut'
  | 'whip-pan'
  | 'paper-wipe'
  | 'dissolve'
  | 'match-cut'
  | 'wipe-reveal'
  | 'freeze';

export type Overlay = {at: number; text: string};

export type Beat = {
  id: string;
  start: number;
  end: number;
  voKn: string;
  voEn: string;
  overlays: Overlay[];
  shot: string;
  clip: string; // file name inside public/clips/
  palette: [string, string, string];
  transitionIn: Transition;
  tag?: string; // small corner label
  sfx?: {file: string; at: number}[]; // public/sfx/<file>, `at` = beat-relative seconds
};

export const BEATS: Beat[] = [
  {
    id: 'hook',
    start: 0,
    end: 3,
    voKn: 'ಕಂಪನಿಗೆ ಕುದುರೆಮುಖ ಹೆಸರು. ಗಣಿ ಮಾತ್ರ ಇಲ್ಲ.',
    voEn: "A listed iron-ore company is named after Kudremukh. But Kudremukh hasn't been mined in 20 years.",
    overlays: [{at: 0, text: 'NAMED AFTER A MINE.\nNO MINE.'}],
    shot: 'Shola grassland, drone push-in',
    clip: 'shot1.mp4',
    palette: ['#0f3d2e', '#3f8f5a', '#c9e3a1'],
    transitionIn: 'hard-cut',
  },
  {
    id: 'myth',
    start: 3,
    end: 10,
    voKn: 'ಮಿಥ್ಯೆ: ಕುದುರೆಮುಖ ಇನ್ನೂ ಗಣಿ ಪಟ್ಟಣ. ಸುಮಾರು ಮೂರು ದಶಕ ಹಾಗೇ ಇತ್ತು: ಪಶ್ಚಿಮ ಘಟ್ಟಗಳಲ್ಲಿ ತೆರೆದ ಕಬ್ಬಿಣದ ಅದಿರು ಗಣಿಗಾರಿಕೆ.',
    voEn: 'Myth: Kudremukh is still a mining town. For almost three decades, it was: open-cast iron-ore mining in the Western Ghats.',
    overlays: [{at: 0, text: '❌ MYTH:\nSTILL A MINING TOWN'}],
    shot: 'Red open-pit slope',
    clip: 'shot2.mp4',
    palette: ['#3a0d06', '#a8381d', '#e9884f'],
    transitionIn: 'whip-pan',
    tag: 'representative',
    sfx: [{file: 'buzzer.mp3', at: 0}],
  },
  {
    id: 'ruling',
    start: 10,
    end: 22,
    voKn: 'ಎರಡು ಸಾವಿರದ ಎರಡರ ಅಕ್ಟೋಬರ್ ಮೂವತ್ತರಂದು, ಉದ್ಯಾನದೊಳಗಿನ ಗಣಿಗಾರಿಕೆ ಬಗ್ಗೆ ಸುಪ್ರೀಂ ಕೋರ್ಟ್ ತೀರ್ಪು ನೀಡಿತು. ಗುತ್ತಿಗೆ ತೊಂಬತ್ತೊಂಬತ್ತರಲ್ಲೇ ಮುಗಿದಿತ್ತು. ಆದೇಶ: ಎರಡು ಸಾವಿರದ ಐದರೊಳಗೆ ಮುಚ್ಚಿ.',
    voEn: 'Then, on 30 October 2002, the Supreme Court ruled on mining inside Kudremukh National Park. The lease had expired in 1999. The order: wind up by the end of 2005.',
    overlays: [
      {at: 0, text: 'SUPREME COURT\n30 OCT 2002'},
      {at: 6, text: 'WIND UP BY\nEND OF 2005'},
    ],
    shot: 'Court facade silhouette + animated judgment page',
    clip: 'shot3.mp4',
    palette: ['#1b1f2a', '#4a5468', '#d8cfb8'],
    transitionIn: 'paper-wipe',
    sfx: [{file: 'paper.mp3', at: 0}],
  },
  {
    id: 'ended',
    start: 22,
    end: 30,
    voKn: 'ಎರಡು ಸಾವಿರದ ಐದರ ಡಿಸೆಂಬರ್ ಮೂವತ್ತೊಂದರಂದು ಗಣಿಗಾರಿಕೆ ನಿಂತಿತು. ಕೇಂದ್ರ ಸರ್ಕಾರಿ ಸಂಸ್ಥೆ ಕೆ ಐ ಓ ಸಿ ಎಲ್, ಈಗ ಮಂಗಳೂರಿನಲ್ಲಿ ಪೆಲೆಟ್ ಘಟಕ ನಡೆಸುತ್ತಿದೆ.',
    voEn: 'Mining stopped on 31 December 2005. KIOCL, a central government company, now runs a pellet plant in Mangaluru instead.',
    overlays: [{at: 0, text: '✅ MINING ENDED:\n31 DEC 2005'}],
    shot: 'Rusting machinery / empty township',
    clip: 'shot4.mp4',
    palette: ['#2a1d14', '#7a4a2a', '#b9a58c'],
    transitionIn: 'dissolve',
    sfx: [{file: 'winddown.mp3', at: 0}],
  },
  {
    id: 'today',
    start: 30,
    end: 42,
    voKn: 'ಇಂದು ಇದು ಆರುನೂರು ಚದರ ಕಿಲೋಮೀಟರ್ ವಿಸ್ತೀರ್ಣದ ರಾಷ್ಟ್ರೀಯ ಉದ್ಯಾನ: ಶೋಲಾ ಕಾಡುಗಳು ಮತ್ತು ಹುಲ್ಲುಗಾವಲುಗಳು. ತುಂಗಾ, ಭದ್ರಾ ಮತ್ತು ನೇತ್ರಾವತಿ ನದಿಗಳು ಈ ಬೆಟ್ಟಗಳಲ್ಲೇ ಹುಟ್ಟುತ್ತವೆ.',
    voEn: "Today it's a 600-square-kilometre national park of shola forests and grasslands. The Tunga, Bhadra and Netravati rivers rise in these hills.",
    overlays: [
      {at: 0, text: 'NOW: 600 SQ KM\nNATIONAL PARK'},
      {at: 6, text: 'SOURCE OF\nTUNGA · BHADRA · NETRAVATI'},
    ],
    shot: 'Drone over shola → stream → "Gangamoola" map pin',
    clip: 'shot5.mp4',
    palette: ['#06302f', '#1f7a6b', '#9fe0c9'],
    transitionIn: 'match-cut',
    sfx: [{file: 'birds-stream.mp3', at: 0}],
  },
  {
    id: 'scars',
    start: 42,
    end: 52,
    voKn: 'ಆದರೆ ಗಾಯಗಳು ಇನ್ನೂ ಉಳಿದಿವೆ: ಲಕ್ಯಾದ ಟೈಲಿಂಗ್ಸ್ ಅಣೆಕಟ್ಟು, ಸವೆದ ಇಳಿಜಾರುಗಳು, ಖಾಲಿ ಟೌನ್‌ಶಿಪ್. ಹುಲ್ಲು ನಿಧಾನವಾಗಿ ಮರಳುತ್ತಿದೆ. ಪೂರ್ಣ ಚೇತರಿಕೆಗೆ ದಶಕಗಳೇ ಬೇಕಾಗಬಹುದು.',
    voEn: 'But the scars remain: a tailings dam at Lakya, eroded slopes, an empty township. Grass is returning slowly. Full recovery could take decades.',
    overlays: [{at: 0, text: 'HEALING,\nNOT HEALED'}],
    shot: 'Split: eroded slope | regrowth timelapse',
    clip: 'shot6.mp4',
    palette: ['#3b2a1a', '#8a6a3f', '#7fbf6a'],
    transitionIn: 'wipe-reveal',
    tag: 'AI illustration', // applies to the regrowth half
  },
  {
    id: 'trek',
    start: 52,
    end: 57,
    voKn: 'ನೋಡಬೇಕೆ? ಚಾರಣಕ್ಕೆ ಅರಣ್ಯ ಇಲಾಖೆ ಅನುಮತಿ ಬೇಕು, ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ.',
    voEn: 'Want to see it? The Kudremukh peak trek needs a Forest Department permit, booked online.',
    overlays: [{at: 0, text: 'TREK =\nONLINE FOREST PERMIT'}],
    shot: 'Trekkers on grassy ridge',
    clip: 'shot7.mp4',
    palette: ['#173a1c', '#5c9a3c', '#e7d98a'],
    transitionIn: 'hard-cut',
  },
  {
    id: 'cta',
    start: 57,
    end: 60,
    voKn: 'ಕುದುರೆಮುಖ ಹತ್ತಿದ್ದೀರಾ? ಕೆಳಗೆ ತಿಳಿಸಿ.',
    voEn: 'Have you trekked Kudremukh? Tell us below.',
    overlays: [{at: 0, text: 'TREKKED\nKUDREMUKH? 👇'}],
    shot: 'Peak at sunrise, freeze-frame',
    clip: 'shot8.mp4',
    palette: ['#2b1638', '#d0643a', '#ffd27a'],
    transitionIn: 'freeze',
  },
];

// End card (shown over the last part of the final beat after the freeze)
export const END_CARD = {
  startsAt: 58.4, // absolute seconds
  title: 'MythBuster #92',
  source: 'Source: Supreme Court of India (30 Oct 2002); KIOCL; Frontline',
};

// Captions: how many words per on-screen caption chunk
export const CAPTION_WORDS_PER_CHUNK = 3;
