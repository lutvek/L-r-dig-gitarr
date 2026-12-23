// "Var är halsen?" – tryck på rätt del av gitarren.
import { h } from '../dom.js';
import { guitar } from '../ui/art.js';
import { statusLine } from './common.js';

const THE = { kropp: 'kroppen', ljudhal: 'ljudhålet', hals: 'halsen', huvud: 'huvudet' };

export function peka(stage, step, ctx) {
  const status = statusLine();
  let solved = false;
  const svg = guitar({
    onPick(part, g) {
      if (solved) return;
      if (part === step.target) {
        solved = true;
        g.classList.add('lit');
        status.set('ok', `Rätt! Där är ${THE[part]}.`);
        ctx.done();
      } else {
        g.classList.remove('wrong');
        void g.getBoundingClientRect();
        g.classList.add('wrong');
        status.set('hint', `Det där är ${THE[part]}. Prova igen!`);
      }
    },
  });
  status.set('you', 'Tryck på bilden.');
  stage.append(h('div', { class: 'art art-guitar' }, svg), status.el);
}
