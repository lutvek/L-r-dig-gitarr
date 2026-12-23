// Stigen: åtta delar med korta lektioner. Varje lektion är en lista av steg.
//
// Stegtyper
//   visa    Pling berättar och visar en bild.            art: se steps/visa.js
//   peka    "Var är halsen?" – tryck på rätt del av gitarren.
//   toner   Spela några toner, appen väntar på varje ton. demo: appen spelar först (härma).
//   ackord  Ta ett grepp och slå an några gånger.
//   lat     En melodi i tabulatur: lyssna, spela själv, spela med takten.
//   komp    En låt med ackord: lyssna, spela med och sjung.
//
// Upplägget lånar från Suzuki: lyssna först, härma, ett litet steg i taget,
// och kom tillbaka till gamla låtar.

import { SONGS } from './songs.js';

const visa = (text, art) => ({ type: 'visa', text, art });
const peka = (text, target) => ({ type: 'peka', text, target });
const toner = (text, notes, extra = {}) => ({ type: 'toner', text, notes, ...extra });
const harma = (text, notes) => toner(text, notes, { demo: true });
const ackord = (text, chord, count = 4) => ({ type: 'ackord', text, chord, count });
const lat = (text, song, extra = {}) => ({ type: 'lat', text, song, ...extra });
const komp = (text, song, extra = {}) => ({ type: 'komp', text, song, ...extra });

// En liten bytesövning utan melodi: "Em Em G G" → fyra takter.
const byt = (chords, bpm = 60, pattern) => ({
  title: 'Bytesövning',
  kind: 'komp',
  bpm,
  pattern,
  bars: chords.split(' ').map((c) => ({ c: c.replace('+', ' ') })),
});

