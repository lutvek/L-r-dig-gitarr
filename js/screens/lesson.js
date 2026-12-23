// En lektion: Pling säger något, barnet gör något, sedan "Vidare".
import { h } from '../dom.js';
import { go, register } from '../nav.js';
import { setStars } from '../store.js';
import { mic } from '../audio/mic.js';
import { speech } from '../audio/speech.js';
import { synth } from '../audio/synth.js';
import { prepareMic } from '../micsetup.js';
import { pling } from '../ui/art.js';
import { icon } from '../ui/icons.js';
import { visa } from '../steps/visa.js';
import { peka } from '../steps/peka.js';
import { toner } from '../steps/toner.js';
import { ackord } from '../steps/ackord.js';
import { lat } from '../steps/lat.js';
import { komp } from '../steps/komp.js';

const STEPS = { visa, peka, toner, ackord, lat, komp };
// ms innan "Hoppa över" dyker upp. Låtar tar tid att lyssna på, så där dröjer det längre.
const SKIP_AFTER = { lat: 60000, komp: 60000 };
const SKIP_DEFAULT = 15000;

register('lesson', (root, { lesson, back = 'path', free = false }) => {
  let index = -1;
  let current = null;
  let timer = 0;
  let skips = 0;
  let alive = true;
  const results = [];

  const dots = lesson.steps.map(() => h('i', {}));
  const text = h('p', {});
  const stage = h('div', { class: 'stage' });
  const next = h('button', { class: 'btn btn-primary next', onclick: () => advance() });
  const skip = h('button', {
    class: 'skip',
    hidden: true,
    onclick: () => {
      skips++;
      advance();
    },
  }, 'Hoppa över');

  root.append(h('div', { class: 'lesson', style: { '--accent': lesson.module?.color || '#4457c9' } },
    h('header', { class: 'lesson-top' },
      h('button', { class: 'round', 'aria-label': 'Avsluta lektionen', onclick: () => go(back) }, icon('close')),
      h('div', { class: 'progress' }, dots),
      h('button', { class: 'round', 'aria-label': 'Läs upp igen', onclick: () => speech.say(text.textContent) }, icon('sound')),
    ),
    h('div', { class: 'bubble-row' }, h('div', { class: 'bubble-pling' }, pling()), h('div', { class: 'bubble' }, text)),
    stage,
    h('footer', { class: 'lesson-foot' }, skip, next),
  ));

  function show(i) {
    current?.();
    current = null;
    clearTimeout(timer);
    index = i;
    const step = lesson.steps[i];
    dots.forEach((d, k) => {
      d.className = k < i ? 'done' : k === i ? 'cur' : '';
    });
    text.textContent = step.text;
    stage.replaceChildren();
    stage.dataset.type = step.type;
    stage.scrollTop = 0;
    next.disabled = true;
    next.classList.remove('ready');
    next.replaceChildren(i + 1 < lesson.steps.length ? 'Vidare' : 'Klar!', icon('next'));
    skip.hidden = true;

    const ctx = {
      said: speech.say(step.text),
      done(result = {}) {
        results[i] = result;
        clearTimeout(timer);
        skip.hidden = true;
        next.disabled = false;
        if (!result.quiet) next.classList.add('ready');
      },
    };
    current = STEPS[step.type](stage, step, ctx) || null;
    if (next.disabled) {
      timer = setTimeout(() => {
        if (next.disabled) skip.hidden = false;
      }, SKIP_AFTER[step.type] ?? SKIP_DEFAULT);
    }
  }

  function advance() {
    if (index + 1 < lesson.steps.length) return show(index + 1);
    leave();
    if (free) return go(back);
    // Tre stjärnor: inget överhoppat och låtarna gick bra även med takten.
    const allBonus = results.every((r) => !r || r.bonus !== false);
    const stars = skips ? 1 : allBonus ? 3 : 2;
    setStars(lesson.id, stars);
    go('fira', { lesson, stars });
  }

  function leave() {
    alive = false;
    current?.();
    current = null;
    clearTimeout(timer);
    speech.stop();
    synth.stopAll();
    mic.stop();
  }

  speech.preload(lesson.steps.map((step) => step.text));
  prepareMic().then(() => {
    if (alive) show(0);
  });
  return leave;
});
