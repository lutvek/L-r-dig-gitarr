// Låtarna. Antingen traditionella visor (fria att använda) eller egna, påhittade.
//
// kind 'tab':  lines = [{ n: toner, l: stavelser }]  – en stavelse per ton.
// kind 'komp': bars  = [{ c: ackord, l: text, m: melodi }] – fyra slag per takt.
//              c: 'C' gäller hela takten, 'C G7' byter mitt i.
// Tonformatet beskrivs i music.js (parseNotes).
import { parseNotes } from '../music.js';

export const SONGS = {
  taktovning: {
    title: 'Taktövning',
    kind: 'tab',
    bpm: 66,
    exercise: true,
    lines: [{ n: '3.0 3.0 3.0 3.0' }, { n: '2.0 2.0 2.0 2.0' }, { n: '1.0 1.0 1.0 1.0' }, { n: '2.0 2.0 2.0 2.0' }],
  },
  tresma: {
    title: 'Tre små strängar',
    by: 'Egen låt',
    kind: 'tab',
    bpm: 80,
    lines: [
      { n: '3.0 3.0 2.0 2.0 1.0 1.0 2.0:2', l: 'Tre små sträng- ar sjung- er glatt,' },
      { n: '1.0 1.0 2.0 2.0 3.0 3.0 3.0:2', l: 'he- la da- gen, he- la natt.' },
    ],
  },
  bjornsteg: {
    title: 'Björnens steg',
    by: 'Egen låt',
    kind: 'tab',
    bpm: 72,
    lines: [
      { n: '6.0 6.0 5.0 5.0 4.0 4.0 5.0:2', l: 'Tung- a steg i sko- gen går,' },
      { n: '4.0 4.0 5.0 5.0 6.0 6.0 6.0:2', l: 'björ- nen le- tar bär i år.' },
    ],
  },
  humlan: {
    title: 'Humlan Hugo',
    by: 'Egen låt',
    kind: 'tab',
    bpm: 80,
    lines: [
      { n: '1.0 1.0 1.1 1.1 1.3 1.3 1.3:2', l: 'Hum- lan Hu- go fly- ger upp,' },
      { n: '1.3 1.3 1.1 1.1 1.0 1.0 1.0:2', l: 'hum- lan Hu- go fly- ger ner.' },
      { n: '1.0 1.3 1.0 1.3 1.1 1.1 1.1:2', l: 'Surr, surr, surr, surr, vil- ken fart,' },
      { n: '1.3 1.3 1.1 1.1 1.0 1.0 1.0:2', l: 'nu är Hu- go hem- ma snart.' },
    ],
  },
  katten: {
    title: 'Katten på trappan',
    by: 'Egen låt',
    kind: 'tab',
    bpm: 80,
    lines: [
      { n: '2.0 2.0 2.1 2.1 2.3 2.3 2.3:2', l: 'Kat- ten går i trap- pan upp,' },
      { n: '2.3 2.3 2.1 2.1 2.0 2.1 2.3:2', l: 'tas- sar tyst med mju- ka skutt.' },
      { n: '2.3 2.3 2.3 2.1 2.1 2.1 2.0:2', l: 'Högst där up- pe stan- nar den,' },
      { n: '2.3 2.1 2.0 2.1 2.3 2.1 2.0:2', l: 'hop- par se- dan ner i- gen.' },
    ],
  },
  blinka: {
    title: 'Blinka lilla stjärna',
    by: 'Traditionell',
    kind: 'tab',
    bpm: 80,
    lines: [
      { n: '3.0 3.0 2.3 2.3 1.0 1.0 2.3:2', l: 'Blin- ka lil- la stjär- na där,' },
      { n: '2.1 2.1 2.0 2.0 3.2 3.2 3.0:2', l: 'hur jag und- rar vad du är.' },
      { n: '2.3 2.3 2.1 2.1 2.0 2.0 3.2:2', l: 'Fjär- ran lock- ar du min syn,' },
      { n: '2.3 2.3 2.1 2.1 2.0 2.0 3.2:2', l: 'lik en di- a- mant i skyn.' },
      { n: '3.0 3.0 2.3 2.3 1.0 1.0 2.3:2', l: 'Blin- ka lil- la stjär- na där,' },
      { n: '2.1 2.1 2.0 2.0 3.2 3.2 3.0:2', l: 'hur jag und- rar vad du är.' },
    ],
  },
  jakob: {
    title: 'Broder Jakob',
    by: 'Traditionell',
    kind: 'tab',
    bpm: 84,
    lines: [
      { n: '3.0 3.2 2.0 3.0', l: 'Bro- der Ja- kob,' },
      { n: '3.0 3.2 2.0 3.0', l: 'bro- der Ja- kob,' },
      { n: '2.0 2.1 2.3:2', l: 'so- ver du?' },
      { n: '2.0 2.1 2.3:2', l: 'So- ver du?' },
      { n: '2.3:.5 1.0:.5 2.3:.5 2.1:.5 2.0 3.0', l: 'Hör du in- te klock- an?' },
      { n: '2.3:.5 1.0:.5 2.3:.5 2.1:.5 2.0 3.0', l: 'Hör du in- te klock- an?' },
      { n: '3.0 4.0 3.0:2', l: 'Ding, ding, dong!' },
      { n: '3.0 4.0 3.0:2', l: 'Ding, ding, dong!' },
    ],
  },
  bjornenTab: {
    title: 'Björnen sover (melodi)',
    by: 'Traditionell',
    kind: 'tab',
    bpm: 84,
    lines: [
      { n: '2.1 2.1 2.1 1.0', l: 'Björ- nen so- ver,' },
      { n: '2.3 2.3 2.3 1.1', l: 'björ- nen so- ver' },
      { n: '1.0 1.0 2.3 2.3 2.1:4', l: 'i sitt lug- na bo.' },
      { n: '1.0 1.0 1.0 1.0 1.3:2 1.1:2', l: 'Han är in- te far- lig,' },
      { n: '2.3 2.3 2.3 2.3 1.1:2 1.0:2', l: 'ba- ra man är var- lig.' },
      { n: '2.1 2.1 2.1 1.0', l: 'Men man kan dock,' },
      { n: '2.3 2.3 2.3 1.1', l: 'men man kan dock' },
      { n: '1.0 1.0 2.3 2.3 2.1:4', l: 'ho- nom ald- rig tro.' },
    ],
  },

  draken: {
    title: 'Draken Glöd',
    by: 'Egen låt',
    kind: 'komp',
    bpm: 76,
    bars: [
      { c: 'Em', l: 'Draken Glöd i', m: 'E4 E4 G4 G4' },
      { c: 'Em', l: 'berget bor,', m: 'B4 B4 G4:2' },
      { c: 'G', l: 'sprutar eld och', m: 'G4 G4 B4 B4' },
      { c: 'G', l: 'är så stor.', m: 'D5 D5 B4:2' },
      { c: 'Em', l: 'Men när månen', m: 'E4 E4 G4 G4' },
      { c: 'Em', l: 'tittar fram', m: 'B4 B4 G4:2' },
      { c: 'G', l: 'sover Glöd som', m: 'A4 A4 G4 G4' },
      { c: 'Em', l: 'små, små lamm.', m: 'F#4 F#4 E4:2' },
    ],
  },
  bjornen: {
    title: 'Björnen sover',
    by: 'Traditionell',
    kind: 'komp',
    bpm: 80,
    bars: [
      { c: 'C', l: 'Björnen sover,', m: '2.1 2.1 2.1 1.0' },
      { c: 'G7', l: 'björnen sover', m: '2.3 2.3 2.3 1.1' },
      { c: 'C G7', l: 'i sitt lugna', m: '1.0 1.0 2.3 2.3' },
      { c: 'C', l: 'bo.', m: '2.1:4' },
      { c: 'C', l: 'Han är inte', m: '1.0 1.0 1.0 1.0' },
      { c: 'C G7', l: 'farlig,', m: '1.3:2 1.1:2' },
      { c: 'G7', l: 'bara man är', m: '2.3 2.3 2.3 2.3' },
      { c: 'G7 C', l: 'varlig.', m: '1.1:2 1.0:2' },
      { c: 'C', l: 'Men man kan dock,', m: '2.1 2.1 2.1 1.0' },
      { c: 'G7', l: 'men man kan dock', m: '2.3 2.3 2.3 1.1' },
      { c: 'C G7', l: 'honom aldrig', m: '1.0 1.0 2.3 2.3' },
      { c: 'C', l: 'tro.', m: '2.1:4' },
    ],
  },
  mingitarr: {
    title: 'Jag och min gitarr',
    by: 'Egen låt',
    kind: 'komp',
    bpm: 84,
    bars: [
      { c: 'G', l: 'Jag och min gi-', m: 'G4 G4 B4 B4' },
      { c: 'G', l: 'tarr är bäst,', m: 'D5 D5 B4:2' },
      { c: 'C', l: 'varje dag så', m: 'C5 C5 E5 E5' },
      { c: 'G', l: 'har vi fest.', m: 'D5 D5 B4:2' },
      { c: 'D', l: 'Sex små strängar,', m: 'D5 D5 A4 A4' },
      { c: 'G', l: 'händer två,', m: 'B4 B4 G4:2' },
      { c: 'C', l: 'lyssna nu, nu', m: 'E5 E5 C5 C5' },
      { c: 'D G', l: 'kör vi så!', m: 'A4 A4 G4:2' },
    ],
  },
  ugglan: {
    title: 'Ugglan i natten',
    by: 'Egen låt',
    kind: 'komp',
    bpm: 72,
    bars: [
      { c: 'EmStor', l: 'Ugglan flyger', m: 'E4 E4 G4 G4' },
      { c: 'EmStor', l: 'ut i natt,', m: 'B4 B4 G4:2' },
      { c: 'Am', l: 'tyst på vingar,', m: 'A4 A4 C5 C5' },
      { c: 'Am', l: 'mjuk som katt.', m: 'E5 E5 C5:2' },
      { c: 'EmStor', l: 'Ho, ho, ho, hörs', m: 'B4 B4 B4 G4' },
      { c: 'EmStor', l: 'ugglans sång,', m: 'G4 F#4 E4:2' },
      { c: 'Am', l: 'hela natten,', m: 'A4 A4 C5 C5' },
      { c: 'EmStor', l: 'mörk och lång.', m: 'B4 G4 E4:2' },
    ],
  },
};