export const MODULES = [
  {
    id: 'hej',
    title: 'Hej gitarren!',
    blurb: 'Lär känna din gitarr',
    color: '#2e9e6b',
    lessons: [
      {
        id: 'delar',
        title: 'Gitarrens delar',
        icon: '🎸',
        steps: [
          visa('Hej! Jag heter Pling. Jag är ett plektrum, och jag ska hjälpa dig att spela gitarr!', { type: 'pling' }),
          visa('Det här är gitarrens kropp. Den är ihålig, så att ljudet blir starkt.', { type: 'guitar', part: 'kropp' }),
          visa('Det runda hålet heter ljudhålet. Där kommer musiken ut.', { type: 'guitar', part: 'ljudhal' }),
          visa('Den långa delen heter hals. Där trycker du med vänster hand.', { type: 'guitar', part: 'hals' }),
          visa('Längst ut sitter huvudet med sina stämskruvar. Med dem stämmer man gitarren.', { type: 'guitar', part: 'huvud' }),
          peka('Var är halsen? Tryck på den!', 'hals'),
          peka('Var är ljudhålet?', 'ljudhal'),
          peka('Och var är huvudet?', 'huvud'),
        ],
      },
      {
        id: 'sitta',
        title: 'Sitta och hålla',
        icon: '🪑',
        steps: [
          visa('Sitt långt fram på en stol, med båda fötterna i golvet. Rak i ryggen som en kung eller drottning!', { type: 'emoji', v: '🪑' }),
          visa('Lägg gitarren på ditt högra ben. Ljudhålet ska peka rakt fram, inte upp mot taket.', { type: 'guitar', part: 'ljudhal' }),
          visa('Höger arm vilar på gitarrens kropp. Då hamnar höger hand precis vid ljudhålet.', { type: 'guitar', part: 'kropp' }),
          visa('Vänster hand håller löst om halsen. Tummen är bakom halsen.', { type: 'guitar', part: 'hals' }),
          ackord('Dra höger tumme över alla strängarna, från den tjockaste till den tunnaste. Gör det tre gånger!', 'ALLA', 3),
        ],
      },
      {
        id: 'strangar',
        title: 'Sex strängar',
        icon: '🌈',
        steps: [
          visa('Gitarren har sex strängar. Här i appen har varje sträng ett nummer, ett namn och en färg. Tryck på dem och lyssna!', { type: 'strings' }),
          visa('Sträng 1 är den tunnaste. Den sitter närmast golvet. Sträng 6 är den tjockaste.', { type: 'strings', show: [1, 6] }),
          visa('Från tunnast till tjockast heter de E, B, G, D, A, E. Kom ihåg ramsan: En Ball Groda Dansar Aldrig Ensam!', { type: 'strings', rhyme: true }),
          toner('Spela den tjockaste strängen. Den heter E.', '6.0'),
          toner('Nu den tunnaste strängen. Den heter också E!', '1.0'),
          toner('Spela G-strängen. Det är sträng nummer 3.', '3.0'),
        ],
      },
      {
        id: 'stamma',
        title: 'Stämma gitarren',
        icon: '🎚️',
        steps: [
          visa('En gitarr måste stämmas för att låta fint. Be en vuxen om hjälp de första gångerna.', { type: 'guitar', part: 'huvud' }),
          visa('Välj en sträng och spela den. Skruva sakta på stämskruven tills visaren står i mitten.', { type: 'tuner' }),
          visa('Stäm gitarren varje gång innan du spelar. Stämapparaten finns alltid högst upp på stigen.', { type: 'emoji', v: '🎚️' }),
        ],
      },
    ],
  },
  {
    id: 'losa',
    title: 'Lösa strängar',
    blurb: 'Spela utan att trycka',
    color: '#c48a00',
    lessons: [
      {
        id: 'tunna',
        title: 'Tre tunna strängar',
        icon: '🎶',
        steps: [
          visa('Nu spelar vi på de tre tunnaste strängarna: G, B och E. Du behöver bara höger hand.', { type: 'strings', show: [3, 2, 1] }),
          visa('Knäpp med tummen eller pekfingret. En sträng i taget, lugnt och fint.', { type: 'guitar', part: 'ljudhal' }),
          harma('Jag spelar först. Sen härmar du mig!', '3.0 3.0 3.0'),
          harma('Nu B-strängen.', '2.0 2.0 2.0'),
          harma('Och den tunnaste, E.', '1.0 1.0 1.0'),
          harma('Nu byter vi sträng. Lyssna noga och härma!', '3.0 2.0 1.0 2.0 3.0'),
        ],
      },
      {
        id: 'tabb',
        title: 'Läsa tabulatur',
        icon: '📖',
        steps: [
          visa('Det här kallas tabulatur. De sex linjerna är gitarrens sex strängar.', { type: 'tab', notes: '3.0 2.0 1.0' }),
          visa('Den översta linjen är den tunnaste strängen. Den understa är den tjockaste.', { type: 'tab', notes: '1.0 6.0' }),
          visa('En nolla betyder: spela strängen utan att trycka på den. Det kallas lös sträng.', { type: 'tab', notes: '3.0 3.0 2.0 2.0' }),
          visa('Man läser från vänster till höger, precis som i en bok.', { type: 'tab', notes: '3.0 2.0 1.0 2.0 3.0' }),
          toner('Läs tabulaturen och spela!', '3.0 3.0 2.0 2.0 1.0 1.0 2.0'),
          toner('En till!', '1.0 2.0 3.0 2.0 1.0 1.0 1.0'),
        ],
      },
      {
        id: 'takt',
        title: 'Hålla takten',
        icon: '🥁',
        steps: [
          visa('Musik har en puls, som ett hjärta som slår. Det kallas takt.', { type: 'emoji', v: '🥁' }),
          visa('Jag räknar in: ett, två, tre, fyr. Sen spelar du en ton på varje trumslag.', { type: 'tab', notes: '3.0 3.0 3.0 3.0' }),
          lat('Tryck på Med takten och spela med trumman. Fyra slag på varje sträng.', 'taktovning'),
        ],
      },
      {
        id: 'tresma',
        title: 'Tre små strängar',
        icon: '🎵',
        steps: [
          visa('Dags för din första låt! Lyssna på den först, gärna flera gånger. Sjung med om du vill.', { type: 'emoji', v: '👂' }),
          lat('Lyssna först. Spela sen själv, jag väntar på dig.', 'tresma'),
        ],
      },
      {
        id: 'bjornsteg',
        title: 'Björnens steg',
        icon: '🐻',
        steps: [
          visa('Nu de tre tjocka strängarna: E, A och D. De låter mörkt, som en björn!', { type: 'strings', show: [6, 5, 4] }),
          harma('Lyssna och härma.', '6.0 5.0 4.0 5.0 6.0'),
          lat('Här kommer björnen! Lyssna först, spela sen.', 'bjornsteg'),
        ],
      },
    ],
  },
  {
    id: 'finger',
    title: 'Ett finger i taget',
    blurb: 'Vänster hand är med',
    color: '#e5484d',
    lessons: [
      {
        id: 'ettan',
        title: 'Första bandet',
        icon: '☝️',
        steps: [
          visa('Nu ska vänster hand vara med! Halsen är delad i rutor. De kallas band.', { type: 'guitar', part: 'hals' }),
          visa('Tryck pekfingret på den tunnaste strängen, i första bandet. Tryck nära metallpinnen.', { type: 'fret', dots: [{ s: 1, f: 1, finger: 1 }] }),
          visa('Tryck med fingertoppen och håll fingret runt, som en liten bro. Det kan pirra i fingret i början. Det går över!', { type: 'fret', dots: [{ s: 1, f: 1, finger: 1 }] }),
          visa('I tabulaturen står det en etta. Siffran visar vilket band du ska trycka i.', { type: 'tab', notes: '1.0 1.1 1.0 1.1' }),
          harma('Tonen heter F. Lyssna och härma!', '1.1 1.1 1.1'),
          harma('Nu lös sträng och första bandet, varannan gång.', '1.0 1.1 1.0 1.1'),
        ],
      },
      {
        id: 'trean',
        title: 'Tredje bandet',
        icon: '🖖',
        steps: [
          visa('Varje finger har sitt eget band. Pekfingret tar ettan, långfingret tvåan och ringfingret trean.', { type: 'fret', dots: [{ s: 1, f: 1, finger: 1 }, { s: 1, f: 2, finger: 2 }, { s: 1, f: 3, finger: 3 }] }),
          visa('Nu tredje bandet! Använd ringfingret. Det är finger nummer 3.', { type: 'fret', dots: [{ s: 1, f: 3, finger: 3 }] }),
          harma('Tonen heter G. Härma mig!', '1.3 1.3 1.3'),
          harma('Nu går vi uppför trappan: E, F, G.', '1.0 1.1 1.3'),
          toner('Och ner och upp igen. Läs tabulaturen!', '1.3 1.1 1.0 1.1 1.3'),
        ],
      },
      {
        id: 'humlan',
        title: 'Humlan Hugo',
        icon: '🐝',
        steps: [
          visa('Humlan Hugo flyger upp och ner på den tunnaste strängen. Lyssna på låten först!', { type: 'emoji', v: '🐝' }),
          lat('Vi börjar med de två första raderna.', 'humlan', { lines: [0, 2] }),
          lat('Nu hela låten!', 'humlan'),
        ],
      },
      {
        id: 'hstrangen',
        title: 'B-strängen',
        icon: '✌️',
        steps: [
          visa('Samma fingrar, men på sträng 2. Det är B-strängen.', { type: 'fret', dots: [{ s: 2, f: 1, finger: 1 }, { s: 2, f: 3, finger: 3 }] }),
          harma('Tonerna heter B, C och D.', '2.0 2.1 2.3'),
          toner('Ner och upp igen.', '2.3 2.1 2.0 2.1 2.3'),
        ],
      },
      {
        id: 'katten',
        title: 'Katten på trappan',
        icon: '🐱',
        steps: [
          visa('Katten smyger i trappan på B-strängen. Lyssna!', { type: 'emoji', v: '🐱' }),
          lat('Först de två första raderna.', 'katten', { lines: [0, 2] }),
          lat('Nu hela låten!', 'katten'),
        ],
      },
    ],
  },
  {
    id: 'melodier',
    title: 'Melodier',
    blurb: 'Låtar på flera strängar',
    color: '#4457c9',
    lessons: [
      {
        id: 'gstrangen',
        title: 'Tonen A',
        icon: '🪜',
        steps: [
          visa('På G-strängen trycker du långfingret i andra bandet. Tonen heter A.', { type: 'fret', dots: [{ s: 3, f: 2, finger: 2 }] }),
          harma('G och A, varannan gång.', '3.0 3.2 3.0 3.2'),
          harma('Sex toner i rad, över tre strängar. Lyssna noga!', '3.0 3.2 2.0 2.1 2.3 1.0'),
          toner('Och hela vägen ner igen.', '1.0 2.3 2.1 2.0 3.2 3.0'),
        ],
      },
      {
        id: 'blinka1',
        title: 'Blinka, början',
        icon: '⭐',
        steps: [
          visa('Nu lär vi oss Blinka lilla stjärna. Den kan du säkert sjunga redan!', { type: 'emoji', v: '⭐' }),
          lat('Vi börjar med de två första raderna. Lyssna först.', 'blinka', { lines: [0, 2] }),
        ],
      },
      {
        id: 'blinka2',
        title: 'Blinka, hela',
        icon: '🌟',
        steps: [
          lat('Här är mitten av låten. Samma rad två gånger!', 'blinka', { lines: [2, 4] }),
          lat('Nu hela Blinka lilla stjärna!', 'blinka'),
        ],
      },
      {
        id: 'jakob',
        title: 'Broder Jakob',
        icon: '🔔',
        steps: [
          visa('I Broder Jakob finns en ny ton: lös D-sträng. Det är sträng nummer 4.', { type: 'strings', show: [4] }),
          harma('Ding, ding, dong!', '3.0 4.0 3.0'),
          harma('Den här biten går lite fortare. Lyssna!', '2.3 1.0 2.3 2.1 2.0 3.0'),
          lat('Nu hela låten. Ta det lugnt, jag väntar på dig.', 'jakob'),
        ],
      },
    ],
  },
  {
    id: 'ackord',
    title: 'Första ackorden',
    blurb: 'Flera strängar på en gång',
    color: '#8250df',
    lessons: [
      {
        id: 'em',
        title: 'Ditt första ackord',
        icon: '🖐️',
        steps: [
          visa('När flera strängar klingar samtidigt blir det ett ackord.', { type: 'chord', chord: 'Em' }),
          visa('Dra tummen nedåt över de tre tunnaste strängarna. Det ackordet heter E-moll. Man skriver Em.', { type: 'chord', chord: 'Em' }),
          ackord('Slå an Em fyra gånger. Du behöver inte trycka med vänster hand!', 'Em'),
          visa('Ackord använder man när man sjunger. Det kallas att kompa.', { type: 'emoji', v: '🎤' }),
        ],
      },
      {
        id: 'g',
        title: 'Ackordet G',
        icon: '🟢',
        steps: [
          visa('Sätt ringfingret på den tunnaste strängen, i tredje bandet. Slå an tre strängar. Det är G!', { type: 'chord', chord: 'G' }),
          ackord('Slå an G fyra gånger.', 'G'),
          komp('Nu byter vi mellan Em och G. Lyssna först, spela sen med.', byt('Em Em G G Em Em G G')),
        ],
      },
      {
        id: 'draken',
        title: 'Draken Glöd',
        icon: '🐲',
        steps: [
          visa('Nu ska du kompa en hel låt! Lyssna först. Sen spelar du ackorden och sjunger med.', { type: 'emoji', v: '🐲' }),
          komp('Fyra slag på varje ackord. Titta på rutorna så ser du när det byter.', 'draken'),
        ],
      },
      {
        id: 'c',
        title: 'Ackordet C',
        icon: '🔵',
        steps: [
          visa('C tar du med pekfingret på B-strängen, i första bandet.', { type: 'chord', chord: 'C' }),
          ackord('Slå an C fyra gånger.', 'C'),
          komp('Byt mellan G och C. Lyft fingret i god tid!', byt('G G C C G G C C')),
        ],
      },
    ],
  },
  {
    id: 'byta',
    title: 'Byta ackord',
    blurb: 'Kompa en hel visa',
    color: '#f08a24',
    lessons: [
      {
        id: 'g7',
        title: 'C och G7',
        icon: '🔀',
        steps: [
          visa('G7 tar du med pekfingret på den tunnaste strängen, i första bandet.', { type: 'chord', chord: 'G7' }),
          ackord('Slå an G7 fyra gånger.', 'G7'),
          visa('Från C till G7 flyttar du bara pekfingret en sträng. Smart, va?', { type: 'chord', chord: 'C' }),
          komp('Byt mellan C och G7. Lyssna först.', byt('C C G7 G7 C C G7 C')),
        ],
      },
      {
        id: 'bjornkomp',
        title: 'Björnen sover',
        icon: '🐻',
        steps: [
          visa('Björnen sover har bara två ackord: C och G7. Ibland byter det mitt i takten.', { type: 'emoji', v: '🐻' }),
          komp('Lyssna först. Spela sen ackorden och sjung!', 'bjornen'),
        ],
      },
      {
        id: 'bjornmelodi',
        title: 'Björnens melodi',
        icon: '🎼',
        steps: [
          visa('Nu spelar vi melodin till samma låt. Alla toner kan du redan!', { type: 'tab', notes: '2.1 2.1 2.1 1.0' }),
          lat('Början av låten.', 'bjornenTab', { lines: [0, 3] }),
          lat('Nu hela melodin!', 'bjornenTab'),
          visa('Tips! Spela tillsammans med någon. En spelar melodin och en kompar med ackorden.', { type: 'emoji', v: '👫' }),
        ],
      },
    ],
  },
  {
    id: 'kompa',
    title: 'Kompa och sjunga',
    blurb: 'Nya ackord och ner-upp',
    color: '#d6409f',
    lessons: [
      {
        id: 'nerupp',
        title: 'Ner och upp',
        icon: '↕️',
        steps: [
          visa('Hittills har du slagit nedåt. Nu lägger vi till ett slag uppåt!', { type: 'chord', chord: 'Em' }),
          visa('Ner med tummen, upp med pekfingret. Säg högt: ner, ner-upp, ner, ner-upp.', { type: 'emoji', v: '↕️' }),
          komp('Pilarna visar ner och upp. Lyssna först!', byt('Em Em G G Em Em G G', 60, 'D DU D DU')),
        ],
      },
      {
        id: 'd',
        title: 'Ackordet D',
        icon: '🔺',
        steps: [
          visa('D har tre fingrar. De bildar en liten triangel. Slå an fyra strängar, från D-strängen.', { type: 'chord', chord: 'D' }),
          ackord('Ta greppet i lugn och ro. Slå sen an D fyra gånger.', 'D'),
          komp('Byt mellan G och D. Det här är svårt, så vi tar det långsamt.', byt('G G D D G G D G', 54)),
        ],
      },
      {
        id: 'mingitarr',
        title: 'Jag och min gitarr',
        icon: '🎸',
        steps: [
          visa('Här kommer en låt med tre ackord: G, C och D.', { type: 'emoji', v: '🎸' }),
          komp('Lyssna först. Spela sen med och sjung!', 'mingitarr'),
        ],
      },
      {
        id: 'ugglan',
        title: 'Ugglan i natten',
        icon: '🦉',
        steps: [
          visa('Nu ett stort Em, med alla sex strängarna! Två fingrar i andra bandet.', { type: 'chord', chord: 'EmStor' }),
          ackord('Slå an alla strängar fyra gånger.', 'EmStor'),
          visa('Am, A-moll, har tre fingrar. Slå an från A-strängen.', { type: 'chord', chord: 'Am' }),
          ackord('Slå an Am fyra gånger.', 'Am'),
          komp('En lite spöklig låt. Lyssna först!', 'ugglan'),
        ],
      },
    ],
  },
  {
    id: 'konsert',
    title: 'Stora konserten',
    blurb: 'Visa vad du kan',
    color: '#1f9aa8',
    lessons: [
      {
        id: 'regn',
        title: 'Regn-Blinka',
        icon: '🌧️',
        steps: [
          visa('Kan du spela Blinka med dubbla toner? Varje ton spelas två gånger, som regndroppar.', { type: 'tab', notes: '3.0:.5 3.0:.5 3.0:.5 3.0:.5 2.3:.5 2.3:.5 2.3:.5 2.3:.5' }),
          lat('Lyssna först. Regn, regn, regn!', 'blinkaRegn'),
        ],
      },
      {
        id: 'stora',
        title: 'Stora G och C',
        icon: '💪',
        steps: [
          visa('Här är stora G, med alla sex strängarna. Det är svårt, så öva lite varje dag.', { type: 'chord', chord: 'GStor' }),
          ackord('Ta greppet och slå an fyra gånger.', 'GStor'),
          visa('Och här är stora C. Slå an från A-strängen.', { type: 'chord', chord: 'CStor' }),
          ackord('Slå an stora C fyra gånger.', 'CStor'),
        ],
      },
      {
        id: 'konserten',
        title: 'Konserten',
        icon: '🎤',
        diploma: true,
        steps: [
          visa('Nu är det konsert! Bjud in familjen, och glöm inte att buga när du är klar.', { type: 'emoji', v: '🎤' }),
          lat('Första numret: Blinka lilla stjärna.', 'blinka'),
          komp('Andra numret: Björnen sover.', 'bjornen'),
          komp('Sista numret: Jag och min gitarr!', 'mingitarr'),
        ],
      },
    ],
  },
];

export const LESSONS = MODULES.flatMap((m) => m.lessons.map((lesson) => ({ ...lesson, module: m })));

/** En låt för sig, att spela så många gånger man vill. */
export function freeSong(song, module) {
  const { title, kind } = SONGS[song];
  return {
    title,
    module,
    steps: [{ type: kind === 'tab' ? 'lat' : 'komp', song, text: 'Spela så många gånger du vill!' }],
  };
}

/** Låtar som hör till en lektion, i den ordning de dyker upp på stigen. */
export function songsInOrder() {
  const seen = new Map();
  for (const lesson of LESSONS) {
    for (const step of lesson.steps) {
      if ((step.type === 'lat' || step.type === 'komp') && typeof step.song === 'string' && !seen.has(step.song)) {
        seen.set(step.song, lesson.id);
      }
    }
  }
  return [...seen].map(([song, lessonId]) => ({ song, lessonId }));
}
