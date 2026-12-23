// Tonhöjd ur en ljudbit med McLeods metod (normerad differensfunktion).
// Ren funktion utan webbläsar-API:er, så att den går att testa i Node.

let scratch = new Float32Array(0);

const NONE = (rms) => ({ freq: 0, clarity: 0, rms });

export function detectPitch(x, sampleRate, minFreq = 70, maxFreq = 1200) {
  const n = x.length;
  let energy = 0;
  for (let i = 0; i < n; i++) energy += x[i] * x[i];
  const rms = Math.sqrt(energy / n);
  if (rms < 1e-5) return NONE(rms);

  const maxTau = Math.min(Math.floor(n / 2), Math.ceil(sampleRate / minFreq));
  const minTau = Math.max(2, Math.floor(sampleRate / maxFreq));
  if (scratch.length < maxTau + 2) scratch = new Float32Array(maxTau + 2);
  const nsdf = scratch;

  for (let tau = 0; tau <= maxTau + 1; tau++) {
    let acf = 0;
    let m = 0;
    const lim = n - tau;
    for (let i = 0; i < lim; i++) {
      const a = x[i];
      const b = x[i + tau];
      acf += a * b;
      m += a * a + b * b;
    }
    nsdf[tau] = m > 0 ? (2 * acf) / m : 0;
  }

  // Hoppa över den första puckeln kring tau = 0, samla sedan toppen i varje positiv puckel.
  let tau = 0;
  while (tau <= maxTau && nsdf[tau] > 0) tau++;
  const peaks = [];
  let curPos = -1;
  let curVal = 0;
  for (; tau <= maxTau; tau++) {
    const v = nsdf[tau];
    if (v > 0) {
      if (v > curVal && v >= nsdf[tau - 1] && v >= nsdf[tau + 1]) {
        curVal = v;
        curPos = tau;
      }
    } else if (curPos >= 0) {
      peaks.push(curPos);
      curPos = -1;
      curVal = 0;
    }
  }
  if (curPos >= 0) peaks.push(curPos);

  let highest = 0;
  for (const p of peaks) if (p >= minTau && nsdf[p] > highest) highest = nsdf[p];
  if (highest <= 0) return NONE(rms);

  // Första toppen som nästan når den högsta: skyddar mot att hamna en oktav för lågt.
  const threshold = highest * 0.93;
  const pick = peaks.find((p) => p >= minTau && nsdf[p] >= threshold);
  const a = nsdf[pick - 1];
  const b = nsdf[pick];
  const c = nsdf[pick + 1];
  const denom = a - 2 * b + c;
  const shift = denom === 0 ? 0 : (0.5 * (a - c)) / denom;
  return {
    freq: sampleRate / (pick + shift),
    clarity: b - 0.25 * (a - c) * shift,
    rms,
  };
}

/**
 * Hur tydligt en viss ton finns i ljudet, 0–1. Till skillnad från detectPitch
 * fungerar det här även när andra strängar klingar samtidigt: vi frågar bara om
 * ljudet upprepar sig med just den tonens period. Tål ungefär ±40 cent ostämt.
 *
 * Toppen måste ligga inuti fönstret. En mjuk ton en halvton bredvid ger också
 * höga värden här, men då stiger kurvan ut genom fönstrets kant.
 */
export function periodicity(x, sampleRate, freq, tolerance = 0.025) {
  const n = x.length;
  const center = sampleRate / freq;
  const lo = Math.max(2, Math.round(center * (1 - tolerance))) - 1;
  const hi = Math.min((n >> 1) - 1, Math.round(center * (1 + tolerance))) + 1;
  let best = -1;
  let bestTau = lo;
  for (let tau = lo; tau <= hi; tau++) {
    let acf = 0;
    let m = 0;
    const lim = n - tau;
    for (let i = 0; i < lim; i++) {
      const a = x[i];
      const b = x[i + tau];
      acf += a * b;
      m += a * a + b * b;
    }
    const v = m > 0 ? (2 * acf) / m : 0;
    if (v > best) {
      best = v;
      bestTau = tau;
    }
  }
  return bestTau === lo || bestTau === hi ? 0 : Math.max(0, best);
}

/**
 * En hel mikrofonruta → { freq, clarity, rms, strengthAt(freq) }.
 * Halverar samplingsfrekvensen (räcker gott för gitarr och sparar batteri) och
 * mäter styrkan på slutet av rutan, så att ett nytt anslag märks direkt.
 * strengthAt gäller bara tills nästa ruta analyseras.
 */
let half = new Float32Array(0);
export function analyzeFrame(buf, sampleRate) {
  const n = buf.length >> 1;
  if (half.length !== n) half = new Float32Array(n);
  for (let i = 0; i < n; i++) half[i] = 0.5 * (buf[2 * i] + buf[2 * i + 1]);
  const pitch = detectPitch(half, sampleRate / 2);

  const tail = Math.min(buf.length, Math.round(sampleRate * 0.022));
  let energy = 0;
  for (let i = buf.length - tail; i < buf.length; i++) energy += buf[i] * buf[i];
  return {
    freq: pitch.freq,
    clarity: pitch.clarity,
    rms: Math.sqrt(energy / tail),
    strengthAt: (freq) => periodicity(half, sampleRate / 2, freq),
  };
}
