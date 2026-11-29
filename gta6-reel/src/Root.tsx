import type React from "react";
import { Composition, Still } from "remotion";
import { FPS, H, W } from "./design";
import { TOTAL_FRAMES } from "./script";
import { GTA6Cover, GTA6DeepResearch } from "./Main";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="GTA6DeepResearch" component={GTA6DeepResearch} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W} height={H} />
    <Still id="GTA6Cover" component={GTA6Cover} width={W} height={H} />
  </>
);
