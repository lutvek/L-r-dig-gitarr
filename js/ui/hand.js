// Vänsterhanden bredvid greppbrädan: vilket finger ska trycka?
// Handflatan är mot barnet, så att fingrarna 1–4 ligger i samma ordning som banden.
import { h, s } from '../dom.js';
import { STRING_COLOR } from '../music.js';
import { fretboard } from './fretboard.js';

const FINGER_NAME = { 1: 'Pekfingret', 2: 'Långfingret', 3: 'Ringfingret', 4: 'Lillfingret' };
const FINGERS = [
  { n: 1, x: 24, y: 20 },
  { n: 2, x: 42, y: 8 },
  { n: 3, x: 60, y: 15 },
  { n: 4, x: 78, y: 32 },
];

/** "Ringfingret", "Finger 1 och 3", "Lös sträng" eller "Inga fingrar". */
export function fingerText(dots) {
  const used = dots.filter((d) => d.f > 0).map((d) => d.finger).sort((a, b) => a - b);
  if (used.length === 0) return dots.length > 0 ? 'Lös sträng' : 'Inga fingrar';
  if (used.length === 1) return FINGER_NAME[used[0]];
  return `Finger ${used.slice(0, -1).join(', ')} och ${used.at(-1)}`;
}

function hand(dots) {
  const pressed = new Map(dots.filter((d) => d.f > 0).map((d) => [d.finger, d]));
  return h('div', { class: 'hand' },
    s('svg', { viewBox: '-14 0 114 112', 'aria-hidden': 'true' },
      s('rect', { x: 9, y: 50, width: 17, height: 46, rx: 8.5, transform: 'rotate(-32 17 96)', class: 'hand-skin' }),
      FINGERS.map(({ n, x, y }) => {
        const dot = pressed.get(n);
        return s('g', { class: dot ? 'hand-finger on' : 'hand-finger' },
          s('rect', { x, y, width: 17, height: 84 - y, rx: 8.5, class: 'hand-skin', style: dot && { fill: STRING_COLOR[dot.s] } }),
          s('text', { x: x + 8.5, y: y + 17 }, n),
        );
      }),
      s('rect', { x: 23, y: 62, width: 73, height: 46, rx: 18, class: 'hand-skin' }),
    ),
    h('span', { class: 'hand-name' }, fingerText(dots)),
  );
}

/** Greppbrädan med handen bredvid. Samma argument som fretboard(). */
export function grip({ dots = [], strum = null } = {}) {
  return h('div', { class: 'grip' }, fretboard({ dots, strum }), hand(dots));
}
