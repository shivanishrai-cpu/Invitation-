import type React from "react";
import { Composition, Still } from "remotion";
import { DURATION, FPS, H, W } from "./design";
import { GTA6Cover, GTA6DeepResearch } from "./Main";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="GTA6DeepResearch" component={GTA6DeepResearch} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Still id="GTA6Cover" component={GTA6Cover} width={W} height={H} />
  </>
);
