// För vuxna: tips, inställningar och spelare. Bakom en enkel räknefråga.
import { h } from '../dom.js';
import { go, register } from '../nav.js';
import { removeProfile, save, state, totalStars } from '../store.js';
import { mic } from '../audio/mic.js';
import { speech } from '../audio/speech.js';
import { dialog } from '../ui/dialog.js';
import { icon } from '../ui/icons.js';

const TIPS = [
  ['Lyssna först', 'Låt barnet höra en låt många gånger innan det ska spela den. Nynna den vid frukosten eller i bilen. Den som kan låten i huvudet hör själv när det blir rätt.'],
  ['Korta stunder, ofta', 'Fem till tio minuter varje dag ger mer än en lång stund i veckan. Sluta medan det fortfarande är roligt.'],
  ['Sitt med', 'Var publik och medhjälpare, särskilt de första veckorna. De yngsta behöver hjälp att läsa, de äldre behöver någon som lyssnar.'],
  ['Gå tillbaka till gamla låtar', 'Låtar som redan går lätt ger självförtroende och bättre klang. De finns under Låtar på stigen.'],
  ['Beröm en sak, öva på en sak', 'Säg något som gick bra, och välj sedan en enda sak att göra en gång till.'],
  ['Stäm innan ni börjar', 'En ostämd gitarr låter fel fast barnet gör rätt, och då känner appen inte heller igen tonerna. Nya nylonsträngar behöver stämmas ofta.'],
  ['Ömma fingrar är normalt', 'Fingertopparna vänjer sig på ett par veckor. Ta en paus och fortsätt i morgon.'],
  ['Färgprickar hjälper', 'Sätt en liten klisterprick i varje strängs färg vid stallet: röd, orange, gul, grön, blå, lila från tunnast till tjockast.'],
  ['Spela tillsammans', 'Från del 6 kan ett barn spela melodin och ett annat kompa med ackord till samma låt.'],
];

register('adults', (root) => {
  const page = h('main', { class: 'page adults' });
  root.append(
    h('header', { class: 'topbar' },
      h('button', { class: 'round', 'aria-label': 'Tillbaka till stigen', onclick: () => go('path') }, icon('back')),
      h('h1', {}, 'För vuxna'),
    ),
    page,
  );

  const a = 6 + Math.floor(Math.random() * 4);
  const b = 6 + Math.floor(Math.random() * 4);
  const answer = h('input', { id: 'gate-answer', type: 'text', inputmode: 'numeric', autocomplete: 'off' });
  const wrong = h('p', { class: 'form-error', hidden: true }, 'Inte riktigt. Prova igen.');
  page.append(h('form', {
    class: 'card gate',
    onsubmit: (event) => {
      event.preventDefault();
      if (Number(answer.value) === a * b) open();
      else wrong.hidden = false;
    },
  },
    h('h2', {}, 'Den här sidan är för vuxna'),
    h('label', { for: 'gate-answer' }, `Hur mycket är ${a} × ${b}?`),
    answer,
    wrong,
    h('button', { class: 'btn btn-primary', type: 'submit' }, 'Öppna'),
  ));

  function toggle(id, label, help, get, set) {
    const input = h('input', { id, type: 'checkbox', onchange: () => set(input.checked) });
    input.checked = get();
    return h('label', { class: 'toggle', for: id }, input, h('span', {}, h('strong', {}, label), h('small', {}, help)));
  }

  function open() {
    page.replaceChildren(
      h('section', { class: 'card' },
        h('h2', {}, 'Så får ni ut mest av appen'),
        h('p', { class: 'lead' }, 'Upplägget lånar från Suzukimetoden: lyssna, härma, små steg och mycket repetition.'),
        h('dl', { class: 'tips' }, TIPS.map(([title, body]) => [h('dt', {}, title), h('dd', {}, body)])),
      ),
      h('section', { class: 'card' },
        h('h2', {}, 'Inställningar'),
        toggle('set-mic', 'Lyssna med mikrofonen',
          mic.supported
            ? 'Appen hör om rätt ton spelas. Ljudet analyseras i enheten och skickas ingenstans.'
            : 'Den här webbläsaren ger inte appen tillgång till mikrofonen.',
          () => state.settings.mic !== false,
          (on) => {
            state.settings.mic = on ? null : false; // null = fråga och starta vid nästa lektion
            save();
          }),
        toggle('set-voice', 'Läs upp texten',
          speech.hasSwedish() ? 'Pling läser instruktionerna högt.' : 'Enheten saknar svensk röst, så texten visas bara. En svensk röst kan läggas till i enhetens inställningar.',
          () => state.settings.voice,
          (on) => {
            state.settings.voice = on;
            save();
          }),
        toggle('set-unlock', 'Lås upp alla lektioner', 'Hoppa fritt på stigen, till exempel om barnet redan kan en del.',
          () => state.settings.unlockAll,
          (on) => {
            state.settings.unlockAll = on;
            save();
          }),
      ),
      h('section', { class: 'card' },
        h('h2', {}, 'Spelare'),
        h('ul', { class: 'player-list' }, state.profiles.map((p) => h('li', {},
          h('span', { class: 'avatar' }, p.avatar),
          h('span', {}, h('strong', {}, p.name), h('small', {}, ` ★ ${totalStars(p)}`)),
          h('button', {
            class: 'btn btn-soft small',
            onclick: async () => {
              const yes = await dialog({
                title: `Ta bort ${p.name}?`,
                body: 'Alla stjärnor för den här spelaren försvinner. Det går inte att ångra.',
                actions: [{ label: 'Behåll', value: false, primary: true }, { label: 'Ta bort', value: true }],
              });
              if (yes) {
                removeProfile(p.id);
                if (state.current) open();
                else go('profiles');
              }
            },
          }, 'Ta bort'),
        ))),
        h('button', { class: 'btn btn-soft', onclick: () => go('profiles', { create: true }) }, 'Lägg till spelare'),
      ),
      h('section', { class: 'card' },
        h('h2', {}, 'Om appen'),
        h('p', {}, 'Stjärnor och spelare sparas bara i den här webbläsaren. Låtarna är traditionella visor eller skrivna för appen.'),
      ),
    );
  }
});
