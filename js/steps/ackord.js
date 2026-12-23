// Ta ett grepp och slå an några gånger. Appen räknar anslagen om den får lyssna,
// men barnet avgör själv om det lät bra.
import { h } from '../dom.js';
import { mic } from '../audio/mic.js';
import { synth } from '../audio/synth.js';
import { icon } from '../ui/icons.js';
import { chordCard, hearButton, playChord, statusLine } from './common.js';

export function ackord(stage, step, ctx) {
  const count = step.count || 4;
  const status = statusLine();
  const pips = h('div', { class: 'pips' }, Array.from({ length: count }, () => h('i', {})));
  let strums = 0;
  let finished = false;

  function finish() {
    if (finished) return;
    finished = true;
    [...pips.children].forEach((p) => p.classList.add('on'));
    status.set('ok', 'Vad fint det lät!');
    ctx.done();
  }

  const off = mic.on('onset', () => {
    if (finished || !mic.active) return;
    strums++;
    pips.children[strums - 1]?.classList.add('on');
    if (strums >= count) finish();
  });

  status.set('you', mic.active ? `Slå an ${count} gånger. Jag räknar!` : `Slå an ${count} gånger.`);
  stage.append(
    chordCard(step.chord),
    pips,
    status.el,
    h('div', { class: 'row' },
      hearButton('Hör ackordet', () => playChord(step.chord)),
      h('button', { class: 'btn btn-go', onclick: finish }, icon('check', 22), 'Jag klarade det!'),
    ),
  );

  return () => {
    off();
    synth.stopAll();
  };
}
