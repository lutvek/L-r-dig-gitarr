// En låt med ackord: lyssna först, spela sen med och sjung. Barnet bedömer själv.
import { h } from '../dom.js';
import { synth } from '../audio/synth.js';
import { CHORDS } from '../content/chords.js';
import { SONGS, kompBars } from '../content/songs.js';
import { faces } from '../ui/art.js';
import { grip } from '../ui/hand.js';
import { icon } from '../ui/icons.js';
import { againButton, playChord, statusLine, tempoPicker } from './common.js';

export function komp(stage, step, ctx) {
  const song = typeof step.song === 'string' ? SONGS[step.song] : step.song;
  const bars = kompBars(song);
  let spb = 60 / song.bpm; // sekunder per slag, ändras med tempoväljaren
  const pattern = (song.pattern || 'D D D D').split(' '); // per slag: D = ner, DU = ner-upp
  const totalBeats = bars.length * 4;
  const chordAt = (beat) => bars[Math.floor(beat / 4)]?.chords[beat % 4];
  const status = statusLine();
  const count = h('div', { class: 'count-in', hidden: true });
  const extra = h('div', { class: 'extra' });
  const now = h('div', { class: 'chord-now' });
  const result = { bonus: false };

  const cells = bars.map((bar) => h('div', { class: 'bar' },
    h('div', { class: 'bar-chords' }, bar.names.map((name) =>
      h('span', { class: 'chip', style: { '--c': CHORDS[name].color } }, CHORDS[name].name))),
    h('div', { class: 'beats' }, pattern.map((p) => h('i', {}, p === 'DU' ? '↓↑' : '↓'))),
    bar.lyric && h('div', { class: 'bar-lyric' }, bar.lyric),
  ));
  const grid = h('div', { class: 'bars' }, cells);

  let mode = null;
  let raf = 0;
  let shownChord = null;
  let litBeat = -1;

  function showChord(key, nextKey) {
    if (key === shownChord) return;
    shownChord = key;
    const chord = CHORDS[key];
    now.style.setProperty('--c', chord.color);
    now.replaceChildren(
      h('div', { class: 'chord-name' }, chord.name),
      grip({ dots: chord.dots, strum: chord.strum }),
      !nextKey ? '' : h('div', { class: 'chord-next' }, 'Sen: ', h('span', { class: 'chip', style: { '--c': CHORDS[nextKey].color } }, CHORDS[nextKey].name)),
    );
  }

  function light(beat) {
    if (beat === litBeat) return;
    litBeat = beat;
    grid.querySelectorAll('.now').forEach((el) => el.classList.remove('now'));
    if (beat < 0 || beat >= totalBeats) return;
    const cell = cells[Math.floor(beat / 4)];
    cell.classList.add('now');
    cell.querySelector('.beats').children[beat % 4].classList.add('now');
    // Rulla bara takterna, så att ackordet och knapparna står still.
    grid.scrollTo({ top: cell.offsetTop - grid.offsetTop, behavior: 'smooth' });
  }

  function stop() {
    mode = null;
    cancelAnimationFrame(raf);
    synth.stopAll();
    count.hidden = true;
    light(-1);
    paint();
  }

  async function run(kind) {
    await synth.resume();
    stop();
    mode = kind;
    extra.replaceChildren();
    paint();
    const t0 = synth.now() + 0.25;
    const start = t0 + 4 * spb;
    for (let b = 0; b < 4; b++) synth.drum('tick', t0 + b * spb);
    for (let b = 0; b < totalBeats; b++) {
      const t = start + b * spb;
      const key = chordAt(b);
      synth.drum(b % 2 === 0 ? 'dunk' : 'tick', t);
      if (b % 4 === 0 || key !== chordAt(b - 1)) synth.pluck(CHORDS[key].bass, t, { gain: 0.5, dur: spb * 1.8 });
      if (kind === 'listen') {
        playChord(key, t, { gain: 0.3, dur: spb });
        if (pattern[b % 4] === 'DU') playChord(key, t + spb / 2, { up: true, gain: 0.2, dur: spb / 2 });
      }
    }
    for (const bar of bars) {
      for (const n of bar.melody) synth.pluck(n.midi, start + n.beat * spb, { gain: 0.7, dur: Math.max(0.4, n.d * spb) });
    }
    status.set(kind === 'listen' ? 'app' : 'you', kind === 'listen' ? 'Lyssna och titta på ackorden.' : 'Spela med och sjung!');

    const loop = () => {
      if (mode !== kind) return;
      const beat = (synth.now() - start) / spb;
      count.hidden = beat >= 0;
      if (beat < 0) count.textContent = Math.min(4, Math.floor(beat) + 5);
      light(Math.floor(beat));
      // Visa nästa ackord en aning i förväg, så att fingrarna hinner dit.
      const ahead = Math.max(0, Math.min(totalBeats - 1, Math.floor(beat + 0.35)));
      let nextKey = null;
      for (let b = ahead + 1; b < totalBeats; b++) {
        if (chordAt(b) !== chordAt(ahead)) {
          nextKey = chordAt(b);
          break;
        }
      }
      showChord(chordAt(ahead), nextKey);
      if (beat > totalBeats + 0.5) {
        stop();
        if (kind === 'listen') status.set('you', 'Nu är det din tur! Tryck på Spela med.');
        else {
          status.set('ok', 'Bra kämpat!');
          extra.replaceChildren(faces((score) => {
            result.bonus = result.bonus || score === 3;
            ctx.done(result);
          }), againButton(() => run('play')));
        }
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  const modes = [
    { id: 'listen', label: 'Lyssna', icon: 'ear' },
    { id: 'play', label: 'Spela med', icon: 'guitar' },
  ];
  const buttons = modes.map((m) => h('button', {
    class: 'btn mode',
    'data-mode': m.id,
    onclick: () => (mode === m.id ? stop() : run(m.id)),
  }));
  const tempo = tempoPicker((speed) => {
    spb = 60 / (song.bpm * speed);
    if (mode) run(mode); // börja om i det nya tempot
  });
  function paint() {
    buttons.forEach((b, i) => {
      const active = mode === modes[i].id;
      b.classList.toggle('active', active);
      b.replaceChildren(icon(active ? 'stop' : modes[i].icon, 22), active ? 'Stopp' : modes[i].label);
    });
  }

  stage.append(
    h('div', { class: 'song-head' }, h('strong', {}, song.title), song.by && h('span', {}, song.by), tempo),
    h('div', { class: 'komp-top' }, now, count),
    grid,
    status.el,
    extra,
    h('div', { class: 'row modes' }, buttons),
  );
  showChord(chordAt(0), bars.flatMap((b) => b.chords).find((c) => c !== chordAt(0)));
  paint();
  status.set('app', 'Börja med att lyssna.');

  return stop;
}
