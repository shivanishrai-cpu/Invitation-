import type React from "react";
import { AbsoluteFill, Audio, Freeze, Sequence, staticFile } from "remotion";
import { Backdrop, CaptionScrim, Captions, ChapterSlug, Grain, ProgressRule, Vignette } from "./components/chrome";
import { Characters } from "./scenes/Characters";
import { Gap } from "./scenes/Gap";
import { Hook, HookCoverTitle } from "./scenes/Hook";
import { Launch } from "./scenes/Launch";
import { Numbers } from "./scenes/Numbers";
import { Payoff } from "./scenes/Payoff";
import { Setting } from "./scenes/Setting";
import { Success } from "./scenes/Success";
import { SCENES, type SceneId } from "./script";

const VIEW: Record<SceneId, React.FC> = {
  hook: Hook,
  setting: Setting,
  characters: Characters,
  gap: Gap,
  launch: Launch,
  numbers: Numbers,
  success: Success,
  payoff: Payoff,
};

export const GTA6DeepResearch: React.FC = () => (
  <AbsoluteFill style={{ background: "#0D0816" }}>
    <Backdrop />
    {/* Voiceover: local Kokoro TTS (am_fenrir), approved by the user. No music supplied. */}
    <Audio src={staticFile("assets/voiceover.wav")} volume={1} />
    {SCENES.map((s) => {
      const View = VIEW[s.id];
      return (
        <Sequence key={s.id} name={s.id} from={s.from} durationInFrames={s.to - s.from}>
          <View />
        </Sequence>
      );
    })}
    <Vignette />
    <CaptionScrim />
    <ProgressRule />
    <ChapterSlug />
    <Captions />
    <Grain />
  </AbsoluteFill>
);

export const GTA6Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "#0D0816" }}>
    <Backdrop />
    <Freeze frame={160}>
      <Hook revealOverride={1} />
    </Freeze>
    <Vignette />
    <CaptionScrim />
    <HookCoverTitle />
    <Grain />
  </AbsoluteFill>
);
