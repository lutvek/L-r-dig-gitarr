// Mina låtar: kom tillbaka till det du redan kan. Gamla låtar ska spelas ofta!
import { h } from '../dom.js';
import { go, register } from '../nav.js';
import { starsFor, state } from '../store.js';
import { LESSONS, songsInOrder } from '../content/lessons.js';
import { SONGS } from '../content/songs.js';
import { icon } from '../ui/icons.js';

register('songs', (root) => {
  const items = songsInOrder().filter(({ song }) => !SONGS[song].exercise);
  root.append(
    h('header', { class: 'topbar' },
      h('button', { class: 'round', 'aria-label': 'Tillbaka till stigen', onclick: () => go('path') }, icon('back')),
      h('h1', {}, 'Mina låtar'),
    ),
    h('main', { class: 'page' },
      h('p', { class: 'lead' }, 'Spela dina gamla låtar ofta. Då sitter de i fingrarna!'),
      h('div', { class: 'song-list' },
        items.map(({ song, lessonId }) => {
          const data = SONGS[song];
          const lesson = LESSONS.find((l) => l.id === lessonId);
          const open = state.settings.unlockAll || starsFor(lessonId) > 0;
          return h('button', {
            class: open ? 'song' : 'song locked',
            disabled: !open,
            style: { '--accent': lesson.module.color },
            onclick: () => go('lesson', {
              free: true,
              back: 'songs',
              lesson: {
                title: data.title,
                module: lesson.module,
                steps: [{ type: data.kind === 'tab' ? 'lat' : 'komp', song, text: 'Spela så många gånger du vill!' }],
              },
            }),
          },
            h('span', { class: 'song-icon' }, open ? lesson.icon : icon('lock')),
            h('span', { class: 'song-text' },
              h('strong', {}, data.title),
              h('small', {}, open ? `${data.kind === 'tab' ? 'Melodi' : 'Ackord'} · ${data.by}` : `Kommer i ${lesson.module.title}`)),
            open && icon('play'),
          );
        }),
      ),
    ),
  );
});
