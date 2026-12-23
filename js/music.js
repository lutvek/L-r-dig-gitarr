// Toner, strängar och tabulatur-tolkning. Inga beroenden – används även i testerna.

// Sträng 1 är den tunnaste (ljusa E), sträng 6 den tjockaste (mörka E).
export const OPEN = { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 };
export const STRING_NAME = { 1: 'E', 2: 'B', 3: 'G', 4: 'D', 5: 'A', 6: 'E' };
export const STRING_COLOR = {
  1: '#e5484d', // röd
  2: '#f08a24', // orange
  3: '#d9a400', // gul
  4: '#2e9e6b', // grön
  5: '#2f80ed', // blå
  6: '#8250df', // lila
};

// Tonen under C heter B här (inte H), så att strängen och tonen heter samma sak.
const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export const midiOf = (string, fret) => OPEN[string] + fret;
export const noteName = (midi) => NAMES[((Math.round(midi) % 12) + 12) % 12];
export const freqOf = (midi) => 440 * 2 ** ((midi - 69) / 12);
export const midiFromFreq = (freq) => 69 + 12 * Math.log2(freq / 440);

// Samma ton, även om mikrofonen råkar höra den en oktav fel.
export function sameNote(heard, wanted) {
  const diff = Math.abs(heard - wanted);
  return diff % 12 === 0 && diff <= 12;
}

/**
 * Tolkar en rad toner.
 *   "3.0"      sträng 3, band 0, ett slag
 *   "2.3:2"    sträng 2, band 3, två slag
 *   "F#4:.5"   tonnamn (bara för komp-melodier), ett halvt slag
 *   "r:2"      paus i två slag
 * Returnerar { notes: [{ s, f, midi, d, beat }], total } där beat är starten i slag.
 */
export function parseNotes(text, startBeat = 0) {
  const notes = [];
  let beat = startBeat;
  for (const token of String(text).trim().split(/\s+/)) {
    if (!token) continue;
    const [head, durText] = token.split(':');
    const d = durText === undefined ? 1 : Number(durText);
    if (!(d > 0)) throw new Error(`Konstig längd i "${token}"`);
    if (head !== 'r') {
      let note;
      const tab = /^([1-6])\.(\d{1,2})$/.exec(head);
      const named = /^([A-G])(#?)(\d)$/.exec(head);
      if (tab) {
        const s = Number(tab[1]);
        const f = Number(tab[2]);
        note = { s, f, midi: midiOf(s, f) };
      } else if (named) {
        note = { midi: 12 * (Number(named[3]) + 1) + LETTER[named[1]] + (named[2] ? 1 : 0) };
      } else {
        throw new Error(`Förstår inte tonen "${token}"`);
      }
      notes.push({ ...note, d, beat });
    }
    beat += d;
  }
  return { notes, total: beat - startBeat };
}
