import { go } from './nav.js';
import { profile } from './store.js';
import './screens/profiles.js';
import './screens/path.js';
import './screens/lesson.js';
import './screens/fira.js';
import './screens/songs.js';
import './screens/tuner.js';
import './screens/adults.js';

go(profile() ? 'path' : 'profiles');

// Fungerar utan nät när appen ligger på hemskärmen. Inte i inbäddade sidor.
if ('serviceWorker' in navigator && window.top === window && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
