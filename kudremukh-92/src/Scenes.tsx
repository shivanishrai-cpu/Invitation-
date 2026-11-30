import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {Beat, Transition} from './beats';
import {Overlay} from './Overlay';
import {hasPublicFile, ShotLabel, Tag, Visual} from './Visual';

export const TRANSITION_FRAMES = 12;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Entry effect applied to the incoming beat (the previous beat keeps playing underneath). */
const TransitionIn: React.FC<{type: Transition; children: React.ReactNode}> = ({
  type,
  children,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, TRANSITION_FRAMES], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.65, 0, 0.35, 1),
  });
  let style: React.CSSProperties = {};
  let edge: React.ReactNode = null;
  switch (type) {
    case 'whip-pan':
      style = {
        translate: `${interpolate(p, [0, 1], [1080, 0])}px 0px`,
        filter: `blur(${interpolate(p, [0, 0.7, 1], [40, 18, 0])}px)`,
      };
      break;
    case 'paper-wipe': {
      // diagonal reveal with a paper-coloured leading edge
      const x = interpolate(p, [0, 1], [-400, 1480]);
      style = {clipPath: `polygon(0 0, ${x}px 0, ${x - 400}px 100%, 0 100%)`};
      edge =
        p < 1 ? (
          <div
            style={{
              position: 'absolute',
              top: -200,
              bottom: -200,
              left: x - 230,
              width: 60,
              rotate: '11.8deg',
              background: 'linear-gradient(90deg, #efe6cf, #fffaf0)',
              boxShadow: '0 0 40px rgba(0,0,0,0.5)',
            }}
          />
        ) : null;
      break;
    }
    case 'dissolve':
      style = {opacity: p};
      break;
    case 'match-cut':
      style = {scale: interpolate(p, [0, 1], [1.18, 1]), opacity: interpolate(p, [0, 0.3], [0, 1], clamp)};
      break;
    case 'wipe-reveal':
      style = {clipPath: `inset(0 ${interpolate(p, [0, 1], [100, 0])}% 0 0)`};
      break;
    default:
      break; // hard-cut, freeze
  }
  return (
    <AbsoluteFill>
      <AbsoluteFill style={style}>{children}</AbsoluteFill>
      {edge}
    </AbsoluteFill>
  );
};

/** One beat: visual + overlays + tag, with its entry transition. */
export const BeatScene: React.FC<{beat: Beat; nominalFrames: number}> = ({
  beat,
  nominalFrames,
}) => {
  const {fps} = useVideoConfig();
  const overlays = beat.overlays.map((o, i) => {
    const from = Math.round(o.at * fps);
    const next = beat.overlays[i + 1];
    const to = next ? Math.round(next.at * fps) : nominalFrames;
    return {...o, from, dur: to - from};
  });

  return (
    <TransitionIn type={beat.transitionIn}>
      <BeatVisual beat={beat} />
      {beat.tag && beat.id !== 'scars' ? <Tag text={beat.tag} /> : null}
      {overlays.map((o) => (
        <Sequence key={o.from} from={o.from} durationInFrames={o.dur} layout="none">
          <Overlay text={o.text} outFrame={next(o, overlays) ? o.dur : undefined} />
        </Sequence>
      ))}
    </TransitionIn>
  );
};

const next = <T extends {from: number}>(o: T, all: T[]) => all.indexOf(o) < all.length - 1;

const BeatVisual: React.FC<{beat: Beat}> = ({beat}) => {
  switch (beat.id) {
    case 'ruling':
      return <Visual beat={beat} art={<CourtAndJudgment />} />;
    case 'today':
      return <Visual beat={beat} art={<StreamAndPin />} />;
    case 'scars':
      return <SplitScars beat={beat} />;
    case 'cta':
      return <Visual beat={beat} freezeAt={36} art={<Sunrise />} />;
    default:
      return <Visual beat={beat} />;
  }
};

/* ---------- per-beat placeholder art ---------- */

