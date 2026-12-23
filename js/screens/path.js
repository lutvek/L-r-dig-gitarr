// Stigen: alla delar och lektioner, med stjärnor och lås.
import { h } from '../dom.js';
import { go, register } from '../nav.js';
import { profile, starsFor, state, totalStars } from '../store.js';
import { LESSONS, MODULES } from '../content/lessons.js';
import { pling, starRow } from '../ui/art.js';
import { icon } from '../ui/icons.js';

const ZIGZAG = [0, 1, 0, -1];

register('path', (root) => {
  const me = profile();
  if (!me) return go('profiles');

  // Nästa lektion = den första som inte är klar. Allt fram till den är upplåst.
  const nextIndex = LESSONS.findIndex((l) => !starsFor(l.id));
  const unlocked = (lessonId) => {
    const i = LESSONS.findIndex((l) => l.id === lessonId);
    return state.settings.unlockAll || nextIndex === -1 || i <= nextIndex;
  };
  let step = 0;
  let currentNode = null;

  const top = h('header', { class: 'topbar' },
    h('button', { class: 'me', onclick: () => go('profiles'), 'aria-label': 'Byt spelare' },
      h('span', { class: 'avatar' }, me.avatar), h('strong', {}, me.name)),
    h('span', { class: 'total-stars' }, '★ ', totalStars()),
    h('nav', {},
      h('button', { class: 'tool', onclick: () => go('songs') }, icon('music'), 'Låtar'),
      h('button', { class: 'tool', onclick: () => go('tuner') }, icon('tune'), 'Stäm'),
      h('button', { class: 'tool', onclick: () => go('adults') }, icon('people'), 'Vuxna'),
    ),
  );

  const trail = h('main', { class: 'trail' },
    MODULES.map((module, m) => h('section', { class: 'module', style: { '--accent': module.color } },
      h('div', { class: 'module-head' },
        h('span', { class: 'module-no' }, `Del ${m + 1}`),
        h('h2', {}, module.title),
        h('p', {}, module.blurb),
      ),
      h('div', { class: 'nodes' },
        module.lessons.map((lesson) => {
          const stars = starsFor(lesson.id);
          const open = unlocked(lesson.id);
          const isNext = LESSONS[nextIndex]?.id === lesson.id;
          const shift = ZIGZAG[step++ % ZIGZAG.length];
          const node = h('button', {
            class: `node${open ? '' : ' locked'}${stars ? ' done' : ''}${isNext ? ' next' : ''}`,
            style: { '--shift': shift },
            disabled: !open,
            'aria-label': `${lesson.title}${open ? '' : ', låst'}`,
            onclick: () => go('lesson', { lesson: { ...lesson, module } }),
          },
            h('span', { class: 'node-disc' }, open ? lesson.icon : icon('lock', 30)),
            isNext && h('span', { class: 'node-pling' }, pling()),
            h('span', { class: 'node-title' }, lesson.title),
            stars ? starRow(stars) : h('span', { class: 'stars placeholder' }),
          );
          if (isNext) currentNode = node;
          return node;
        }),
      ),
    )),
  );

  root.append(top, trail);
  requestAnimationFrame(() => currentNode?.scrollIntoView({ block: 'center' }));
});
