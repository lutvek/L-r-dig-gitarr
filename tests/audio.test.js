import test from 'node:test';
import assert from 'node:assert/strict';
import { ksSamples } from '../js/audio/ks.js';
import { analyzeFrame } from '../js/audio/pitch.js';
import { freqOf, midiFromFreq, midiOf, parseNotes } from '../js/music.js';
import { SR, perform, listen, follow } from './helpers.js';

test('hittar rätt ton på alla strängar, band 0–5', () => {
  for (const sr of [44100, 48000]) {
    for (let s = 1; s <= 6; s++) {
      for (let f = 0; f <= 5; f++) {
        const midi = midiOf(s, f);
        const { samples, actualFreq } = ksSamples(freqOf(midi), sr, 1);
        // En ruta en bit in i tonen, som mikrofonen skulle se den.
        const frame = samples.subarray(4000, 4000 + 4096);
        const { freq, clarity } = analyzeFrame(frame, sr);
        const cents = 1200 * Math.log2(freq / actualFreq);
        assert.ok(Math.abs(cents) < 8, `sträng ${s} band ${f} @${sr}: ${cents.toFixed(1)} cent fel`);
        assert.ok(clarity > 0.9, `sträng ${s} band ${f}: otydlig (${clarity.toFixed(2)})`);
      }
    }
  }
});

test('tystnad och brus ger ingen ton', () => {
  const silence = new Float32Array(SR);
  assert.equal(listen(silence).notes.length, 0);
  const noise = perform([], { seconds: 2, noise: 0.05 });
  assert.equal(listen(noise).notes.length, 0);
});

function played(tokens, gap = 0.6, startAt = 0.5) {
  const { notes } = parseNotes(tokens);
  return notes.map((n, i) => ({ midi: n.midi, at: startAt + i * gap }));
}

// Varje ton ska godkännas strax efter sitt eget anslag – inte före, och inte långt efter.
function assertFollows(events, label = '') {
  const hits = follow(perform(events), events.map((e) => e.midi));
  assert.equal(hits.length, events.length, `${label}: ${hits.length} av ${events.length} toner godkändes`);
  hits.forEach((t, i) => {
    const late = t - events[i].at;
    assert.ok(late > 0 && late < 0.3, `${label}: ton ${i + 1} godkändes ${late.toFixed(2)} s efter anslaget`);
  });
}

test('Blinka lilla stjärna: varje anslag godkänns en gång, även upprepade toner', () => {
  assertFollows(played('3.0 3.0 2.3 2.3 1.0 1.0 2.3 2.1 2.1 2.0 2.0 3.2 3.2 3.0'));
});

test('lösa strängar som klingar i varandra, i olika tempo och styrka', () => {
  const line = '3.0 3.0 2.0 2.0 1.0 1.0 2.0 1.0 2.0 3.0 2.0 1.0';
  for (const gap of [1.2, 0.6, 0.4]) {
    for (const gain of [0.04, 0.5]) {
      assertFollows(played(line, gap).map((e) => ({ ...e, gain })), `mellanrum ${gap}s, styrka ${gain}`);
    }
  }
});

test('ett svagt anslag efter ett starkt hörs ändå', () => {
  const events = played('3.0 2.0 1.0 2.0 3.0 2.0').map((e, i) => ({ ...e, gain: i % 2 ? 0.12 : 0.4 }));
  assertFollows(events);
});

test('de tjocka strängarna och Broder Jakobs snabba toner', () => {
  assertFollows(played('6.0 6.0 5.0 5.0 4.0 4.0 5.0'), 'tjocka');
  assertFollows(played('2.3 1.0 2.3 2.1 2.0 3.0 3.0 4.0 3.0', 0.33), 'snabba');
});

test('fel ton godkänns inte', () => {
  // Väntar på G (sträng 3) men barnet spelar A, H, C, D, F.
  const wrong = played('3.2 2.0 2.1 2.3 1.1');
  assert.equal(follow(perform(wrong), [55]).length, 0);
  // Väntar på G två gånger men den spelas bara en gång och får klinga ut.
  assert.equal(follow(perform([{ midi: 55, at: 0.4 }], { seconds: 3 }), [55, 55]).length, 1);
});

test('en gitarr som är lite ostämd fungerar, en väldigt ostämd gör det inte', () => {
  const detuned = (cents) => {
    const { samples } = ksSamples(freqOf(64) * 2 ** (cents / 1200), SR, 1.5, { seed: 3 });
    const audio = new Float32Array(SR * 2);
    for (let i = 0; i < samples.length; i++) audio[SR * 0.3 + i] = 0.3 * samples[i];
    return follow(audio, [64]).length;
  };
  assert.equal(detuned(20), 1);
  assert.equal(detuned(-25), 1);
  assert.equal(detuned(100), 0);
});

test('lyssnaren kan säga vilken ton den hörde', () => {
  const events = played('3.0 2.0 1.0', 1.5);
  const heard = listen(perform(events)).notes.map((n) => n.midi);
  assert.deepEqual(heard.slice(0, 1), [55]);
  assert.ok(heard.includes(64));
});

test('en ton som klingar ut räknas bara en gång', () => {
  const heard = listen(perform([{ midi: 55, at: 0.3 }], { seconds: 3 })).notes;
  assert.equal(heard.length, 1);
  assert.equal(heard[0].midi, 55);
});

test('ackordslag räknas som anslag', () => {
  const strums = [0.5, 1.3, 2.1, 2.9].flatMap((at) => [55, 59, 64].map((midi, i) => ({ midi, at: at + i * 0.02 })));
  const { onsets } = listen(perform(strums));
  assert.equal(onsets.length, 4);
});

test('stämapparaten ser om en sträng är för låg', () => {
  const flat = freqOf(64) * 2 ** (-20 / 1200); // 20 cent för låg
  const { samples, actualFreq } = ksSamples(flat, SR, 1);
  const { freq } = analyzeFrame(samples.subarray(4000, 8096), SR);
  const cents = (midiFromFreq(freq) - 64) * 100;
  const expected = (midiFromFreq(actualFreq) - 64) * 100;
  assert.ok(Math.abs(cents - expected) < 4, `${cents.toFixed(1)} mot ${expected.toFixed(1)}`);
  assert.ok(cents < -10);
});
