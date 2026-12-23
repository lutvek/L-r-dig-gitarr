// Frågar en gång om appen får lyssna, och startar sedan mikrofonen när det behövs.
import { mic } from './audio/mic.js';
import { state, save } from './store.js';
import { dialog } from './ui/dialog.js';
import { pling } from './ui/art.js';
import { h } from './dom.js';

let failedThisVisit = false;

export async function prepareMic() {
  if (mic.active) return true;
  if (!mic.supported || state.settings.mic === false || failedThisVisit) return false;

  const firstTime = state.settings.mic === null;
  if (firstTime) {
    const yes = await dialog({
      title: 'Får jag lyssna på din gitarr?',
      art: h('div', { class: 'dialog-art' }, pling('wow')),
      body: 'Då hör jag när du spelar rätt ton. Ljudet stannar i den här enheten och sparas inte.',
      actions: [
        { label: 'Ja, lyssna!', value: true, primary: true },
        { label: 'Inte nu', value: false },
      ],
    });
    if (!yes) {
      state.settings.mic = false;
      save();
      return false;
    }
  }

  const ok = await mic.start();
  if (ok) {
    state.settings.mic = true;
    save();
    return true;
  }
  failedThisVisit = true;
  if (firstTime) {
    await dialog({
      title: 'Jag fick inte lyssna',
      body: 'Det går bra att spela ändå. Du trycker själv på en knapp när du har spelat. En vuxen kan slå på mikrofonen i webbläsarens inställningar.',
      actions: [{ label: 'Okej', value: true, primary: true }],
    });
  }
  return false;
}
