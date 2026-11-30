import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {SAFE_TOP} from './beats';
import {HEADLINE_FONT, outlined} from './fonts';

/** Big title text in the top safe zone with a spring-in. */
export const Overlay: React.FC<{text: string; outFrame?: number}> = ({
  text,
  outFrame,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 12, stiffness: 170, mass: 0.7}});
  const exit =
    outFrame === undefined
      ? 0
      : interpolate(frame, [outFrame - 6, outFrame], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const lines = text.split('\n');
  const longest = Math.max(...lines.map((l) => [...l].length));
  const fontSize = Math.min(108, Math.floor(1180 / Math.max(longest, 8)));

  return (
    <div
      style={{
        position: 'absolute',
        top: SAFE_TOP,
        left: 54,
        right: 54,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        opacity: interpolate(enter, [0, 0.25], [0, 1], {extrapolateRight: 'clamp'}) * (1 - exit),
        scale: interpolate(enter, [0, 1], [0.6, 1]) * (1 - exit * 0.1),
        translate: `0px ${interpolate(enter, [0, 1], [-60, 0])}px`,
      }}
    >
      {lines.map((l, i) => (
        <div
          key={i}
          style={{
            fontFamily: `${HEADLINE_FONT}, 'Noto Color Emoji', sans-serif`,
            fontWeight: 900,
            fontSize,
            lineHeight: 1.06,
            letterSpacing: -1,
            textTransform: 'uppercase',
            ...outlined(Math.max(6, Math.round(fontSize / 9))),
          }}
        >
          {l}
        </div>
      ))}
    </div>
  );
};
