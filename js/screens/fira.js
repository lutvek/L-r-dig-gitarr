// Lektionen är klar: stjärnor, konfetti och vägen vidare.
import { h } from '../dom.js';
import { go, register } from '../nav.js';
import { profile } from '../store.js';
import { synth } from '../audio/synth.js';
import { freeSong } from '../content/lessons.js';
import { SONGS } from '../content/songs.js';
import { confetti, pling } from '../ui/art.js';
import { icon } from '../ui/icons.js';

const HINT = {
  1: 'Prova igen utan att hoppa över något, så får du fler stjärnor.',
  2: 'Den tredje stjärnan får du när låten går jättebra med takten.',
  3: 'Alla tre stjärnorna!',
};

register('fira', (root, { lesson, stars }) => {
  const me = profile();
  // Låtarna i lektionen, så att de går att spela igen direkt.
  const songs = [...new Set(lesson.steps.map((st) => st.song))].filter((id) => typeof id === 'string' && !SONGS[id].exercise);
  const page = h('main', { class: 'page fira', style: { '--accent': lesson.module?.color } },
    h('div', { class: 'fira-pling' }, pling('wow')),
    h('h1', {}, `Bra jobbat, ${me?.name || 'du'}!`),
    h('p', { class: 'fira-lesson' }, lesson.icon, ' ', lesson.title),
    h('div', { class: 'big-stars' }, [1, 2, 3].map((n) => h('span', { class: n <= stars ? 'on' : '', style: { animationDelay: `${n * 0.25}s` } }, '★'))),
    h('p', { class: 'fira-hint' }, HINT[stars]),
    lesson.diploma && h('div', { class: 'diploma' },
      h('small', {}, 'Diplom'),
      h('strong', {}, me?.name),
      h('span', {}, 'har spelat Stora konserten och kan tabulatur, ackord och låtar på gitarr.'),
    ),
    songs.length > 0 && h('div', { class: 'row fira-songs' },
      songs.map((id) => h('button', {
        class: 'btn btn-go',
        onclick: () => go('lesson', { free: true, back: 'path', lesson: freeSong(id, lesson.module) }),
      }, icon('replay', 22), `Spela ${SONGS[id].title}`)),
    ),
    h('div', { class: 'row' },
      h('button', { class: 'btn btn-soft', onclick: () => go('lesson', { lesson }) }, 'Gör om lektionen'),
      h('button', { class: 'btn btn-primary', onclick: () => go('path') }, 'Vidare', icon('next')),
    ),
  );
  root.append(page);
  confetti(root);
  // En liten fanfar: ett G-ackord uppåt.
  synth.resume().then(() => [55, 59, 62, 67].forEach((m, i) => synth.pluck(m, synth.now() + 0.1 + i * 0.12, { gain: 0.5 })));
  return () => synth.stopAll();
});
