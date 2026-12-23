// Spela några toner. Med demo: appen spelar först och barnet härmar.
import { h, sleep } from '../dom.js';
import { parseNotes } from '../music.js';
import { mic } from '../audio/mic.js';
import { synth } from '../audio/synth.js';
import { dotFor } from '../ui/fretboard.js';
import { grip } from '../ui/hand.js';
import { icon } from '../ui/icons.js';
import { createTabStrip } from '../ui/tabstrip.js';
import { hearButton, statusLine, waitFor } from './common.js';

const GAP = 0.7; // sekunder mellan tonerna när appen visar

export function toner(stage, step, ctx) {
  const { notes, total } = parseNotes(step.notes);
  const strip = createTabStrip(notes, { total });
  const board = h('div', { class: 'board' });
  const status = statusLine();
  let alive = true;
  let stopWait = null;
  let playing = false;

  const show = (i) => {
    strip.setIndex(i);
    if (notes[i]) board.replaceChildren(grip({ dots: [dotFor(notes[i])] }));
  };

  async function demo() {
    if (playing) return;
    playing = true;
    stopWait?.();
    status.set('app', 'Lyssna på mig …');
    strip.reset();
    await synth.resume();
    const t0 = synth.now() + 0.15;
    notes.forEach((n, i) => synth.pluck(n.midi, t0 + i * GAP, { dur: 0.9 }));
    for (let i = 0; i < notes.length && alive; i++) {
      show(i);
      await sleep(GAP * 1000);
    }
    playing = false;
    if (alive) turn();
  }

  function turn() {
    strip.reset();
    show(0);
    if (!mic.active) {
      status.set('you', 'Din tur! Tryck på knappen när du har spelat.');
      return;
    }
    status.set('you', 'Din tur! Jag lyssnar.');
    stopWait = waitFor(notes, {
      onHit(i) {
        strip.mark(i, 'hit');
        if (i + 1 < notes.length) {
          show(i + 1);
          status.set('you', 'Bra! Nästa ton.');
        }
      },
      onDone() {
        strip.setCurrent(-1);
        status.set('ok', 'Snyggt spelat!');
        ctx.done();
      },
      onHeard: (text) => status.set('hint', text),
    });
  }

  const buttons = h('div', { class: 'row' }, hearButton(step.demo ? 'Hör igen' : 'Hör hur det låter', demo));
  if (!mic.active) {
    buttons.append(h('button', {
      class: 'btn btn-go',
      onclick: () => {
        notes.forEach((_, i) => strip.mark(i, 'hit'));
        status.set('ok', 'Snyggt spelat!');
        ctx.done();
      },
    }, icon('check', 22), 'Jag har spelat!'));
  }
  stage.append(strip.el, board, status.el, buttons);
  show(0);

  (async () => {
    await ctx.said;
    if (!alive) return;
    if (step.demo) await demo();
    else turn();
  })();

  return () => {
    alive = false;
    stopWait?.();
    synth.stopAll();
  };
}
