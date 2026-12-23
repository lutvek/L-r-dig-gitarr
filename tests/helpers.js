// Hjälpfunktioner för testerna: "spela" en följd toner och kör den genom lyssnaren.
import { ksSamples } from '../js/audio/ks.js';
import { analyzeFrame } from '../js/audio/pitch.js';
import { NoteTracker } from '../js/audio/tracker.js';
import { freqOf } from '../js/music.js';

export const SR = 48000;

/** events: [{ midi, at (sekunder), gain? }] → Float32Array. Tonerna klingar över varandra som på en gitarr. */
export function perform(events, { seconds, noise = 0.0015, sampleRate = SR } = {}) {
  const end = seconds ?? Math.max(...events.map((e) => e.at)) + 2;
  const out = new Float32Array(Math.floor(end * sampleRate));
  let k = 0;
  for (const ev of events) {
    const { samples } = ksSamples(freqOf(ev.midi), sampleRate, 2.5, { seed: 7 + k++ });
    const start = Math.floor(ev.at * sampleRate);
    const gain = ev.gain ?? 0.25;
    for (let i = 0; i < samples.length && start + i < out.length; i++) out[start + i] += gain * samples[i];
  }
  let seed = 12345;
  for (let i = 0; i < out.length; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    out[i] += noise * (seed / 2147483648 - 1);
  }
  return out;
}

/** Kör ljudet genom samma kedja som mikrofonen: 4096 sampel var 33:e ms. */
export function listen(audio, { sampleRate = SR, frameMs = 33, opts = {} } = {}) {
  const notes = [];
  const onsets = [];
  const tracker = new NoteTracker({
    ...opts,
    onNote: (n) => notes.push(n),
    onOnset: (o) => onsets.push(o),
  });
  const size = 4096;
  const hop = Math.round((sampleRate * frameMs) / 1000);
  for (let end = size; end <= audio.length; end += hop) {
    const frame = analyzeFrame(audio.subarray(end - size, end), sampleRate);
    tracker.feed({ ...frame, t: (end / sampleRate) * 1000 });
  }
  return { notes, onsets };
}

/**
 * "Vänta-läget": lyssnaren väntar på en ton i taget, precis som i appen.
 * Returnerar tiderna (sekunder) då varje ton i targets godkändes.
 */
export function follow(audio, targets, { sampleRate = SR, frameMs = 33 } = {}) {
  const hits = [];
  let idx = 0;
  const tracker = new NoteTracker({
    onHit: ({ t }) => {
      hits.push(t / 1000);
      idx++;
      tracker.setTarget(idx < targets.length ? targets[idx] : null);
    },
  });
  tracker.setTarget(targets[0]);
  tracker.reset();
  const size = 4096;
  const hop = Math.round((sampleRate * frameMs) / 1000);
  for (let end = size; end <= audio.length; end += hop) {
    const frame = analyzeFrame(audio.subarray(end - size, end), sampleRate);
    tracker.feed({ ...frame, t: (end / sampleRate) * 1000 });
  }
  return hits;
}

export function wav(samples, sampleRate = SR) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + samples.length * 2, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  return buf;
}
