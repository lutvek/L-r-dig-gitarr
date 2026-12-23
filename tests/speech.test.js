// Kontrollerar att allt Pling säger i lektionerna finns inläst i audio/.
// Går testet inte igenom efter en ändrad text: kör  python3 tools/generate_audio.py
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { LESSONS } from '../js/content/lessons.js';
import { plain } from '../js/audio/speech.js';

const dir = new URL('../audio/', import.meta.url);
const index = JSON.parse(readFileSync(new URL('index.json', dir), 'utf8'));
const files = readdirSync(dir).filter((f) => f.endsWith('.mp3'));

test('varje text i lektionerna har en ljudfil', () => {
  for (const lesson of LESSONS) {
    for (const step of lesson.steps) {
      const file = index[plain(step.text)];
      assert.ok(file, `${lesson.id}: ljud saknas för "${step.text}" – kör python3 tools/generate_audio.py`);
      assert.ok(files.includes(file), `${lesson.id}: audio/${file} saknas`);
    }
  }
});

test('audio/ innehåller inga överblivna ljudfiler', () => {
  const used = new Set(Object.values(index));
  for (const file of files) assert.ok(used.has(file), `audio/${file} används inte`);
});

test('emojier och extra mellanslag läses inte upp', () => {
  assert.equal(plain('Bra jobbat!  🎸 Nu  spelar vi.'), 'Bra jobbat! Nu spelar vi.');
});
