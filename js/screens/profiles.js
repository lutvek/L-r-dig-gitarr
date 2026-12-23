// Startskärmen: vem ska spela?
import { h } from '../dom.js';
import { go, register } from '../nav.js';
import { addProfile, save, state, totalStars } from '../store.js';
import { synth } from '../audio/synth.js';
import { pling } from '../ui/art.js';

const AVATARS = ['🦊', '🐻', '🦉', '🐱', '🐲', '🐝', '🐸', '🦄'];

register('profiles', (root, { create = false } = {}) => {
  const page = h('main', { class: 'page start' });
  root.append(page);

  const hero = h('header', { class: 'hero' },
    pling(),
    h('div', {}, h('h1', {}, 'Lär dig gitarr'), h('p', {}, 'Med Pling, steg för steg')),
  );

  function chooser() {
    page.replaceChildren(hero,
      h('h2', {}, 'Vem ska spela?'),
      h('div', { class: 'profiles' },
        state.profiles.map((p) => h('button', {
          class: 'profile',
          onclick: () => {
            synth.resume();
            state.current = p.id;
            save();
            go('path');
          },
        },
          h('span', { class: 'avatar' }, p.avatar),
          h('strong', {}, p.name),
          h('span', { class: 'profile-stars' }, '★ ', totalStars(p)),
        )),
        h('button', { class: 'profile new', onclick: form }, h('span', { class: 'avatar' }, '+'), h('strong', {}, 'Ny spelare')),
      ),
    );
  }

  function form() {
    let avatar = AVATARS[state.profiles.length % AVATARS.length];
    const name = h('input', { id: 'player-name', type: 'text', maxlength: 14, autocomplete: 'off', placeholder: 'Ditt namn' });
    const picks = AVATARS.map((a) => h('button', {
      type: 'button',
      class: a === avatar ? 'avatar-pick picked' : 'avatar-pick',
      'aria-label': `Figur ${a}`,
      onclick: (event) => {
        avatar = a;
        picks.forEach((b) => b.classList.remove('picked'));
        event.currentTarget.classList.add('picked');
      },
    }, a));
    const start = h('button', { class: 'btn btn-primary', type: 'submit' }, 'Börja spela!');
    page.replaceChildren(hero,
      h('form', {
        class: 'card new-player',
        onsubmit: (event) => {
          event.preventDefault();
          const value = name.value.trim();
          if (!value) {
            name.focus();
            return;
          }
          synth.resume();
          addProfile(value, avatar);
          go('path');
        },
      },
        h('h2', {}, 'Ny spelare'),
        h('label', { for: 'player-name' }, 'Vad heter du?'),
        name,
        h('p', { class: 'label' }, 'Välj en figur'),
        h('div', { class: 'avatar-picks' }, picks),
        h('div', { class: 'row' },
          state.profiles.length > 0 && h('button', { class: 'btn btn-soft', type: 'button', onclick: chooser }, 'Tillbaka'),
          start,
        ),
      ),
    );
  }

  if (create || state.profiles.length === 0) form();
  else chooser();
});
