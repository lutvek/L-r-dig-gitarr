// En melodi i tabulatur. Tre sätt att öva, i Suzuki-ordning:
//   Lyssna       appen spelar, barnet följer med i tabulaturen
//   Spela själv  appen väntar på varje ton (kräver mikrofon)
//   Med takten   trumman håller tempot och appen räknar träffar
import { h } from '../dom.js';
import { mic } from '../audio/mic.js';
import { synth } from '../audio/synth.js';
import { SONGS, tabNotes } from '../content/songs.js';
import { faces } from '../ui/art.js';
import { dotFor } from '../ui/fretboard.js';
import { grip } from '../ui/hand.js';
import { icon } from '../ui/icons.js';
import { createTabStrip } from '../ui/tabstrip.js';
import { againButton, statusLine, tempoPicker, waitFor } from './common.js';

const EARLY = 0.2; // sekunder före slaget som en ton godkänns
const LATE = 0.5; // ... och efter (lyssnaren och trådlösa högtalare behöver en stund på sig)

export function lat(stage, step, ctx) {
  const song = SONGS[step.song];
  const { notes, total } = tabNotes(song, step.lines);
  let spb = 60 / song.bpm; // sekunder per slag, ändras med tempoväljaren
  const strip = createTabStrip(notes, { total });
  const board = h('div', { class: 'board' });
  const status = statusLine();
  const count = h('div', { class: 'count-in', hidden: true });
  const extra = h('div', { class: 'extra' });
  const result = { bonus: false };

  let mode = null; // 'listen' | 'wait' | 'tempo'
  let raf = 0;
  let stopWait = null;
  let offHit = null;
  let shown = -1;

  function show(i) {
    if (i === shown || !notes[i]) return;
    shown = i;
    board.replaceChildren(grip({ dots: [dotFor(notes[i])] }));
  }

  function stop() {
    mode = null;
    cancelAnimationFrame(raf);
    stopWait?.();
    stopWait = null;
    offHit?.();
    offHit = null;
    mic.expect(null);
    synth.stopAll();
    count.hidden = true;
    paint();
  }

  function begin(kind) {
    stop();
    mode = kind;
    extra.replaceChildren();
    strip.reset();
    shown = -1;
    show(0);
    paint();
  }

  async function timeline(kind) {
    await synth.resume();
    begin(kind);
    const t0 = synth.now() + 0.25;
    const start = t0 + 4 * spb;
    const timeOf = (i) => start + notes[i].beat * spb;
    for (let b = 0; b < 4; b++) synth.drum('tick', t0 + b * spb);
    if (kind === 'listen') {
      notes.forEach((n, i) => synth.pluck(n.midi, timeOf(i), { dur: Math.max(0.5, n.d * spb * 1.05) }));
      status.set('app', 'Lyssna och följ med i tabulaturen.');
    } else {
      for (let b = 0; b < total; b++) synth.drum(b % 4 === 0 ? 'dunk' : 'tick', start + b * spb);
      status.set('you', mic.active ? 'Spela med trumman! Jag lyssnar.' : 'Spela med trumman!');
    }

    let next = 0; // första tonen som ännu inte är bedömd
    let hits = 0;
    let target = null;
    if (kind === 'tempo' && mic.active) {
      offHit = mic.on('hit', () => {
        if (mode !== 'tempo' || target === null) return;
        strip.mark(target, 'hit');
        hits++;
        next = target + 1;
        target = null;
        mic.expect(null);
      });
    }

    const loop = () => {
      if (mode !== kind) return;
      const now = synth.now();
      const beat = (now - start) / spb;
      count.hidden = beat >= 0;
      if (beat < 0) count.textContent = Math.min(4, Math.floor(beat) + 5);
      strip.setBeat(beat);

      if (kind === 'listen') {
        let cur = -1;
        while (cur + 1 < notes.length && timeOf(cur + 1) <= now + 0.05) cur++;
        strip.setCurrent(cur);
        show(Math.max(cur, 0));
      } else {
        while (next < notes.length && now > timeOf(next) + LATE) {
          if (mic.active) strip.mark(next, 'miss');
          next++;
          target = null;
        }
        strip.setCurrent(next);
        show(next);
        if (mic.active && next < notes.length && target !== next && now >= timeOf(next) - EARLY) {
          target = next;
          mic.expect(notes[next].midi);
        }
      }

      if (beat > total + 0.6) {
        stop();
        if (kind === 'listen') afterListen();
        else afterTempo(hits);
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  function afterListen() {
    status.set('you', mic.active ? 'Nu är det din tur! Tryck på Spela själv.' : 'Nu är det din tur! Tryck på Med takten.');
  }

  function afterTempo(hits) {
    if (mic.active) {
      const share = hits / notes.length;
      result.bonus = result.bonus || share >= 0.6;
      status.set('ok', share >= 0.8
        ? `Wow! Du träffade ${hits} av ${notes.length} toner.`
        : share >= 0.4
          ? `Bra! Du träffade ${hits} av ${notes.length} toner. Prova igen så går det ännu bättre.`
          : `Du träffade ${hits} av ${notes.length} toner. Öva med Spela själv och prova sen igen.`);
      extra.replaceChildren(againButton(() => timeline('tempo')));
      if (share >= 0.4) ctx.done(result);
    } else {
      status.set('ok', 'Bra kämpat!');
      extra.replaceChildren(faces((score) => {
        result.bonus = result.bonus || score === 3;
        ctx.done(result);
      }), againButton(() => timeline('tempo')));
    }
  }

  function wait() {
    begin('wait');
    status.set('you', 'Spela i din egen takt. Jag väntar på dig.');
    strip.setIndex(0);
    stopWait = waitFor(notes, {
      onHit(i) {
        strip.mark(i, 'hit');
        if (i + 1 < notes.length) {
          strip.setIndex(i + 1);
          show(i + 1);
          status.set('you', 'Spela i din egen takt. Jag väntar på dig.');
        }
      },
      onDone() {
        stopWait = null;
        mode = null;
        strip.setCurrent(-1);
        paint();
        status.set('ok', 'Du klarade hela! Prova med takten också.');
        extra.replaceChildren(againButton(wait));
        ctx.done(result);
      },
      onHeard: (text) => status.set('hint', text),
    });
  }

  const modes = [
    { id: 'listen', label: 'Lyssna', icon: 'ear', run: () => timeline('listen') },
    mic.active && { id: 'wait', label: 'Spela själv', icon: 'guitar', run: wait },
    { id: 'tempo', label: 'Med takten', icon: 'drum', run: () => timeline('tempo') },
  ].filter(Boolean);
  const buttons = modes.map((m) => h('button', {
    class: 'btn mode',
    'data-mode': m.id,
    onclick: () => (mode === m.id ? stop() : m.run()),
  }));

  const tempo = tempoPicker((speed) => {
    spb = 60 / (song.bpm * speed);
    if (mode === 'listen' || mode === 'tempo') timeline(mode); // börja om i det nya tempot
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
    h('div', { class: 'strip-wrap' }, strip.el, count),
    board,
    status.el,
    extra,
    h('div', { class: 'row modes' }, buttons),
  );
  show(0);
  paint();
  status.set('app', 'Börja med att lyssna.');

  return stop;
}
