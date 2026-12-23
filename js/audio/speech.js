// Pling läser upp texten på svenska, om enheten har en svensk röst.
import { state } from '../store.js';

const tts = typeof window !== 'undefined' ? window.speechSynthesis : null;
let voice = null;
let until = 0;
let current = null;

function pickVoice() {
  if (!tts) return;
  const swedish = tts.getVoices().filter((v) => /^sv/i.test(v.lang));
  voice = swedish.find((v) => v.localService) || swedish[0] || null;
}
if (tts) {
  pickVoice();
  tts.addEventListener?.('voiceschanged', pickVoice);
}

const plain = (text) => text.replace(/[\p{Extended_Pictographic}\u{FE0F}]/gu, '').replace(/\s+/g, ' ').trim();

export const speech = {
  hasSwedish() {
    if (!voice) pickVoice();
    return !!voice;
  },

  /** Löser ut när uppläsningen är klar (direkt om rösten är avstängd eller saknas). */
  say(text) {
    this.stop();
    if (!tts || !state.settings.voice || !this.hasSwedish()) return Promise.resolve();
    const words = plain(text);
    if (!words) return Promise.resolve();
    return new Promise((resolve) => {
      const u = new SpeechSynthesisUtterance(words);
      u.lang = 'sv-SE';
      u.voice = voice;
      u.rate = 0.92;
      u.pitch = 1.1;
      // Vissa webbläsare glömmer att säga till när de är klara: ha en reservtid.
      const budget = words.length * 95 + 1500;
      until = performance.now() + budget;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        if (current === finish) {
          current = null;
          until = 0;
        }
        resolve();
      };
      const timer = setTimeout(finish, budget);
      current = finish;
      u.onend = finish;
      u.onerror = finish;
      // En kort paus efter cancel(): annars sväljer vissa webbläsare den nya meningen.
      setTimeout(() => {
        if (current === finish) tts.speak(u);
      }, 60);
    });
  },

  stop() {
    if (!tts) return;
    const pending = current;
    current = null;
    until = 0;
    tts.cancel();
    pending?.();
  },

  busy: () => performance.now() < until,
};
