// Bilder: Pling, gitarren med sina delar, strängarna, konfetti och betygsgubbar.
import { h, s } from '../dom.js';
import { OPEN, STRING_COLOR, STRING_NAME } from '../music.js';
import { synth } from '../audio/synth.js';

/** Pling, plektrumet som guidar barnet. mood: 'glad' | 'wow' */
export function pling(mood = 'glad') {
  return s('svg', { class: 'pling', viewBox: '0 0 100 104', role: 'img', 'aria-label': 'Pling' },
    s('path', { d: 'M50 6 C82 6 96 30 89 54 C82 78 63 97 50 99 C37 97 18 78 11 54 C4 30 18 6 50 6Z', class: 'pling-body' }),
    s('path', { d: 'M30 20 C40 12 60 12 70 20', class: 'pling-shine' }),
    s('circle', { cx: 36, cy: 44, r: 9, fill: '#fff' }),
    s('circle', { cx: 64, cy: 44, r: 9, fill: '#fff' }),
    s('circle', { cx: 38, cy: 45, r: 4.5, class: 'pling-eye' }),
    s('circle', { cx: 66, cy: 45, r: 4.5, class: 'pling-eye' }),
    mood === 'wow'
      ? s('ellipse', { cx: 50, cy: 68, rx: 7, ry: 8, class: 'pling-mouth-open' })
      : s('path', { d: 'M38 62 Q50 76 62 62', class: 'pling-mouth' }),
  );
}

export const PARTS = {
  kropp: 'Kropp',
  ljudhal: 'Ljudhål',
  hals: 'Hals',
  huvud: 'Huvud',
};

/**
 * Gitarren liggande, huvudet till vänster.
 * part: del som lyser upp. onPick(part): gör delarna tryckbara.
 */
export function guitar({ part = null, onPick = null } = {}) {
  const svg = s('svg', { class: 'guitar', viewBox: '0 -26 620 302', role: 'img' });
  const cls = (name) => `g-part${part === name ? ' lit' : ''}`;

  const body = s('g', { class: cls('kropp'), 'data-part': 'kropp' },
    s('ellipse', { cx: 470, cy: 125, rx: 122, ry: 104, class: 'g-body-edge' }),
    s('ellipse', { cx: 352, cy: 125, rx: 84, ry: 82, class: 'g-body-edge' }),
    s('ellipse', { cx: 470, cy: 125, rx: 118, ry: 100, class: 'g-body' }),
    s('ellipse', { cx: 352, cy: 125, rx: 80, ry: 78, class: 'g-body' }),
    s('rect', { x: 512, y: 96, width: 16, height: 58, rx: 4, class: 'g-bridge' }),
  );
  const neck = s('g', { class: cls('hals'), 'data-part': 'hals' },
    s('rect', { x: 108, y: 106, width: 250, height: 38, rx: 3, class: 'g-neck' }),
    [0, 1, 2, 3, 4, 5, 6, 7].map((i) => s('line', { x1: 136 + i * 28, x2: 136 + i * 28, y1: 106, y2: 144, class: 'g-fret' })),
  );
  const head = s('g', { class: cls('huvud'), 'data-part': 'huvud' },
    s('rect', { x: 30, y: 97, width: 82, height: 56, rx: 12, class: 'g-head' }),
    [0, 1, 2].map((i) => [
      s('circle', { cx: 48 + i * 24, cy: 88, r: 8, class: 'g-peg' }),
      s('circle', { cx: 48 + i * 24, cy: 162, r: 8, class: 'g-peg' }),
    ]),
  );
  const hole = s('g', { class: cls('ljudhal'), 'data-part': 'ljudhal' },
    s('circle', { cx: 398, cy: 125, r: 37, class: 'g-rosette' }),
    s('circle', { cx: 398, cy: 125, r: 30, class: 'g-hole' }),
  );
  const strings = s('g', { class: 'g-strings' },
    [1, 2, 3, 4, 5, 6].map((n) => s('line', {
      x1: 60, x2: 520, y1: 110 + (n - 1) * 6, y2: 110 + (n - 1) * 6,
      stroke: STRING_COLOR[n], 'stroke-width': 0.9 + n * 0.3,
    })),
  );
  svg.append(body, neck, head, hole, strings);

  if (part) {
    const at = { kropp: [470, 264], ljudhal: [398, 6], hals: [232, 90], huvud: [70, 206] }[part];
    svg.append(s('text', { x: at[0], y: at[1], class: 'g-label' }, PARTS[part]));
  }
  if (onPick) {
    svg.classList.add('pickable');
    for (const g of [body, neck, head, hole]) {
      g.addEventListener('click', (event) => {
        event.stopPropagation();
        onPick(g.dataset.part, g);
      });
    }
  }
  return svg;
}

/** De sex strängarna som tryckbara staplar. show: vilka som ska lyftas fram. */
export function strings({ show = null, rhyme = false } = {}) {
  const words = { 6: 'En', 5: 'Apa', 4: 'Dansar', 3: 'Glatt', 2: 'Bort', 1: 'Eftermiddagen' };
  const order = rhyme ? [6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6];
  return h('div', { class: 'strings-art' },
    order.map((n) => h('button', {
      class: `string-row${show && !show.includes(n) ? ' dim' : ''}`,
      style: { '--c': STRING_COLOR[n] },
      'aria-label': `Sträng ${n}, ${STRING_NAME[n]}`,
      onclick: async () => {
        await synth.resume();
        synth.pluck(OPEN[n], 0, { dur: 1.2 });
      },
    },
      h('span', { class: 'string-num' }, n),
      h('span', { class: 'string-line', style: { height: `${2 + n * 1.3}px` } }),
      h('span', { class: 'string-name' }, STRING_NAME[n]),
      rhyme && h('span', { class: 'string-word' }, words[n]),
    )),
  );
}

export function confetti(root) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = Object.values(STRING_COLOR);
  const box = h('div', { class: 'confetti', 'aria-hidden': 'true' });
  for (let i = 0; i < 44; i++) {
    box.append(h('i', {
      style: {
        left: `${Math.random() * 100}%`,
        background: colors[i % colors.length],
        animationDelay: `${Math.random() * 0.6}s`,
        animationDuration: `${1.8 + Math.random() * 1.4}s`,
        transform: `rotate(${Math.random() * 360}deg)`,
      },
    }));
  }
  root.append(box);
  setTimeout(() => box.remove(), 4000);
}

/** "Hur gick det?" – barnet bedömer själv. onPick(1–3). */
export function faces(onPick) {
  const options = [
    { score: 3, face: '😀', label: 'Jättebra!' },
    { score: 2, face: '🙂', label: 'Ganska bra' },
    { score: 1, face: '😅', label: 'Svårt' },
  ];
  const row = h('div', { class: 'faces' },
    h('p', { class: 'faces-q' }, 'Hur gick det?'),
    h('div', { class: 'faces-row' },
      options.map((o) => h('button', {
        class: 'face',
        onclick: () => {
          row.querySelectorAll('.face').forEach((b) => b.classList.remove('picked'));
          row.querySelector(`[data-score="${o.score}"]`).classList.add('picked');
          onPick(o.score);
        },
        'data-score': o.score,
      }, h('span', { class: 'face-emoji' }, o.face), h('span', {}, o.label))),
    ),
  );
  return row;
}

export const starRow = (n, max = 3) =>
  h('span', { class: 'stars', 'aria-label': `${n} av ${max} stjärnor` },
    Array.from({ length: max }, (_, i) => h('span', { class: i < n ? 'star on' : 'star' }, '★')));
