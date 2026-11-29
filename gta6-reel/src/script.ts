// GTA 6: Hype vs Facts. Project-specific script, facts and timing.
// Every factual claim here is scoped to Rockstar's official launch and story
// information. See out/sources.md. Do not add a PC date, map size or
// speculative gameplay features.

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

// Text-led draft: no voiceover.wav was supplied, so these cues are timed for
// reading. If narration arrives, retime them to the recording.
export const CUES: Cue[] = [
  { from: 2, to: 50, text: "Thirteen years after GTA 5,", key: "Thirteen years" },
  { from: 52, to: 98, text: "GTA 6 is finally here.", key: "finally here" },
  { from: 100, to: 138, text: "But the story goes way beyond" },
  { from: 140, to: 178, text: "a return to Vice City.", key: "Vice City" },

  { from: 182, to: 255, text: "Vice City is only part of the story.", key: "part" },
  { from: 258, to: 340, text: "Rockstar sets the game in Leonida,", key: "Leonida" },
  { from: 343, to: 405, text: "and the conspiracy at its center", key: "conspiracy" },
  { from: 408, to: 477, text: "stretches across the state.", key: "across the state" },

  { from: 482, to: 572, text: "Jason and Lucia think they have an easy score.", key: "easy score" },
  { from: 575, to: 620, text: "It goes wrong.", key: "wrong" },
  { from: 623, to: 720, text: "Suddenly they're caught in something much bigger,", key: "much bigger" },
  { from: 723, to: 795, text: "and the person each has to trust", key: "trust" },
  { from: 798, to: 867, text: "is the other.", key: "the other" },

  { from: 872, to: 950, text: "Here's what thirteen years actually means:", key: "thirteen years" },
  { from: 953, to: 1060, text: "the gap between two new mainline GTA games.", key: "mainline" },
  { from: 1063, to: 1135, text: "It doesn't mean the franchise", key: "doesn't" },
  { from: 1138, to: 1227, text: "went quiet in between.", key: "quiet" },

  { from: 1232, to: 1285, text: "Rockstar launched GTA 6", key: "launched" },
  { from: 1288, to: 1360, text: "on November 19, 2026,", key: "November 19, 2026" },
  { from: 1363, to: 1443, text: "for PlayStation 5\nand Xbox Series X|S." },
  { from: 1446, to: 1527, text: "PC wasn't part of that launch.", key: "wasn't" },

  { from: 1532, to: 1605, text: "So when a clip says the map is twice as big,", key: "twice as big" },
  { from: 1608, to: 1660, text: "or every building is enterable,", key: "enterable" },
  { from: 1663, to: 1690, text: "ask one question:" },
  { from: 1692, to: 1738, text: "where's the proof?", key: "proof" },
];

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
