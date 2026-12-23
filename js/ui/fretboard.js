// Greppbräda sedd som tabulaturen: tunnaste strängen överst, sadeln till vänster.
import { s } from '../dom.js';
import { STRING_COLOR, STRING_NAME } from '../music.js';

const W = 380;
const NUT = 64;
const FRET = 74;
const TOP = 26;
const GAP = 27;

/**
 * dots:  [{ s, f, finger }] – f = 0 betyder lös sträng.
 * strum: vilka strängar som ska klinga (övriga tonas ner). null = visa alla lika.
 */
export function fretboard({ dots = [], strum = null } = {}) {
  const H = TOP + 5 * GAP + 40;
  const svg = s('svg', { class: 'fretboard', viewBox: `0 0 ${W} ${H}`, role: 'img' });
  const y = (string) => TOP + (string - 1) * GAP;

  svg.append(
    s('rect', { x: NUT, y: TOP - 13, width: W - NUT - 6, height: 5 * GAP + 26, rx: 8, class: 'fb-wood' }),
    s('rect', { x: NUT - 5, y: TOP - 13, width: 8, height: 5 * GAP + 26, rx: 2, class: 'fb-nut' }),
  );
  for (let f = 1; f <= 4; f++) {
    const x = NUT + f * FRET;
    svg.append(
      s('line', { x1: x, x2: x, y1: TOP - 13, y2: TOP + 5 * GAP + 13, class: 'fb-fret' }),
      s('text', { x: x - FRET / 2, y: H - 8, class: 'fb-num' }, f),
    );
  }

  for (let string = 1; string <= 6; string++) {
    const on = !strum || strum.includes(string);
    const open = dots.some((d) => d.s === string && d.f === 0);
    const g = s('g', { class: on ? 'fb-string' : 'fb-string off' });
    g.append(
      s('line', {
        x1: NUT, x2: W - 6, y1: y(string), y2: y(string),
        stroke: STRING_COLOR[string], 'stroke-width': 1.6 + string * 0.55, 'stroke-linecap': 'round',
      }),
      s('circle', { cx: 30, cy: y(string), r: 12, fill: STRING_COLOR[string], class: open ? 'fb-open ring' : 'fb-open' }),
      s('text', { x: 30, y: y(string) + 5, class: 'fb-name' }, STRING_NAME[string]),
    );
    if (!on) g.append(s('text', { x: 52, y: y(string) + 5, class: 'fb-mute' }, '×'));
    svg.append(g);
  }

  for (const d of dots) {
    if (d.f === 0) continue;
    const x = NUT + d.f * FRET - FRET * 0.3; // nära bandstaven, där det är lättast att trycka
    svg.append(
      s('circle', { cx: x, cy: y(d.s), r: 14, fill: STRING_COLOR[d.s], class: 'fb-dot' }),
      s('text', { x, y: y(d.s) + 6, class: 'fb-finger' }, d.finger ?? d.f),
    );
  }
  return svg;
}

/** Var ska fingret sitta för en ton i tabulaturen? I band 1–3 har varje finger sitt eget band. */
export const dotFor = (note) => ({ s: note.s, f: note.f, finger: note.f });