// Regn-Blinka: varje ton två gånger, dubbelt så snabbt. En rytmvariation i Suzuki-anda.
SONGS.blinkaRegn = {
  title: 'Regn-Blinka',
  by: 'Traditionell, med dubbla toner',
  kind: 'tab',
  bpm: 66,
  lines: SONGS.blinka.lines.map(({ n, l }) => {
    const words = l.split(/\s+/);
    const out = [];
    const text = [];
    n.split(/\s+/).forEach((token, i) => {
      const [head, dur = '1'] = token.split(':');
      const half = Number(dur) / 2;
      out.push(`${head}:${half}`, `${head}:${half}`);
      text.push(words[i], '·');
    });
    return { n: out.join(' '), l: text.join(' ') };
  }),
};

/** Tonerna i en tab-låt (eller några av raderna), med stavelser och slag. */
export function tabNotes(song, lines) {
  const picked = lines ? song.lines.slice(lines[0], lines[1]) : song.lines;
  const notes = [];
  let beat = 0;
  for (const line of picked) {
    const parsed = parseNotes(line.n, beat);
    const words = line.l ? line.l.split(/\s+/) : [];
    parsed.notes.forEach((note, i) => {
      note.l = words[i] === '·' ? '' : words[i] || '';
      notes.push(note);
    });
    // Varje rad fylls ut till hela takter, så att nästa rad börjar på ettan.
    beat += Math.ceil(parsed.total / 4 - 1e-9) * 4;
  }
  return { notes, total: beat };
}

/** Takterna i en komp-låt: ackord per slag, text och melodi. */
export function kompBars(song) {
  return song.bars.map((bar, i) => {
    const names = bar.c.split(/\s+/);
    const chords = names.length === 1 ? Array(4).fill(names[0]) : [names[0], names[0], names[1], names[1]];
    const melody = bar.m ? parseNotes(bar.m, i * 4) : { notes: [], total: 4 };
    return { chords, names, lyric: bar.l || '', melody: melody.notes, beats: melody.total };
  });
}
