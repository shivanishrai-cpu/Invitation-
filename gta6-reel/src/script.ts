// GTA 6: Hype vs Facts. Project-specific script, facts and timing.
// Every factual claim here is scoped to Rockstar's official launch and story
// information. See out/sources.md. Do not add a PC date, map size or
// speculative gameplay features.

import voTiming from "./vo-timing.json";

export type SceneId = "hook" | "setting" | "characters" | "gap" | "launch" | "payoff";

export interface Scene {
  id: SceneId;
  from: number; // inclusive
  to: number; // exclusive
  chapter: string;
  vo: string;
}

// Scene boundaries are locked: 0, 180, 480, 870, 1230, 1530, 1800.
export const SCENES: Scene[] = [
  {
    id: "hook",
    from: 0,
    to: 180,
    chapter: "THE HOOK",
    vo: "Thirteen years after GTA 5, GTA 6 is finally here. But the story goes way beyond a return to Vice City.",
  },
  {
    id: "setting",
    from: 180,
    to: 480,
    chapter: "THE SETTING",
    vo: "Vice City is only part of the story. Rockstar sets the game in Leonida, and the conspiracy at its center stretches across the state.",
  },
  {
    id: "characters",
    from: 480,
    to: 870,
    chapter: "THE CHARACTERS",
    vo: "Jason and Lucia think they have an easy score. It goes wrong. Suddenly they're caught in something much bigger, and the person each has to trust is the other.",
  },
  {
    id: "gap",
    from: 870,
    to: 1230,
    chapter: "THE 13-YEAR GAP",
    vo: "Here's what thirteen years actually means: the gap between two new mainline GTA games. It doesn't mean the franchise went quiet in between.",
  },
  {
    id: "launch",
    from: 1230,
    to: 1530,
    chapter: "THE LAUNCH",
    vo: "Rockstar launched GTA 6 on November nineteenth, twenty twenty-six, for PlayStation 5 and Xbox Series X and S. PC wasn't part of that launch.",
  },
  {
    id: "payoff",
    from: 1530,
    to: 1800,
    chapter: "THE PAYOFF",
    vo: "So when a clip says the map is twice as big, or every building is enterable, ask one question: where's the proof?",
  },
];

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
// line ends when a silence follows. Nothing runs into the end title (1740).
export const CUES: Cue[] = CHUNKS.map((c, i) => {
  const next = CHUNKS[i + 1];
  const hold = c.to + 24;
  const to = Math.min(next ? next.from - 2 : 1738, hold, 1738);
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
};
