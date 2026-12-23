// Pling berättar och visar en bild.
import { h } from '../dom.js';
import { midiOf, parseNotes } from '../music.js';
import { synth } from '../audio/synth.js';
import { guitar, pling, strings } from '../ui/art.js';
import { fretboard } from '../ui/fretboard.js';
import { createTabStrip } from '../ui/tabstrip.js';
import { mountTuner } from '../ui/tuner.js';
import { chordCard, hearButton, playChord } from './common.js';

export function visa(stage, step, ctx) {
  const art = step.art || { type: 'pling' };
  let cleanup = null;
  const box = h('div', { class: `art art-${art.type}` });
  stage.append(box);

  if (art.type === 'pling') box.append(pling('wow'));
  else if (art.type === 'emoji') box.append(h('div', { class: 'big-emoji' }, art.v));
  else if (art.type === 'guitar') box.append(guitar({ part: art.part }));
  else if (art.type === 'strings') box.append(strings(art));
  else if (art.type === 'fret') {
    box.append(
      fretboard({ dots: art.dots }),
      hearButton('Hör tonen', () => art.dots.forEach((d, i) => synth.pluck(midiOf(d.s, d.f), synth.now() + i * 0.6, { dur: 1 }))),
    );
  } else if (art.type === 'chord') {
    box.append(chordCard(art.chord), hearButton('Hör ackordet', () => playChord(art.chord)));
  } else if (art.type === 'tab') {
    const { notes, total } = parseNotes(art.notes);
    box.append(
      createTabStrip(notes, { total }).el,
      hearButton('Hör hur det låter', () => notes.forEach((n) => synth.pluck(n.midi, synth.now() + n.beat * 0.6, { dur: 0.9 }))),
    );
  } else if (art.type === 'tuner') {
    cleanup = mountTuner(box);
  }

  ctx.done({ quiet: true });
  return () => {
    synth.stopAll();
    cleanup?.();
  };
}
