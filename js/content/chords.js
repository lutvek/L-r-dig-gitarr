// Ackord. De "lätta" greppen använder bara de tre tunnaste strängarna och högst
// ett finger, så att de går att ta med små händer på en 1/2-gitarr.
import { midiOf } from '../music.js';

const ALL = [6, 5, 4, 3, 2, 1];

export const CHORDS = {
  ALLA: { name: 'Alla strängar', short: '6', color: '#4457c9', dots: [], strum: ALL, bass: 40 },
  Em: { name: 'Em', say: 'E-moll', color: '#8250df', dots: [], strum: [3, 2, 1], bass: 40 },
  G: { name: 'G', color: '#2e9e6b', dots: [{ s: 1, f: 3, finger: 3 }], strum: [3, 2, 1], bass: 43 },
  C: { name: 'C', color: '#2f80ed', dots: [{ s: 2, f: 1, finger: 1 }], strum: [3, 2, 1], bass: 48 },
  G7: { name: 'G7', color: '#f08a24', dots: [{ s: 1, f: 1, finger: 1 }], strum: [3, 2, 1], bass: 43 },
  D: {
    name: 'D',
    color: '#e5484d',
    dots: [{ s: 3, f: 2, finger: 1 }, { s: 1, f: 2, finger: 2 }, { s: 2, f: 3, finger: 3 }],
    strum: [4, 3, 2, 1],
    bass: 50,
  },
  Am: {
    name: 'Am',
    say: 'A-moll',
    color: '#d6409f',
    dots: [{ s: 4, f: 2, finger: 2 }, { s: 3, f: 2, finger: 3 }, { s: 2, f: 1, finger: 1 }],
    strum: [5, 4, 3, 2, 1],
    bass: 45,
  },
  EmStor: {
    name: 'Em',
    say: 'stora E-moll',
    color: '#8250df',
    dots: [{ s: 5, f: 2, finger: 2 }, { s: 4, f: 2, finger: 3 }],
    strum: ALL,
    bass: 40,
  },
  GStor: {
    name: 'G',
    say: 'stora G',
    color: '#2e9e6b',
    dots: [{ s: 6, f: 3, finger: 2 }, { s: 5, f: 2, finger: 1 }, { s: 1, f: 3, finger: 3 }],
    strum: ALL,
    bass: 43,
  },
  CStor: {
    name: 'C',
    say: 'stora C',
    color: '#2f80ed',
    dots: [{ s: 5, f: 3, finger: 3 }, { s: 4, f: 2, finger: 2 }, { s: 2, f: 1, finger: 1 }],
    strum: [5, 4, 3, 2, 1],
    bass: 48,
  },
};

/** Tonerna i ackordet, från tjockaste till tunnaste strängen som slås an. */
export function chordMidis(chord) {
  return chord.strum.map((s) => midiOf(s, chord.dots.find((d) => d.s === s)?.f ?? 0));
}
