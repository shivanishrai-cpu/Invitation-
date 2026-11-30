import {Audio} from '@remotion/media';
import React from 'react';
import {
  AbsoluteFill,
  Composition,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  BEATS,
  DURATION_SECONDS,
  END_CARD,
  FPS,
  HEIGHT,
  MUSIC_DB,
  SFX_DB,
  WIDTH,
} from './beats';
import {Captions} from './Captions';
import {HEADLINE_FONT, outlined} from './fonts';
import {BeatScene, TRANSITION_FRAMES} from './Scenes';
import {hasPublicFile} from './Visual';

const dbToGain = (db: number) => Math.pow(10, db / 20);

export const MyComposition = () => {
  return (
    <Composition
      id="Kudremukh92"
      component={Reel}
      durationInFrames={DURATION_SECONDS * FPS}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};

export const Reel: React.FC = () => {
  const {fps, durationInFrames} = useVideoConfig();
  const hasVo = hasPublicFile('vo.mp3');

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {BEATS.map((b, i) => {
        const from = Math.round(b.start * fps);
        const nominal = Math.round((b.end - b.start) * fps);
        // keep each beat alive a little past its end so the next beat can transition over it
        const tail = i < BEATS.length - 1 ? TRANSITION_FRAMES : 0;
        return (
          <Sequence key={b.id} name={`${i + 1}. ${b.id}`} from={from} durationInFrames={nominal + tail}>
            <BeatScene beat={b} nominalFrames={nominal} />
          </Sequence>
        );
      })}

      <Sequence name="End card" from={Math.round(END_CARD.startsAt * fps)}>
        <EndCard />
      </Sequence>

      <Sequence name="Captions">
        <Captions useVoTimings={hasVo} />
      </Sequence>

      {/* ---- audio ---- */}
      {hasVo ? <Audio src={staticFile('vo.mp3')} /> : null}
      {hasPublicFile('music.mp3') ? (
        <Audio
          src={staticFile('music.mp3')}
          loop
          volume={(f) =>
            dbToGain(MUSIC_DB) *
            interpolate(f, [0, 15, durationInFrames - 30, durationInFrames], [0, 1, 1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })
          }
        />
      ) : null}
      {BEATS.flatMap((b) =>
        (b.sfx ?? [])
          .filter((s) => hasPublicFile(`sfx/${s.file}`))
          .map((s) => (
            <Sequence key={`${b.id}-${s.file}`} name={`sfx ${s.file}`} from={Math.round((b.start + s.at) * fps)}>
              <Audio src={staticFile(`sfx/${s.file}`)} volume={dbToGain(SFX_DB)} />
            </Sequence>
          )),
      )}
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 200}});
  return (
    <AbsoluteFill
      style={{
        backgroundColor: `rgba(8,10,14,${interpolate(p, [0, 1], [0, 0.82])})`,
        justifyContent: 'center',
        alignItems: 'center',
        padding: '0 80px',
      }}
    >
      <div
        style={{
          opacity: p,
          translate: `0px ${interpolate(p, [0, 1], [40, 0])}px`,
          textAlign: 'center',
          marginTop: -120,
        }}
      >
        <div style={{fontFamily: HEADLINE_FONT, fontWeight: 900, fontSize: 88, ...outlined(8)}}>
          {END_CARD.title}
        </div>
        <div
          style={{
            marginTop: 36,
            fontFamily: HEADLINE_FONT,
            fontWeight: 800,
            fontSize: 40,
            lineHeight: 1.35,
            color: '#e9edf2',
          }}
        >
          {END_CARD.source}
        </div>
      </div>
    </AbsoluteFill>
  );
};
