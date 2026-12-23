// Karplus–Strong: en knäppt sträng som ren matematik. Används för appens egna
// gitarrljud och för att testa tonlyssningen utan en riktig gitarr.

function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * @returns {{ samples: Float32Array, actualFreq: number }} actualFreq är den ton
 * som bufferten faktiskt har (heltalsfördröjning), så att uppspelningen kan korrigera.
 */
export function ksSamples(freq, sampleRate, seconds = 2.5, { seed = 1, t60 = 3 } = {}) {
  // Slingan är n sampel lång, och medelvärdet med nästa sampel kortar den ett halvt.
  const n = Math.max(2, Math.round(sampleRate / freq + 0.5));
  const out = new Float32Array(Math.floor(sampleRate * seconds));
  const line = new Float32Array(n);
  const rand = rng(seed + Math.round(freq * 10));

  // Brus som start, mjukat två gånger så att det låter nylon och inte stål.
  for (let i = 0; i < n; i++) line[i] = rand() * 2 - 1;
  for (let pass = 0; pass < 2; pass++) {
    let prev = line[n - 1];
    for (let i = 0; i < n; i++) {
      const cur = line[i];
      line[i] = 0.5 * (cur + prev);
      prev = cur;
    }
  }
  let mean = 0;
  for (let i = 0; i < n; i++) mean += line[i];
  mean /= n;
  let peak = 1e-9;
  for (let i = 0; i < n; i++) {
    line[i] -= mean;
    peak = Math.max(peak, Math.abs(line[i]));
  }
  for (let i = 0; i < n; i++) line[i] /= peak;

  const damp = Math.exp(-6.9 / (freq * t60));
  let idx = 0;
  for (let i = 0; i < out.length; i++) {
    const next = idx + 1 === n ? 0 : idx + 1;
    out[i] = line[idx];
    line[idx] = damp * 0.5 * (line[idx] + line[next]);
    idx = next;
  }
  const fade = Math.min(out.length, Math.floor(sampleRate * 0.08));
  for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;

  return { samples: out, actualFreq: sampleRate / (n - 0.5) };
}
