// En enkel ruta med en fråga och några knappar. Löser ut med den valda knappens value.
import { h } from '../dom.js';

export function dialog({ title, body, art = null, actions }) {
  return new Promise((resolve) => {
    const close = (value) => {
      overlay.remove();
      resolve(value);
    };
    const overlay = h('div', { class: 'overlay' },
      h('div', { class: 'dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
        art,
        h('h2', {}, title),
        typeof body === 'string' ? h('p', {}, body) : body,
        h('div', { class: 'dialog-actions' },
          actions.map((a) => h('button', { class: `btn ${a.primary ? 'btn-primary' : 'btn-soft'}`, onclick: () => close(a.value) }, a.label))),
      ),
    );
    document.body.append(overlay);
    overlay.querySelector('button')?.focus();
  });
}
