// Delat mellan stegen: statusraden, ackordkortet och "vänta på rätt ton".
import { h } from '../dom.js';
import { noteName, sameNote } from '../music.js';
import { mic } from '../audio/mic.js';
import { synth } from '../audio/synth.js';
import { CHORDS, chordMidis } from '../content/chords.js';
import { fretboard } from '../ui/fretboard.js';
import { icon } from '../ui/icons.js';

export function statusLine() {
  const el = h('p', { class: 'status', 'aria-live': 'polite' });
  return {
    el,
    /** kind: 'app' (appen spelar), 'you' (din tur), 'ok', 'hint' */
    set(kind, text) {
      el.dataset.kind = kind;
      el.replaceChildren(kind === 'you' && mic.active ? icon('ear', 22) : '', text);
    },
  };
}

export function hearButton(label, play) {
  return h('button', {
    class: 'btn btn-soft',
    onclick: async () => {
      await synth.resume();
      play();
    },
  }, icon('sound', 22), label);
}

const TEMPOS = [60, 80, 100]; // procent av låtens tempo

/** Väljare för tempot. onPick får farten som andel, till exempel 0.8. */
export function tempoPicker(onPick) {
  const buttons = TEMPOS.map((percent) => h('button', {
    'aria-pressed': String(percent === 100),
    onclick: (event) => {
      if (event.currentTarget.getAttribute('aria-pressed') === 'true') return;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === event.currentTarget)));
      onPick(percent / 100);
    },
  }, `${percent}%`));
  return h('div', { class: 'tempo', role: 'group', 'aria-label': 'Tempo' }, buttons);
}

/** Visas när en låt är slut: samma låt en gång till, på samma sätt. */
export function againButton(play) {
  const button = h('button', { class: 'btn btn-go again', onclick: play }, icon('replay', 22), 'Spela igen');
  // På små skärmar hamnar knappen annars nedanför kanten.
  requestAnimationFrame(() => button.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  return button;
}

export function playChord(key, when = 0, opts) {
  synth.strum(chordMidis(CHORDS[key]), when, opts);
}

const STRUM_TEXT = {
  3: 'Slå an de tre tunnaste strängarna',
  4: 'Slå an fyra strängar, från D-strängen',
  5: 'Slå an fem strängar, från A-strängen',
  6: 'Slå an alla sex strängarna',
};

export function chordCard(key) {
  const chord = CHORDS[key];
  return h('div', { class: 'chord-card', style: { '--c': chord.color } },
    h('div', { class: 'chord-name' }, chord.name),
    fretboard({ dots: chord.dots, strum: chord.strum }),
    h('p', { class: 'chord-how' }, STRUM_TEXT[chord.strum.length]),
  );
}

/**
 * Vänta-läget: lyssna efter tonerna i tur och ordning, hur lång tid det än tar.
 * Returnerar en funktion som avbryter.
 */
export function waitFor(notes, { onHit, onDone, onHeard }) {
  let idx = 0;
  let active = true;
  let lastHit = 0;
  let nearMisses = 0;
  mic.expect(notes[0].midi);

  const offHit = mic.on('hit', () => {
    if (!active) return;
    lastHit = performance.now();
    onHit(idx);
    idx++;
    if (idx >= notes.length) {
      stop();
      onDone();
    } else {
      mic.expect(notes[idx].midi);
    }
  });

  // Ledtråd när barnet spelar något annat än det som står.
  const offNote = mic.on('note', ({ midi }) => {
    if (!active || !onHeard || midi < 38 || midi > 80) return;
    if (performance.now() - lastHit < 600) return; // tonen vi nyss godkände klingar kvar
    const wanted = notes[idx].midi;
    if (sameNote(midi, wanted) || (idx > 0 && sameNote(midi, notes[idx - 1].midi))) return;
    if (Math.abs(midi - wanted) === 1) nearMisses++;
    onHeard(nearMisses >= 3
      ? 'Det låter nästan rätt. Behöver gitarren stämmas?'
      : `Jag hörde ${noteName(midi)}. Titta på bilden och prova igen!`);
  });

  function stop() {
    active = false;
    offHit();
    offNote();
    mic.expect(null);
  }
  return stop;
}
