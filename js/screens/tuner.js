import { h } from '../dom.js';
import { go, register } from '../nav.js';
import { mic } from '../audio/mic.js';
import { prepareMic } from '../micsetup.js';
import { icon } from '../ui/icons.js';
import { mountTuner } from '../ui/tuner.js';

register('tuner', (root) => {
  const page = h('main', { class: 'page' });
  let cleanup = null;
  let alive = true;
  root.append(
    h('header', { class: 'topbar' },
      h('button', { class: 'round', 'aria-label': 'Tillbaka till stigen', onclick: () => go('path') }, icon('back')),
      h('h1', {}, 'Stäm gitarren'),
    ),
    page,
  );
  prepareMic().then(() => {
    if (!alive) return;
    page.append(h('p', { class: 'lead' }, 'Börja med den tjockaste strängen. Skruva lite i taget och spela igen.'));
    cleanup = mountTuner(page);
  });
  return () => {
    alive = false;
    cleanup?.();
    mic.stop();
  };
});
