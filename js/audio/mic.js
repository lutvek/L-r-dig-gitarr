// Mikrofonen: lyssnar på gitarren och skickar vidare anslag och toner.
// Ljudet analyseras i webbläsaren och lämnar aldrig enheten.
import { analyzeFrame } from './pitch.js';
import { NoteTracker } from './tracker.js';
import { synth } from './synth.js';
import { speech } from './speech.js';

const listeners = { note: new Set(), onset: new Set(), hit: new Set(), frame: new Set() };
const emit = (type, payload) => listeners[type].forEach((fn) => fn(payload));

const tracker = new NoteTracker({
  onNote: (n) => emit('note', n),
  onOnset: (o) => emit('onset', o),
  onHit: (hit) => emit('hit', hit),
});

let stream = null;
let source = null;
let analyser = null;
let buf = null;
let raf = 0;
let lastTick = 0;
let wasMuted = true;

function tick(now) {
  raf = requestAnimationFrame(tick);
  if (now - lastTick < 30) return;
  lastTick = now;
  // Lyssna inte medan appen själv spelar eller pratar.
  if (performance.now() < synth.busyUntil || speech.busy()) {
    wasMuted = true;
    emit('frame', { muted: true });
    return;
  }
  if (wasMuted) {
    tracker.reset();
    wasMuted = false;
  }
  analyser.getFloatTimeDomainData(buf);
  const frame = analyzeFrame(buf, analyser.context.sampleRate);
  frame.t = now;
  tracker.feed(frame);
  emit('frame', frame);
}

export const mic = {
  supported: typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia,
  active: false,

  async start() {
    if (this.active) return true;
    if (!this.supported) return false;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      const ctx = synth.ctx();
      await synth.resume();
      source = ctx.createMediaStreamSource(stream);
      analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;
      analyser.smoothingTimeConstant = 0;
      source.connect(analyser);
      buf = new Float32Array(analyser.fftSize);
      this.active = true;
      wasMuted = true;
      raf = requestAnimationFrame(tick);
      return true;
    } catch {
      this.stop();
      return false;
    }
  },

  stop() {
    cancelAnimationFrame(raf);
    stream?.getTracks().forEach((t) => t.stop());
    source?.disconnect();
    stream = source = analyser = null;
    this.active = false;
    tracker.setTarget(null);
  },

  /** Vilken ton (midi) väntar appen på just nu? null = ingen. */
  expect(midi) {
    tracker.setTarget(midi);
  },

  /** type: 'hit' | 'note' | 'onset' | 'frame'. Returnerar en funktion som slutar lyssna. */
  on(type, fn) {
    listeners[type].add(fn);
    return () => listeners[type].delete(fn);
  },
};
