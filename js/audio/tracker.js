// Gör en ström av mikrofonrutor till händelser. Ren logik utan webbläsar-API:er.
//
//   onOnset  – ett anslag (styrkan hoppar upp). Används för att räkna ackordslag.
//   onHit    – tonen vi väntar på (setTarget) spelades. Används i övningar och låtar.
//   onNote   – "jag hörde ett A". Bara till ledtrådar; kan höra fel när flera
//              strängar klingar samtidigt, så den avgör aldrig rätt eller fel.

import { freqOf, midiFromFreq } from '../music.js';

const QUIET = 0.004; // under detta räknas det som tyst
const ONSET_MIN = 0.008; // ett anslag måste vara minst så starkt
const ONSET_RATIO = 1.6; // ... och så mycket starkare än nyss
const ONSET_GAP = 140; // ms mellan två anslag
const ARMED_FOR = 600; // ms som ett anslag "gäller" för en ton
const PRESENT = 0.55; // så tydligt måste den väntade tonen finnas i ljudet
const ABSENT = 0.4; // under detta finns den inte

export class NoteTracker {
  constructor({ clarity = 0.85, need = 2, onNote = () => {}, onOnset = () => {}, onHit = () => {} } = {}) {
    this.minClarity = clarity;
    this.need = need;
    this.onNote = onNote;
    this.onOnset = onOnset;
    this.onHit = onHit;
    this.target = null;
    this.reset();
  }

  /** Efter tystnad eller när appen själv har låtit: börja om, första tonen räknas alltid. */
  reset() {
    this.hist = [];
    this.cand = null;
    this.count = 0;
    this.last = null;
    this.armedUntil = Infinity;
    this.lastOnset = -Infinity;
    this.tCount = 0;
    this.tArmed = true;
    this.tOnsetUntil = -Infinity;
  }

  /** Vilken ton väntar vi på? null = ingen. */
  setTarget(midi) {
    this.target = midi;
    this.tCount = 0;
    this.tArmed = false; // kräver att tonen först saknas, eller ett nytt anslag
  }

  /** @param {{freq:number, clarity:number, rms:number, t:number, strengthAt?:(f:number)=>number}} frame */
  feed({ freq, clarity, rms, t, strengthAt }) {
    this.#onset(rms, t);
    if (this.target !== null && strengthAt) this.#target(rms, t, strengthAt);
    this.#heard(freq, clarity, rms, t);
  }

  #onset(rms, t) {
    if (t - this.lastOnset < ONSET_GAP) {
      this.hist = [rms]; // följ med upp medan anslaget växer
      return;
    }
    let recentMin = Infinity;
    for (const v of this.hist) if (v < recentMin) recentMin = v;
    if (this.hist.length && rms > ONSET_MIN && rms > recentMin * ONSET_RATIO) {
      this.lastOnset = t;
      this.armedUntil = t + ARMED_FOR;
      this.tOnsetUntil = t + ARMED_FOR;
      this.hist = [rms];
      this.onOnset({ t, rms });
    } else {
      this.hist.push(rms);
      if (this.hist.length > 6) this.hist.shift();
    }
  }

  #target(rms, t, strengthAt) {
    const strength = rms > QUIET ? strengthAt(freqOf(this.target)) : 0;
    if (strength < ABSENT) {
      this.tArmed = true;
      this.tCount = 0;
      return;
    }
    if (strength < PRESENT) return;
    this.tCount++;
    // Samma ton en gång till kräver ett nytt anslag; en ny ton räcker det att den dyker upp.
    if (this.tCount >= this.need && (this.tArmed || t <= this.tOnsetUntil)) {
      this.tArmed = false;
      this.tOnsetUntil = -Infinity;
      this.tCount = 0;
      this.onHit({ midi: this.target, t });
    }
  }

  #heard(freq, clarity, rms, t) {
    const voiced = clarity >= this.minClarity && rms > QUIET && freq > 60 && freq < 1300;
    if (!voiced) {
      this.cand = null;
      this.count = 0;
      return;
    }
    const exact = midiFromFreq(freq);
    const midi = Math.round(exact);
    if (midi === this.cand) this.count++;
    else {
      this.cand = midi;
      this.count = 1;
    }
    if (this.count < this.need) return;
    const armed = t <= this.armedUntil;
    const sameClass = this.last !== null && (midi - this.last) % 12 === 0;
    if (armed || !sameClass) {
      this.last = midi;
      this.armedUntil = -Infinity;
      this.onNote({ midi, cents: Math.round((exact - midi) * 100), t });
    }
  }
}
