// En rad tabulatur som rullar förbi ett spelhuvud.
import { h, s } from '../dom.js';
import { STRING_COLOR, STRING_NAME } from '../music.js';

const BEAT = 66;
const PAD = 34;
const TOP = 24;
const GAP = 25;
const HEAD = 104;

export function createTabStrip(notes, { total, lyrics = true } = {}) {
  const beats = total ?? (notes.length ? notes.at(-1).beat + notes.at(-1).d : 4);
  const hasLyrics = lyrics && notes.some((n) => n.l);
  const H = TOP + 5 * GAP + (hasLyrics ? 52 : 24);
  const contentW = PAD + beats * BEAT;
  const W = contentW + 600;
  const x = (beat) => PAD + beat * BEAT;
  const y = (string) => TOP + (string - 1) * GAP;

  const svg = s('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` });
  for (let string = 1; string <= 6; string++) {
    svg.append(s('line', {
      x1: 0, x2: W, y1: y(string), y2: y(string),
      stroke: STRING_COLOR[string], 'stroke-width': 1.2 + string * 0.4, opacity: 0.55,
    }));
  }
  for (let bar = 0; bar * 4 <= beats; bar++) {
    const bx = x(bar * 4) - BEAT / 2;
    if (bx > 0) svg.append(s('line', { x1: bx, x2: bx, y1: y(1), y2: y(6), class: 'tab-bar' }));
  }
  const marks = notes.map((n, i) => {
    const g = s('g', { class: 'tab-note', 'data-i': i, transform: `translate(${x(n.beat)} ${y(n.s)})` },
      s('circle', { r: 14, fill: STRING_COLOR[n.s] }),
      s('text', { y: 6 }, n.f),
    );
    svg.append(g);
    if (hasLyrics && n.l) svg.append(s('text', { x: x(n.beat), y: y(6) + 40, class: 'tab-lyric', 'data-l': i }, n.l));
    return g;
  });

  const track = h('div', { class: 'tab-track' }, svg);
  const labels = h('div', { class: 'tab-labels' },
    [1, 2, 3, 4, 5, 6].map((string) => h('span', { style: { top: `${y(string)}px`, color: STRING_COLOR[string] } }, STRING_NAME[string])),
  );
  const playhead = h('div', { class: 'tab-playhead' });
  const el = h('div', { class: 'tab', style: { height: `${H}px` } }, track, playhead, labels);

  let current = -1;
  // Korta fraser som får plats visas stilla och centrerade i stället för att rulla.
  const fits = () => beats * BEAT + 24 <= el.clientWidth - 40;

  function place(beat, smooth) {
    track.style.transition = smooth ? 'transform .25s ease-out' : 'none';
    if (fits()) {
      const offset = 40 + (el.clientWidth - 40 - beats * BEAT) / 2 - (PAD - BEAT / 2);
      track.style.transform = `translateX(${Math.round(offset)}px)`;
      playhead.hidden = true;
    } else {
      track.style.transform = `translateX(${HEAD - x(beat)}px)`;
      playhead.hidden = false;
    }
  }

  const api = {
    el,
    /** Flytta till en ton (vänta-läget). */
    setIndex(i) {
      api.setCurrent(i);
      if (notes[i]) place(notes[i].beat, true);
    },
    /** Flytta mjukt till ett slag (när musiken går). */
    setBeat(beat) {
      place(beat, false);
    },
    setCurrent(i) {
      if (i === current) return;
      marks[current]?.classList.remove('cur');
      marks[i]?.classList.add('cur');
      current = i;
    },
    mark(i, state) {
      marks[i]?.classList.add(state);
    },
    reset() {
      marks.forEach((m) => m.setAttribute('class', 'tab-note'));
      current = -1;
      place(notes[0]?.beat ?? 0, false);
    },
  };
  // Lägg rätt så fort raden syns på skärmen.
  requestAnimationFrame(() => place(notes[0]?.beat ?? 0, false));
  return api;
}
