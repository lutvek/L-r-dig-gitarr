// Appens egna ljud: knäppta strängar, ackord och en enkel trumma.
import { ksSamples } from './ks.js';
import { freqOf } from '../music.js';

let ctx = null;
let master = null;
let noise = null;
const cache = new Map();
const live = new Set();

function track(src) {
  live.add(src);
  src.onended = () => live.delete(src);
}

export const synth = {
  // Mikrofonen struntar i det den hör fram till den här tidpunkten (performance.now()),
  // så att appen inte lyssnar på sig själv.
  busyUntil: 0,

  ctx() {
    if (!ctx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      ctx = new Ctor({ latencyHint: 'interactive' });
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
    }
    return ctx;
  },

  async resume() {
    const c = this.ctx();
    if (c.state !== 'running') {
      try {
        await c.resume();
      } catch {
        // Webbläsaren kräver ett tryck först; nästa tryck försöker igen.
      }
    }
  },

  now() {
    return this.ctx().currentTime;
  },

  /** Knäpp en ton. when = ctx-tid (0 = nu), dur = sekunder innan den dämpas. */
  pluck(midi, when = 0, { gain = 0.8, dur = 1.6 } = {}) {
    const c = this.ctx();
    const t = Math.max(when, c.currentTime);
    const freq = freqOf(midi);
    let entry = cache.get(midi);
    if (!entry) {
      const { samples, actualFreq } = ksSamples(freq, c.sampleRate, 2.5, { seed: midi });
      const buffer = c.createBuffer(1, samples.length, c.sampleRate);
      buffer.getChannelData(0).set(samples);
      entry = { buffer, actualFreq };
      cache.set(midi, entry);
    }
    const src = c.createBufferSource();
    src.buffer = entry.buffer;
    src.playbackRate.value = freq / entry.actualFreq;
    const g = c.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.setTargetAtTime(0, t + dur, 0.07);
    src.connect(g).connect(master);
    src.start(t);
    src.stop(t + dur + 0.5);
    track(src);
    const endsAt = performance.now() + (t - c.currentTime + dur) * 1000 + 250;
    this.busyUntil = Math.max(this.busyUntil, endsAt);
  },

  /** Slå an ett ackord. midis från tjockaste till tunnaste strängen. */
  strum(midis, when = 0, { up = false, gain = 0.45, dur = 1.4 } = {}) {
    const order = up ? [...midis].reverse() : midis;
    const t = Math.max(when, this.now());
    order.forEach((m, i) => this.pluck(m, t + i * 0.022, { gain, dur }));
  },

  /** kind: 'dunk' (tungt slag), 'tick' (lätt slag). Bara brus, så tonlyssningen störs inte. */
  drum(kind, when = 0) {
    const c = this.ctx();
    if (!noise) {
      noise = c.createBuffer(1, c.sampleRate * 0.3, c.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const t = Math.max(when, c.currentTime);
    const src = c.createBufferSource();
    src.buffer = noise;
    const filter = c.createBiquadFilter();
    const g = c.createGain();
    const heavy = kind === 'dunk';
    filter.type = heavy ? 'lowpass' : 'bandpass';
    filter.frequency.value = heavy ? 220 : 3200;
    filter.Q.value = heavy ? 0.7 : 1.2;
    const len = heavy ? 0.12 : 0.045;
    g.gain.setValueAtTime(heavy ? 0.9 : 0.25, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    src.connect(filter).connect(g).connect(master);
    src.start(t);
    src.stop(t + len + 0.02);
    track(src);
  },

  stopAll() {
    for (const src of live) {
      try {
        src.stop();
      } catch {
        // redan stoppad
      }
    }
    live.clear();
    this.busyUntil = performance.now() + 250;
  },
};
