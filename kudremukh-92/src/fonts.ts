import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Self-hosted (public/fonts, SIL OFL) so renders work offline.
export const HEADLINE_FONT = 'Montserrat';
export const KANNADA_FONT = 'Noto Sans Kannada';

const faces: {family: string; file: string; weight: string; range?: string}[] = [
  {family: HEADLINE_FONT, file: 'montserrat-latin-800-normal.woff2', weight: '800'},
  {family: HEADLINE_FONT, file: 'montserrat-latin-900-normal.woff2', weight: '900'},
  {family: KANNADA_FONT, file: 'noto-sans-kannada-kannada-700-normal.woff2', weight: '700', range: 'U+0C80-0CFF, U+200C-200D, U+25CC'},
  {family: KANNADA_FONT, file: 'noto-sans-kannada-kannada-800-normal.woff2', weight: '800', range: 'U+0C80-0CFF, U+200C-200D, U+25CC'},
  {family: KANNADA_FONT, file: 'noto-sans-kannada-latin-700-normal.woff2', weight: '700', range: 'U+0000-00FF, U+2000-206F'},
  {family: KANNADA_FONT, file: 'noto-sans-kannada-latin-800-normal.woff2', weight: '800', range: 'U+0000-00FF, U+2000-206F'},
];

for (const f of faces) {
  loadFont({
    family: f.family,
    url: staticFile(`fonts/${f.file}`),
    weight: f.weight,
    unicodeRange: f.range,
  });
}

// White text with a dark outline (paint-order keeps the stroke outside the fill)
export const outlined = (strokePx: number): React.CSSProperties => ({
  color: '#ffffff',
  WebkitTextStroke: `${strokePx}px #0b0b0b`,
  paintOrder: 'stroke fill',
  textShadow: `0 ${strokePx}px ${strokePx * 2.5}px rgba(0,0,0,0.55)`,
});