// Generic neoclassical facade silhouette (no emblems) + a judgment page being "typed".
const CourtAndJudgment: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const page = spring({frame: frame - 10, fps, config: {damping: 16}});
  const lines = 12;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <g fill="#0a0c12" opacity={0.85}>
          <polygon points="140,700 540,520 940,700" />
          <rect x="160" y="700" width="760" height="40" />
          {Array.from({length: 7}).map((_, i) => (
            <rect key={i} x={190 + i * 105} y="760" width="46" height="420" />
          ))}
          <rect x="130" y="1180" width="820" height="50" />
          <rect x="90" y="1230" width="900" height="60" />
        </g>
      </svg>
      <div
        style={{
          position: 'absolute',
          left: 250,
          top: 730,
          width: 580,
          height: 370,
          background: '#f6f0e1',
          borderRadius: 6,
          boxShadow: '0 30px 60px rgba(0,0,0,0.55)',
          padding: '36px 40px',
          rotate: `${interpolate(page, [0, 1], [-14, -4])}deg`,
          translate: `0px ${interpolate(page, [0, 1], [500, 0])}px`,
          opacity: interpolate(page, [0, 0.2], [0, 1], clamp),
        }}
      >
        <div style={{fontFamily: 'Georgia, serif', fontSize: 24, fontWeight: 700, color: '#2b2b2b', marginBottom: 14}}>
          JUDGMENT · 30.10.2002
        </div>
        {Array.from({length: lines}).map((_, i) => {
          const w = interpolate(frame, [30 + i * 9, 42 + i * 9], [0, i % 4 === 3 ? 60 : 100], clamp);
          return (
            <div key={i} style={{height: 9, marginBottom: 12, width: `${w}%`, background: '#9a9184', borderRadius: 4}} />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const StreamAndPin: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pin = spring({frame: frame - 5.5 * fps, fps, config: {damping: 9, stiffness: 140}});
  const dash = -frame * 6;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <path
          d="M560 980 C 520 1150 640 1250 560 1400 S 420 1650 520 1920"
          stroke="#bff3ff"
          strokeWidth={34}
          fill="none"
          opacity={0.75}
          strokeLinecap="round"
        />
        <path
          d="M560 980 C 520 1150 640 1250 560 1400 S 420 1650 520 1920"
          stroke="#ffffff"
          strokeWidth={8}
          fill="none"
          strokeDasharray="30 50"
          strokeDashoffset={dash}
          opacity={0.8}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: 560 - 150,
          top: 760,
          width: 300,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          scale: pin,
          transformOrigin: '50% 100%',
        }}
      >
        <div
          style={{
            fontFamily: 'Helvetica, Arial, sans-serif',
            fontWeight: 800,
            fontSize: 34,
            color: '#0b2b2a',
            background: '#ffffff',
            borderRadius: 12,
            padding: '8px 18px',
            marginBottom: 10,
            boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
          }}
        >
          Gangamoola
        </div>
        <svg width="90" height="120" viewBox="0 0 24 32">
          <path d="M12 0C5.4 0 0 5.4 0 12c0 9 12 20 12 20s12-11 12-20C24 5.4 18.6 0 12 0z" fill="#e5453a" />
          <circle cx="12" cy="12" r="4.5" fill="#fff" />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

const Sunrise: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <circle cx="540" cy={interpolate(frame, [0, 36], [1120, 1060], clamp)} r="130" fill="#ffe2a0" opacity={0.85} />
      <path d="M0 1240 L 380 900 L 520 1010 L 700 760 L 1080 1200 L1080 1920 L0 1920Z" fill="#1d0f26" opacity={0.92} />
    </svg>
  );
};

// Split screen: left = eroded slope (real/placeholder), right = AI regrowth timelapse.
const SplitScars: React.FC<{beat: Beat}> = ({beat}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const usingClip = hasPublicFile(`clips/${beat.clip}`);
  const grow = interpolate(frame, [0.6 * fps, 9 * fps], [0, 1], clamp);
  if (usingClip) {
    return (
      <AbsoluteFill>
        <Visual beat={beat} />
        <Tag text="AI illustration" />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{clipPath: 'inset(0 50% 0 0)'}}>
        <Visual beat={beat} noLabel palette={['#3b2a1a', '#8a6a3f', '#d2a56a']} art={<Gullies />} />
      </AbsoluteFill>
      <AbsoluteFill style={{clipPath: 'inset(0 0 0 50%)'}}>
        <Visual
          beat={beat}
          noLabel
          palette={['#1e3a1a', '#4f8f3f', '#b9e38a']}
          art={<Regrowth amount={grow} />}
        />
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 538, top: 0, bottom: 0, width: 4, background: '#fff'}} />
      <ShotLabel text={beat.shot} />
      <Tag text="AI illustration" style={{right: 32}} />
    </AbsoluteFill>
  );
};

const Gullies: React.FC = () => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    {[160, 300, 420].map((x, i) => (
      <path key={i} d={`M${x} 1000 C ${x + 30} 1200 ${x - 40} 1400 ${x + 20} 1920`} stroke="#5a3a1e" strokeWidth={26 - i * 6} fill="none" opacity={0.8} />
    ))}
  </svg>
);

const Regrowth: React.FC<{amount: number}> = ({amount}) => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    {Array.from({length: 70}).map((_, i) => {
      const x = 560 + ((i * 137) % 500);
      const y = 1050 + ((i * 283) % 820);
      const h = 30 + ((i * 53) % 70);
      const k = Math.max(0, Math.min(1, amount * 1.6 - (i % 10) / 16));
      return (
        <path
          key={i}
          d={`M${x} ${y} q 6 ${-h * k * 0.6} ${-4} ${-h * k}`}
          stroke="#8fd16a"
          strokeWidth={7}
          fill="none"
          strokeLinecap="round"
          opacity={0.9}
        />
      );
    })}
  </svg>
);
