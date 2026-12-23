// Nätet först, sparad kopia om nätet saknas. Då får man alltid senaste versionen
// hemma, och appen fungerar ändå i stugan utan täckning.
// Uppläsningsljuden (audio/*.mp3) har en hash av texten i filnamnet och ändras aldrig,
// så de laddas ner i förväg och tas direkt ur cachen. Då fungerar rösten även utan nät.
const CACHE = 'lar-dig-gitarr-v1';
const AUDIO = 'lar-dig-gitarr-ljud';

const fileName = (url) => new URL(url).pathname.split('/').pop();

async function precacheAudio() {
  try {
    const res = await fetch('audio/index.json', { cache: 'no-cache' });
    if (!res.ok) return;
    const wanted = new Set(Object.values(await res.json()));
    const cache = await caches.open(AUDIO);
    const have = new Set((await cache.keys()).map((r) => fileName(r.url)));
    await Promise.all([...wanted].filter((f) => !have.has(f)).map((f) => cache.add(`audio/${f}`).catch(() => {})));
    // Städa bort ljud som inte används längre.
    for (const r of await cache.keys()) {
      if (!wanted.has(fileName(r.url))) await cache.delete(r);
    }
  } catch {
    // Utan nät: försök igen nästa gång.
  }
}

async function audioResponse(request) {
  const cache = await caches.open(AUDIO);
  const hit = await cache.match(request, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(request);
  if (res.status === 200) await cache.put(request, res.clone());
  return res;
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim().then(precacheAudio)));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  if (/\/audio\/[0-9a-f]+\.mp3$/.test(url.pathname)) {
    event.respondWith(audioResponse(request));
    return;
  }
  // Appen hämtar listan över ljud vid start: passa på att hämta nya ljud.
  if (url.pathname.endsWith('/audio/index.json')) event.waitUntil(precacheAudio());
  event.respondWith(
    fetch(request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy));
        return response;
      })
      .catch(() => caches.match(request, { ignoreSearch: true })),
  );
});
