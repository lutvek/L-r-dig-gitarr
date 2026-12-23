// Byter skärm. Varje skärm är en funktion (root, params) som kan returnera en städfunktion.
const screens = {};
let cleanup = null;

export function register(name, fn) {
  screens[name] = fn;
}

export function go(name, params = {}) {
  if (cleanup) {
    try {
      cleanup();
    } catch (err) {
      console.error(err);
    }
  }
  const root = document.getElementById('app');
  root.replaceChildren();
  root.dataset.screen = name;
  root.scrollTop = 0;
  cleanup = screens[name](root, params) || null;
}
