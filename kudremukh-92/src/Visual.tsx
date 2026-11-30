import {Video} from '@remotion/media';
import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Freeze,
  getStaticFiles,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {Beat} from './beats';

export const hasPublicFile = (name: string) =>
  getStaticFiles().some((f) => f.name === name);

/**
 * Footage for a beat: public/clips/<clip> if present, otherwise a Ken Burns
 * gradient placeholder card with a "SHOT: …" label.
 */
export const Visual: React.FC<{
  beat: Beat;
  freezeAt?: number; // frames; freeze the picture from here on
  shot?: string; // override label
  palette?: Beat['palette'];
  art?: React.ReactNode;
  noLabel?: boolean;
}> = ({beat, freezeAt, shot, palette, art, noLabel}) => {
  const clipPath = `clips/${beat.clip}`;
  const content = hasPublicFile(clipPath) ? (
    <Video
      src={staticFile(clipPath)}
      muted
      style={{width: '100%', height: '100%', objectFit: 'cover'}}
    />
  ) : (
    <Placeholder
      label={shot ?? beat.shot}
      palette={palette ?? beat.palette}
      art={art}
      noLabel={noLabel}
    />
  );
  if (freezeAt !== undefined) {
    return <FreezeAfter at={freezeAt}>{content}</FreezeAfter>;
  }
  return <AbsoluteFill>{content}</AbsoluteFill>;
};

const FreezeAfter: React.FC<{at: number; children: React.ReactNode}> = ({
  at,
  children,
}) => {
  const frame = useCurrentFrame();
  return frame < at ? (
    <AbsoluteFill>{children}</AbsoluteFill>
  ) : (
    <Freeze frame={at}>
      <AbsoluteFill>{children}</AbsoluteFill>
    </Freeze>
  );
};

const Placeholder: React.FC<{
  label: string;
  palette: Beat['palette'];
  art?: React.ReactNode;
  noLabel?: boolean;
}> = ({label, palette, art, noLabel}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const [deep, mid, light] = palette;
  const t = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{backgroundColor: deep, overflow: 'hidden'}}>
      {/* Ken Burns layer */}
      <AbsoluteFill
        style={{
          scale: interpolate(t, [0, 1], [1.02, 1.16], {
            easing: Easing.inOut(Easing.quad),
          }),
          translate: interpolate(t, [0, 1], ['0px 0px', '-40px -70px']),
          background: `radial-gradient(120% 70% at 30% 20%, ${light}cc 0%, transparent 55%),
             radial-gradient(90% 60% at 80% 75%, ${mid} 0%, transparent 70%),
             linear-gradient(180deg, ${mid} 0%, ${deep} 100%)`,
        }}
      >
        <Hills deep={deep} mid={mid} light={light} />
        {art}
      </AbsoluteFill>
      {/* vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(110% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)',
        }}
      />
      {noLabel ? null : <ShotLabel text={label} />}
    </AbsoluteFill>
  );
};

const Hills: React.FC<{deep: string; mid: string; light: string}> = ({
  deep,
  mid,
  light,
}) => (
  <svg
    viewBox="0 0 1080 1920"
    style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
    preserveAspectRatio="xMidYMid slice"
  >
    <path
      d="M0 1180 C 180 1060 300 1000 470 1050 S 760 900 900 980 S 1040 1010 1080 990 L1080 1920 L0 1920Z"
      fill={mid}
      opacity={0.55}
    />
    <path
      d="M0 1330 C 200 1240 340 1260 520 1200 S 820 1250 1080 1170 L1080 1920 L0 1920Z"
      fill={deep}
      opacity={0.7}
    />
    <path
      d="M0 1520 C 260 1450 420 1500 640 1440 S 920 1470 1080 1430 L1080 1920 L0 1920Z"
      fill={deep}
    />
    <circle cx="820" cy="520" r="90" fill={light} opacity={0.18} />
  </svg>
);

export const ShotLabel: React.FC<{text: string}> = ({text}) => (
  <div
    style={{
      position: 'absolute',
      left: 60,
      right: 60,
      top: 1110,
      display: 'flex',
      justifyContent: 'center',
    }}
  >
    <div
      style={{
        fontFamily: 'ui-monospace, Menlo, Consolas, monospace',
        fontSize: 30,
        letterSpacing: 1,
        color: 'rgba(255,255,255,0.92)',
        background: 'rgba(0,0,0,0.45)',
        border: '2px dashed rgba(255,255,255,0.55)',
        borderRadius: 14,
        padding: '14px 24px',
        textAlign: 'center',
        maxWidth: 900,
      }}
    >
      SHOT: {text}
    </div>
  </div>
);

export const Tag: React.FC<{
  text: string;
  style?: React.CSSProperties;
}> = ({text, style}) => (
  <div
    style={{
      position: 'absolute',
      right: 48,
      top: 1215,
      fontFamily: 'Helvetica, Arial, sans-serif',
      fontWeight: 700,
      fontSize: 26,
      letterSpacing: 0.5,
      color: '#fff',
      background: 'rgba(0,0,0,0.6)',
      border: '1.5px solid rgba(255,255,255,0.5)',
      borderRadius: 999,
      padding: '8px 18px',
      ...style,
    }}
  >
    {text}
  </div>
);
