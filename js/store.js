// Spelare, stjärnor och inställningar. Sparas bara i den här webbläsaren.
const KEY = 'lar-dig-gitarr.v1';

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

const saved = load();
export const state = {
  profiles: saved.profiles || [],
  current: saved.current || null,
  settings: { mic: null, voice: true, unlockAll: false, ...(saved.settings || {}) },
};

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Privat läge eller fullt minne: appen fungerar ändå, men glömmer till nästa gång.
  }
}

export const profile = () => state.profiles.find((p) => p.id === state.current) || null;

export function addProfile(name, avatar) {
  const p = { id: `p${Date.now().toString(36)}`, name, avatar, progress: {} };
  state.profiles.push(p);
  state.current = p.id;
  save();
  return p;
}

export function removeProfile(id) {
  state.profiles = state.profiles.filter((p) => p.id !== id);
  if (state.current === id) state.current = null;
  save();
}

export const starsFor = (lessonId) => profile()?.progress[lessonId] || 0;

export function setStars(lessonId, stars) {
  const p = profile();
  if (!p) return;
  p.progress[lessonId] = Math.max(p.progress[lessonId] || 0, stars);
  save();
}

export const totalStars = (p = profile()) => Object.values(p?.progress || {}).reduce((a, b) => a + b, 0);
