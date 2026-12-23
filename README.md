# Lär dig gitarr

En svensk gitarrskola för barn 6–10 år. Barnet följer en stig av korta lektioner
tillsammans med plektrumet Pling och lär sig enkel tabulatur, ackord och låtar.

Appen är en ren webbapp utan byggsteg. Den fungerar på surfplatta, mobil och dator
och kan läggas på hemskärmen.

## Upplägg

Varje lektion tar 5–8 minuter och följer samma mönster: **titta**, **prova**, **spela**, **fira**.
Upplägget lånar från Suzukimetoden: lyssna först, härma, ett litet steg i taget och
kom ofta tillbaka till gamla låtar.

| Del | Innehåll | Låtar |
|-----|----------|-------|
| 1 Hej gitarren! | Gitarrens delar, sitta och hålla, strängarnas namn, stämma | |
| 2 Lösa strängar | Knäppa en sträng i taget, läsa tabulatur med nollor, hålla takten | Tre små strängar, Björnens steg |
| 3 Ett finger i taget | Band 1 och 3 på E- och B-strängen | Humlan Hugo, Katten på trappan |
| 4 Melodier | Tonen A, byta sträng mitt i en melodi | Blinka lilla stjärna, Broder Jakob |
| 5 Första ackorden | Em, G och C med högst ett finger | Draken Glöd |
| 6 Byta ackord | G7, byta i takt, melodi och komp till samma visa | Björnen sover |
| 7 Kompa och sjunga | Ner-upp, D, stora Em och Am | Jag och min gitarr, Ugglan i natten |
| 8 Stora konserten | Rytmvariation, stora G och C, konsert med diplom | Regn-Blinka |

Anpassat för små händer och en 1/2-gitarr med nylonsträngar: melodierna håller sig
till band 0–3 med ett finger per band (en hand bredvid greppbrädan visar vilket), och de första ackorden använder bara de tre tunnaste strängarna.

## Så lyssnar appen

Med mikrofonen påslagen hör appen om rätt ton spelas. Ljudet analyseras i
webbläsaren och skickas ingenstans.

- **Toner och melodier:** appen väntar på varje ton ("Spela själv") eller räknar
  träffar när trumman håller tempot ("Med takten").
- **Ackord:** appen räknar anslagen men bedömer inte greppet. Barnet säger själv
  hur det gick.
- **Utan mikrofon** fungerar allt ändå: barnet trycker på en knapp efter att ha spelat.

Låtar och spela med-övningar kan spelas i 60, 80 eller 100 % av tempot. De börjar alltid på 100 %.

När en låt är slut kan barnet trycka på **Spela igen**. Låtarna i en avklarad lektion
går också att spela direkt från firaskärmen, och alla upplåsta låtar finns under **Låtar**.

Mikrofonen kräver att sidan visas över `https` (eller `localhost`).

## Köra lokalt

```
npm start        # http://localhost:8080
npm test         # tonlyssning och innehåll
```

Det behövs inga beroenden, bara Node 20 eller senare.

## Så är koden ordnad

```
index.html, css/app.css   sidan och utseendet
js/content/               lektioner, låtar och ackord – här ändrar man innehåll
js/steps/                 de sex stegtyperna (visa, peka, toner, ackord, lat, komp)
js/screens/               start, stigen, lektion, låtar, stämapparat, för vuxna
js/ui/                    tabulatur, greppbräda, hand, gitarrbild, Pling
js/audio/                 tonlyssning (pitch, tracker, mic), gitarrljud (ks, synth), uppläsning
tests/                    körs med npm test
```

### Lägga till en låt

Låtar finns i `js/content/songs.js`. En melodi skrivs som `sträng.band`, med längd
efter kolon om tonen inte är ett slag:

```js
{ n: '3.0 3.0 2.3 2.3 1.0 1.0 2.3:2', l: 'Blin- ka lil- la stjär- na där,' }
```

Lägg sedan in låten i en lektion i `js/content/lessons.js`. `npm test` säger till om
en stavelse saknar ton, om en takt inte går jämnt upp eller om låten använder en
ton eller ett ackord som inte har lärts ut tidigare på stigen.

## Låtarna

Blinka lilla stjärna, Broder Jakob och Björnen sover är traditionella visor.
Övriga låtar är skrivna för appen.
