// Kontrollerar att lektioner och låtar hänger ihop, så att ett skrivfel i innehållet
// upptäcks här och inte mitt i en lektion.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CHORDS } from '../js/content/chords.js';
import { LESSONS, MODULES, songsInOrder } from '../js/content/lessons.js';
import { SONGS, kompBars, tabNotes } from '../js/content/songs.js';
import { parseNotes } from '../js/music.js';
import { dotFor } from '../js/ui/fretboard.js';
import { fingerText } from '../js/ui/hand.js';

test('varje stavelse har en ton och varje rad går jämnt upp i takter', () => {
  for (const [id, song] of Object.entries(SONGS)) {
    if (song.kind !== 'tab') continue;
    for (const line of song.lines) {
      const { notes, total } = parseNotes(line.n);
      if (line.l) assert.equal(line.l.split(/\s+/).length, notes.length, `${id}: "${line.l}"`);
      assert.equal(total % 4, 0, `${id}: "${line.n}" är ${total} slag`);
      for (const n of notes) assert.ok(n.s && n.f <= 3, `${id}: ton utanför första läget`);
    }
    assert.ok(tabNotes(song).notes.length > 0);
  }
});

test('komp-låtar har fyra slag per takt och bara kända ackord', () => {
  for (const [id, song] of Object.entries(SONGS)) {
    if (song.kind !== 'komp') continue;
    for (const bar of kompBars(song)) {
      assert.equal(bar.beats, 4, `${id}: "${bar.lyric}" är ${bar.beats} slag`);
      for (const name of bar.names) assert.ok(CHORDS[name], `${id}: okänt ackord ${name}`);
    }
  }
});

test('lektionerna pekar på låtar, ackord och toner som finns', () => {
  const ids = LESSONS.map((l) => l.id);
  assert.equal(new Set(ids).size, ids.length, 'två lektioner har samma id');
  for (const lesson of LESSONS) {
    assert.ok(lesson.steps.length > 0, lesson.id);
    for (const step of lesson.steps) {
      assert.ok(step.text, `${lesson.id}: steg utan text`);
      if (step.type === 'toner') assert.ok(parseNotes(step.notes).notes.every((n) => n.s), lesson.id);
      if (step.type === 'ackord') assert.ok(CHORDS[step.chord], `${lesson.id}: ${step.chord}`);
      if (step.type === 'visa' && step.art?.type === 'chord') assert.ok(CHORDS[step.art.chord], lesson.id);
      if (step.type === 'visa' && step.art?.type === 'tab') parseNotes(step.art.notes);
      if (step.type === 'lat') {
        const song = SONGS[step.song];
        assert.equal(song?.kind, 'tab', `${lesson.id}: ${step.song}`);
        if (step.lines) assert.ok(step.lines[1] <= song.lines.length && tabNotes(song, step.lines).notes.length > 0);
      }
      if (step.type === 'komp') {
        const song = typeof step.song === 'string' ? SONGS[step.song] : step.song;
        assert.equal(song?.kind, 'komp', `${lesson.id}: ${step.song}`);
        kompBars(song).forEach((bar) => bar.names.forEach((name) => assert.ok(CHORDS[name], `${lesson.id}: ${name}`)));
      }
    }
  }
});

test('ett ackord lärs ut innan det används i en låt', () => {
  const known = new Set(['ALLA']);
  for (const lesson of LESSONS) {
    for (const step of lesson.steps) {
      if (step.type === 'ackord') known.add(step.chord);
      if (step.type === 'visa' && step.art?.type === 'chord') known.add(step.art.chord);
      if (step.type === 'komp') {
        const song = typeof step.song === 'string' ? SONGS[step.song] : step.song;
        for (const bar of kompBars(song)) for (const name of bar.names) assert.ok(known.has(name), `${lesson.id} använder ${name} för tidigt`);
      }
    }
  }
});

test('en ton lärs ut innan den används i en låt', () => {
  const known = new Set();
  const key = (n) => `${n.s}.${n.f}`;
  for (const lesson of LESSONS) {
    for (const step of lesson.steps) {
      if (step.type === 'toner') parseNotes(step.notes).notes.forEach((n) => known.add(key(n)));
      if (step.type === 'lat') {
        for (const n of tabNotes(SONGS[step.song], step.lines).notes) assert.ok(known.has(key(n)), `${lesson.id}: ${key(n)} i ${step.song} är inte genomgången`);
      }
    }
  }
});

test('stigen har åtta delar och alla låtar går att nå', () => {
  assert.equal(MODULES.length, 8);
  const reachable = new Set(songsInOrder().map((s) => s.song));
  for (const id of Object.keys(SONGS)) assert.ok(reachable.has(id), `${id} används inte i någon lektion`);
});

test('handen visar rätt finger', () => {
  const text = (note) => fingerText([dotFor(parseNotes(note).notes[0])]);
  assert.equal(text('1.0'), 'Lös sträng');
  assert.equal(text('1.1'), 'Pekfingret');
  assert.equal(text('3.2'), 'Långfingret');
  assert.equal(text('2.3'), 'Ringfingret');
  assert.equal(fingerText(CHORDS.Em.dots), 'Inga fingrar');
  assert.equal(fingerText(CHORDS.EmStor.dots), 'Finger 2 och 3');
  assert.equal(fingerText(CHORDS.D.dots), 'Finger 1, 2 och 3');
});

test('varje ackord använder ett eget finger per ton', () => {
  for (const [id, chord] of Object.entries(CHORDS)) {
    const fingers = chord.dots.map((d) => d.finger);
    assert.ok(fingers.every((n) => n >= 1 && n <= 4), id);
    assert.equal(new Set(fingers).size, fingers.length, id);
  }
});
