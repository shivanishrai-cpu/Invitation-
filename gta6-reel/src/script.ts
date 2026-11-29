// GTA 6: Hype vs Facts. Project-specific script, facts and timing.
// Every factual claim here is scoped to Rockstar/Take-Two company information
// and the attributed Downing Street quote. See out/sources.md. Do not add a PC date, map size or
// speculative gameplay features.

import voTiming from "./vo-timing.json";

export type SceneId = "hook" | "setting" | "characters" | "gap" | "launch" | "numbers" | "success" | "payoff";

export interface Scene {
  id: SceneId;
  from: number; // inclusive
  to: number; // exclusive
  chapter: string;
}

const CHAPTERS: Record<SceneId, string> = {
  hook: "THE HOOK",
  setting: "THE SETTING",
  characters: "THE CHARACTERS",
  gap: "THE 13-YEAR GAP",
  launch: "THE LAUNCH",
  numbers: "THE PAYOFF IN NUMBERS",
  success: "THE SUCCESS STORY",
  payoff: "THE HYPE TEST",
};

// Scene boundaries follow the narration (scripts/voiceover.py sizes each
// scene to its voiceover, capped at 80 s). Narration text lives in src/vo-plan.json.
export const SCENES: Scene[] = (voTiming.scenes as Array<{ id: SceneId; from: number; to: number }>).map((s) => ({
  id: s.id,
  from: s.from,
  to: s.to,
  chapter: CHAPTERS[s.id],
}));

export const TOTAL_FRAMES: number = voTiming.totalFrames;
/** First frame the end title is fully on screen; it holds to the last frame. */
export const END_TITLE_AT: number = TOTAL_FRAMES - voTiming.endTitleFrames;

export function sceneById(id: SceneId): Scene {
  const s = SCENES.find((x) => x.id === id);
  if (!s) throw new Error(`No scene ${id}`);
  return s;
}

export interface Cue {
  from: number;
  to: number;
  text: string;
  key?: string; // the one highlighted word or phrase
}

// Captions and visual hits follow the recorded voiceover. Timings come from
// src/vo-timing.json, written by scripts/voiceover.py from src/vo-plan.json.
interface VoChunk {
  id: string;
  scene: string;
  text: string;
  key?: string | null;
  from: number;
  to: number;
}
const CHUNKS: VoChunk[] = voTiming.chunks;

/** Frames (global) when a voiceover chunk starts and ends. */
export function vo(id: string): { from: number; to: number } {
  const c = CHUNKS.find((x) => x.id === id);
  if (!c) throw new Error(`No voiceover chunk ${id}`);
  return { from: c.from, to: c.to };
}

/** Estimated global frame a word is spoken, by its position in the chunk text. */
export function voWord(id: string, word: string): number {
  const c = CHUNKS.find((x) => x.id === id);
  if (!c) throw new Error(`No voiceover chunk ${id}`);
  const at = Math.max(0, c.text.indexOf(word));
  return Math.round(c.from + (at / c.text.length) * (c.to - c.from));
}

// A cue stays up until just before the next line, or ~0.8 s after its own
// line ends when a silence follows. Nothing runs into the end title.
export const CUES: Cue[] = CHUNKS.map((c, i) => {
  const next = CHUNKS[i + 1];
  const hold = c.to + 24;
  const to = Math.min(next ? next.from - 2 : END_TITLE_AT - 12, hold, END_TITLE_AT - 12);
  return { from: Math.max(0, c.from - 2), to, text: c.text, key: c.key ?? undefined };
});

export const FACTS = {
  previousMainline: { year: 2013, title: "GTA V" },
  newMainline: { year: 2026, title: "GTA VI" },
  launchDate: { month: "NOV", day: "19", year: "2026" },
  launchPlatforms: ["PLAYSTATION 5", "XBOX SERIES X|S"],
  pcAtLaunch: false,
  setting: { state: "LEONIDA", city: "VICE CITY" },
  leads: ["JASON", "LUCIA"],
  rumors: ["THE MAP IS TWICE AS BIG", "EVERY BUILDING IS ENTERABLE"],
  // Take-Two company estimate (press release, Nov 20, 2026): worldwide retail
  // sales through Nov 19. A retail figure, NOT net revenue or profit.
  dayOneRetail: "$3.79 BILLION",
  // Take-Two investor update, Nov 9, 2026: Grand Theft Auto series, all games.
  seriesUnits: "NEARLY 480 MILLION",
  // Downing Street spokesperson on Rockstar Games (reported Nov 2026).
  quote: "A BRITISH SUCCESS STORY",
};
