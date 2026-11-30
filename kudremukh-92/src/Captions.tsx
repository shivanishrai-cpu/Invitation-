import React, {useMemo} from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {BEATS, CAPTION_WORDS_PER_CHUNK, SAFE_BOTTOM} from './beats';
import {HEADLINE_FONT, KANNADA_FONT, outlined} from './fonts';
import {VO_WORDS, type VoWord} from './vo-words.generated';

/** Fallback when public/vo.mp3 is missing: spread the English VO evenly over each beat. */
const fallbackWords = (): VoWord[] =>
  BEATS.flatMap((b) => {
    const words = b.voEn.split(/\s+/).filter(Boolean);
    const span = (b.end - b.start - 0.2) / words.length;
    return words.map((w, i) => ({
      beat: b.id,
      word: w,
      start: b.start + i * span,
      end: b.start + (i + 1) * span,
    }));
  });

type Chunk = {words: VoWord[]; start: number; end: number};

const toChunks = (words: VoWord[]): Chunk[] => {
  const chunks: Chunk[] = [];
  let cur: VoWord[] = [];
  const flush = () => {
    if (cur.length) chunks.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
    cur = [];
  };
  words.forEach((w, i) => {
    const prev = words[i - 1];
    if (prev && (prev.beat !== w.beat || /[.?!:,]$/.test(prev.word))) flush();
    cur.push(w);
    if (cur.length >= CAPTION_WORDS_PER_CHUNK) flush();
  });
  flush();
  // hold each chunk until the next one starts (max +0.6 s)
  return chunks.map((c, i) => ({
    ...c,
    end: Math.min(chunks[i + 1]?.start ?? c.end + 0.6, c.end + 0.6),
  }));
};

export const Captions: React.FC<{useVoTimings: boolean}> = ({useVoTimings}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const kannada = useVoTimings && VO_WORDS.length > 0;
  const chunks = useMemo(() => toChunks(kannada ? VO_WORDS : fallbackWords()), [kannada]);
  const chunk = chunks.find((c) => t >= c.start && t < c.end);
  if (!chunk) return null;

  const pop = spring({
    frame: frame - Math.round(chunk.start * fps),
    fps,
    config: {damping: 14, stiffness: 220},
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 50,
        right: 50,
        bottom: SAFE_BOTTOM,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'flex-end',
        gap: '0 22px',
        scale: interpolate(pop, [0, 1], [0.85, 1]),
        opacity: interpolate(pop, [0, 0.3], [0, 1], {extrapolateRight: 'clamp'}),
      }}
    >
      {chunk.words.map((w, i) => {
        const active = t >= w.start && t < (chunk.words[i + 1]?.start ?? chunk.end);
        const spoken = t >= w.start;
        return (
          <span
            key={i}
            style={{
              fontFamily: kannada ? KANNADA_FONT : HEADLINE_FONT,
              fontWeight: 800,
              fontSize: kannada ? 70 : 66,
              lineHeight: 1.35,
              ...outlined(7),
              color: active ? '#FFD84A' : spoken ? '#ffffff' : 'rgba(255,255,255,0.78)',
              scale: active ? 1.08 : 1,
              display: 'inline-block',
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};
