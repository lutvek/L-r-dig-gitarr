// Stämapparaten: välj en sträng, spela den och skruva tills visaren står i mitten.
import { h } from '../dom.js';
import { midiFromFreq, noteName, OPEN, STRING_COLOR, STRING_NAME } from '../music.js';
import { mic } from '../audio/mic.js';
import { synth } from '../audio/synth.js';
import { icon } from './icons.js';

const IN_TUNE = 8; // cent

export function mountTuner(root) {
  let string = 6;
  let smooth = null;
  let quiet = 0;
  const tuned = new Set();

  const needle = h('div', { class: 'tuner-needle' });
  const meter = h('div', { class: 'tuner-meter' },
    h('span', { class: 'tuner-zone' }),
    needle,
    h('span', { class: 'tuner-low' }, 'för låg'),
    h('span', { class: 'tuner-high' }, 'för hög'),
  );
  const big = h('div', { class: 'tuner-note' });
  const msg = h('p', { class: 'tuner-msg', 'aria-live': 'polite' });
  const buttons = [6, 5, 4, 3, 2, 1].map((n) => h('button', {
    class: 'tuner-string',
    style: { '--c': STRING_COLOR[n] },
    'aria-label': `Sträng ${n}, ${STRING_NAME[n]}`,
    onclick: () => pick(n),
  }, h('b', {}, STRING_NAME[n]), h('small', {}, n)));

  function pick(n) {
    string = n;
    smooth = null;
    buttons.forEach((b, i) => b.classList.toggle('picked', 6 - i === n));
    big.textContent = STRING_NAME[n];
    big.style.color = STRING_COLOR[n];
    idle();
  }

  function idle() {
    meter.dataset.state = 'idle';
    needle.style.left = '50%';
    msg.textContent = mic.active
      ? `Spela sträng ${string}. Låt den klinga.`
      : 'Mikrofonen är avstängd. Lyssna på tonen och jämför med din sträng.';
  }

  const off = mic.on('frame', (frame) => {
    if (frame.muted) return;
    if (!(frame.clarity > 0.9 && frame.rms > 0.004)) {
      if (++quiet > 20) idle();
      return;
    }
    quiet = 0;
    // Jämför med närmaste oktav av strängens ton, ifall lyssnaren hör en överton.
    let diff = (midiFromFreq(frame.freq) - OPEN[string]) * 100;
    while (diff > 600) diff -= 1200;
    while (diff < -600) diff += 1200;
    smooth = smooth === null || Math.abs(diff - smooth) > 80 ? diff : smooth * 0.7 + diff * 0.3;
    const cents = Math.round(smooth);
    needle.style.left = `${50 + Math.max(-50, Math.min(50, cents))}%`;
    if (Math.abs(cents) > 250) {
      meter.dataset.state = 'far';
      msg.textContent = `Det låter som ${noteName(midiFromFreq(frame.freq))}. Spelar du rätt sträng?`;
    } else if (Math.abs(cents) <= IN_TUNE) {
      meter.dataset.state = 'ok';
      msg.textContent = 'Perfekt! Strängen är stämd.';
      if (!tuned.has(string)) {
        tuned.add(string);
        buttons[6 - string].classList.add('tuned');
      }
    } else {
      meter.dataset.state = cents < 0 ? 'low' : 'high';
      msg.textContent = cents < 0 ? 'För låg. Skruva så att strängen spänns.' : 'För hög. Skruva så att strängen blir lösare.';
    }
  });

  root.append(h('div', { class: 'tuner' },
    h('div', { class: 'tuner-strings' }, buttons),
    big,
    meter,
    msg,
    h('button', {
      class: 'btn btn-soft',
      onclick: async () => {
        await synth.resume();
        synth.pluck(OPEN[string], 0, { dur: 2.2 });
      },
    }, icon('sound', 22), 'Hör hur strängen ska låta'),
  ));
  pick(6);

  return () => {
    off();
    synth.stopAll();
  };
}
