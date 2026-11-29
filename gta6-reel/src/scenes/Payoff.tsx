import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import type { Caption } from "@remotion/captions";
import { C, CLAMP, EASE_OUT, FONT_BODY, FONT_DISPLAY } from "../design";
import { CaptionStamp } from "../remocn/caption-stamp";
import { END_TITLE_AT, FACTS, sceneById, vo, voWord } from "../script";

const SCENE = sceneById("payoff");
const FROM = SCENE.from;

const ms = (frames: number) => Math.round((frames / 30) * 1000);
const PROOF_AT = vo("p4").from - FROM;
const END_AT = END_TITLE_AT - FROM; // title fully on screen from here to the last frame
const END_FADE = END_AT - 10;

const stampAt = (frame: number): Caption[] => [
  { text: "UNVERIFIED", startMs: ms(frame), endMs: ms(SCENE.to - SCENE.from), timestampMs: ms(frame), confidence: 1 },
];

const RumorCard: React.FC<{ text: string; top: number; inAt: number; stamp: number; dim: number }> = ({ text, top, inAt, stamp, dim }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [inAt, inAt + 16], [0, 1], { ...CLAMP, easing: EASE_OUT });
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        width: 860,
        top,
        height: 250,
        opacity: p * dim,
        transform: `translateY(${(1 - p) * 40}px)`,
        background: "linear-gradient(160deg, rgba(36,21,52,0.95), rgba(23,14,36,0.95))",
        border: `2px solid ${C.ivoryFaint}`,
        borderRadius: 6,
        padding: "30px 36px",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 22, letterSpacing: "0.22em", color: C.ivoryMuted }}>A CLIP SAYS</div>
      <div style={{ marginTop: 10, fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 70, lineHeight: 1.02, color: C.ivory, width: 560 }}>
        “{text}”
      </div>
      {/* remocn CaptionStamp, restyled: the one key word slams down as a rubber stamp. */}
      <div style={{ position: "absolute", right: 34, bottom: 34 }}>
        <CaptionStamp captions={stampAt(stamp)} keywords={["UNVERIFIED"]} fontSize={46} fontWeight={700} color={C.ivory} stampColor={C.orange} shadow={false} style={{ fontFamily: FONT_BODY, letterSpacing: "0.08em" }} />
      </div>
    </div>
  );
};

/** 00:51–01:00. Two rumor cards stamped UNVERIFIED, "where's the proof?", end title held for the last 2s. */
export const Payoff: React.FC = () => {
  const f = useCurrentFrame();
  const dim = interpolate(f, [PROOF_AT - 4, PROOF_AT + 8], [1, 0.07], CLAMP);
  const proofIn = interpolate(f, [PROOF_AT, PROOF_AT + 10], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const endIn = interpolate(f, [END_FADE, END_AT], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const bodyOut = 1 - endIn;

  const endCard =
    f >= END_FADE ? (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "flex-start", paddingLeft: 80 }}>
        <div style={{ opacity: endIn, transform: `translateY(${(1 - endIn) * 20}px)`, marginTop: -160 }}>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 30, letterSpacing: "0.3em", color: C.orange, marginBottom: 14 }}>GTA 6:</div>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 210, lineHeight: 0.94, color: C.ivory }}>
            HYPE
            <br />
            <span style={{ color: C.orange }}>VS</span> FACTS
          </div>
          <div style={{ marginTop: 34, width: 860 * endIn, height: 3, background: C.ivoryFaint }} />
          <div style={{ marginTop: 22, fontFamily: FONT_BODY, fontWeight: 500, fontSize: 28, letterSpacing: "0.04em", color: C.ivoryMuted }}>
            Sources: Rockstar Games · Take-Two (company estimates) · Downing Street spokesperson.
          </div>
        </div>
      </AbsoluteFill>
    ) : null;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: bodyOut }}>
      <RumorCard text={FACTS.rumors[0]} top={330} inAt={vo("p1").from - FROM} stamp={voWord("p1", "twice") - FROM} dim={dim} />
      <RumorCard text={FACTS.rumors[1]} top={620} inAt={vo("p2").from - FROM - 2} stamp={voWord("p2", "enterable") - FROM} dim={dim} />
      {f >= PROOF_AT ? (
        <div style={{ position: "absolute", left: 80, top: 520, opacity: proofIn, transform: `scale(${1.08 - proofIn * 0.08})`, transformOrigin: "0 50%" }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 190, lineHeight: 0.95, color: C.ivory }}>
            WHERE'S
            <br />
            THE <span style={{ color: C.orange }}>PROOF?</span>
          </div>
        </div>
      ) : null}
      </AbsoluteFill>
      {endCard}
    </AbsoluteFill>
  );
};
