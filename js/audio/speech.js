// Pling läser upp texten på svenska. I första hand spelas färdiga ljudfiler
// (audio/, skapas med tools/generate_audio.py): samma röst på alla enheter, även utan nät.
// Saknas ljudfilen används enhetens egen svenska röst, om den har någon.
import { state } from '../store.js';
import { synth } from './synth.js';

const inBrowser = typeof window !== 'undefined';
const tts = inBrowser ? window.speechSynthesis : null;
let voice = null;
let until = 0;
let current = null;
let source = null;

function pickVoice() {
  if (!tts) return;
  const swedish = tts.getVoices().filter((v) => /^sv/i.test(v.lang));
  voice = swedish.find((v) => v.localService) || swedish[0] || null;
}
if (tts) {
  pickVoice();
  tts.addEventListener?.('voiceschanged', pickVoice);
}

/** Texten så som den läses upp: utan emojier och dubbla mellanslag. Nyckel i audio/index.json. */
export const plain = (text) => text.replace(/[\p{Extended_Pictographic}\u{FE0F}]/gu, '').replace(/\s+/g, ' ').trim();

// audio/index.json: text → ljudfil.
let hasClips = false;
const index = inBrowser
  ? fetch('audio/index.json')
    .then((r) => (r.ok ? r.json() : {}))
    .then((map) => {
      hasClips = Object.keys(map).length > 0;
      return map;
    })
    .catch(() => ({}))
  : Promise.resolve({});

// Hämtade ljudfiler, så att nästa steg i lektionen kan läsas upp utan väntan.
const fetched = new Map();
function fetchClip(file) {
  if (!fetched.has(file)) {
    const bytes = fetch(`audio/${file}`).then((r) => {
      if (!r.ok) throw new Error(`audio/${file}: ${r.status}`);
      return r.arrayBuffer();
    });
    bytes.catch(() => fetched.delete(file)); // försök igen nästa gång
    fetched.set(file, bytes);
  }
  return fetched.get(file);
}

/** Spelar ljudfilen för texten. Löser ut false om den saknas eller inte går att spela. */
async function playClip(words, active, arm, finish) {
  const file = (await index)[words];
  if (!file) return false;
  try {
    // Samma ljudväg som gitarrljuden: den är redan upplåst av barnets tryck.
    const ctx = synth.ctx();
    const [bytes] = await Promise.all([fetchClip(file), synth.resume()]);
    if (ctx.state !== 'running') return false;
    // decodeAudioData tömmer sin indata, så den får en kopia.
    const buffer = await new Promise((ok, fail) => ctx.decodeAudioData(bytes.slice(0), ok, fail)?.catch(fail));
    if (!active()) return true;
    source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.onended = finish;
    source.start();
    arm(buffer.duration * 1000 + 400);
    return true;
  } catch {
    return false;
  }
}

function speakDevice(words, active, arm, finish) {
  if (!tts || !speech.hasDeviceVoice()) return finish();
  const u = new SpeechSynthesisUtterance(words);
  u.lang = 'sv-SE';
  u.voice = voice;
  u.rate = 0.92;
  u.pitch = 1.1;
  u.onend = finish;
  u.onerror = finish;
  arm(words.length * 95 + 1500);
  // En kort paus efter cancel(): annars sväljer vissa webbläsare den nya meningen.
  setTimeout(() => {
    if (active()) tts.speak(u);
  }, 60);
}

export const speech = {
  hasDeviceVoice() {
    if (!voice) pickVoice();
    return !!voice;
  },

  /** Kan Pling läsa högt på den här enheten? */
  available() {
    return hasClips || this.hasDeviceVoice();
  },

  /** Hämtar ljudfilerna för texterna i förväg. */
  preload(texts) {
    if (!state.settings.voice) return;
    index.then((map) => {
      for (const text of texts) {
        const file = map[plain(text)];
        if (file) fetchClip(file).catch(() => {});
      }
    });
  },

  /** Löser ut när uppläsningen är klar (direkt om rösten är avstängd eller saknas). */
  say(text) {
    this.stop();
    const words = plain(text);
    if (!inBrowser || !state.settings.voice || !words) return Promise.resolve();
    return new Promise((resolve) => {
      let done = false;
      let timer = 0;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        if (current === finish) {
          current = null;
          source = null;
          until = 0;
        }
        resolve();
      };
      const active = () => current === finish;
      // Ljud säger inte alltid till när det är klart: ha en reservtid.
      const arm = (ms) => {
        if (!active()) return;
        clearTimeout(timer);
        until = performance.now() + ms;
        timer = setTimeout(finish, ms);
      };
      current = finish;
      arm(words.length * 95 + 1500);
      playClip(words, active, arm, finish).then((played) => {
        if (!played && active()) speakDevice(words, active, arm, finish);
      });
    });
  },

  stop() {
    const pending = current;
    current = null;
    until = 0;
    if (source) {
      source.onended = null;
      try {
        source.stop();
      } catch {
        // redan klar
      }
      source = null;
    }
    tts?.cancel();
    pending?.();
  },

  busy: () => performance.now() < until,
};
