# Plan

Stand 26.12.2026: Schritte 1 und 2 sind abgenommen, Schritte 3 bis 5 gebaut. Alle 23 Karten sind begehbar. Offen ist der Abschluss (Schritt 6).

## Was bleibt
Story, Quests, Dialoge, Humor, Kampfwerte und rundenbasierte Regeln kommen unverändert aus maniac-rpg-32. Karten behalten Namen und Feldkoordinaten; dadurch lassen sich die Spielstand-Codes (`MFRPG1:…`) übernehmen. Eigene Speicherschlüssel (`mf3d_`), eigener Offline-Cache (`mf3d-…`). Beide alten Repos werden nur gelesen.

## Schritte
1. **Fundament (fertig):** Regeln, Story und Texte liegen wörtlich in `spiel/` (geprüft mit `werkzeuge/uebernehmen.mjs`). `js/anzeige.js` ersetzt nur, was zeichnet oder abfragt. Spielstand-Import, Menüs, Kartenwechsel, Offline-Cache.
2. **Erster Abschnitt (fertig):** Startseite mit vier Häusern, alle vier von innen, Small Talk-Dschungel, erste Aufträge, Kampf mit Party.
3. **Figuren (fertig):** alle Forenfiguren aus Baukasten, Frisuren, Bärten, Farben, Zubehör.
4. **Welt (fertig):** alle 23 Karten. Jede Gegend hat eigene Farben, Böden und Hindernisse (`THEMA` in `js/karte.js`, `WUCHS` in `js/wald.js`, Bauteile in `js/bausteine.js`), fünf Bossräume und einen Kampfplatz je Gegend.
5. **Gegner (fertig):** alle Gegner, Mods als Mensch und in ihrer zweiten Gestalt (`js/wesen.js`, `js/gegner.js`).
6. **Abschluss:** Story am Stück in 3D spielen, neue Gegenden auf echten Handys testen, Feinschliff nach Rückmeldung.

## Was nicht geht, ehrlich
- **Kein Dragon Age.** Stimmung und Kamera ja; Detailgrad, Mimik, Lippenbewegung und Zwischensequenzen eines großen Studios nein.
- **Gegner sind der größte Brocken.** Für Foren-Witzgegner gibt es keine freien Modelle. Viele werden aus Grundformen gebaut und schlichter aussehen als die Menschen.
- **Figuren ähneln sich im Körperbau.** Die freien Pakete haben wenige Körper und Gesichter. Unterscheidbar werden sie über Haare, Bart, Kleidung, Farben und Zubehör, nicht über Gesichtszüge.
- **Wenige Bewegungen.** Es gibt brauchbare freie Grundbewegungen, aber keine eigene für jeden Spezialangriff. Dort helfen Effekte und Kamera.
- **„Hoch“ ist nichts für den schwachen PC** (8 Bilder/s). Auf einem Apple M5 läuft es mit 60 Bildern/s; eine starke PC-Grafikkarte ist noch nicht getestet.
- **Erst ein echtes Handy gemessen.** Das Pixel 11 Pro schafft „hoch“ mit 60 Bildern/s, aber nur über 20 s. Ältere Handys und längeres Spielen (Wärme) sind offen.
- **Mehr Daten.** Rund 9 MB Modelle und Texturen. Die neuen Gegenden und Gegner entstehen fast ganz im Programm und brauchen kaum zusätzliche Dateien.

## Tempo
Ziel laut Andreas (26.12.2026): 30 Bilder/s auf diesem schwachen Rechner, auf stärkeren entsprechend mehr. Nach oben begrenzt nur der Bildschirm.

„Auto“ wählt nach Grafikkarte: schwach → mittel (Ziel 30), normal → mittel (Ziel 60), stark → hoch (Ziel 60), neueres Handy → mittel, sonst niedrig (Ziel 30). Wird das Ziel verfehlt, sinkt zuerst die Auflösung, beim nächsten Start die Stufe.

Gemessen auf Surface mit i5-4300U / Intel HD 4400, feste Auflösung, Rundfahrt über den Platz, 10 s nach 12 s Aufwärmen (kalt ist der Chip schneller):

| Gerät | Stufe | Auflösung | Bilder/s | schwächste 1 % |
|---|---|---|---|---|
| PC | niedrig | 921×576 | 50 | 30 |
| PC | **mittel (Auto)** | 1296×810 | **34** | 20 |
| PC | hoch | 2160×1350 | 8 | 7 |
| Handy hochkant, simuliert (Pixel 7) | **niedrig (Auto)** | 576×1172 | **59** | 30 |
| Handy quer, simuliert (Pixel 7) | **niedrig (Auto)** | 1380×576 | **47** | 30 |
| **Google Pixel 11 Pro, echt** (PowerVR CXTP-48-1536), hochkant, 20 s, Messung von Andreas | hoch | 1078×1963 | **59,7** | 40 |
| **Laptop mit Apple M5, echt**, Browser auf Metal, 20 s, Messung von Andreas | hoch | 2560×1218 | **60** (vermutlich vom Bildschirm begrenzt) | 56,6 |

### Neue Fassung mit drei Figuren in der Gruppe (26.12.2026, gleicher Rechner, warm)

| Gerät, Stufe | Startseite | Dschungel | Innenraum | Kampf |
|---|---|---|---|---|
| PC, mittel (1296×810) | 38 | 38 | 50 | 37 |
| Handy hochkant, simuliert, niedrig | 58 | 59 | 60 | 52 |

Die Tabelle darüber stammt aus der Probeszene.

### Neue Gegenden (26.12.2026, PC mittel, 1296×810, warm, 5 s je Ort)

| Urwald | Wüste | Friedhof | Sumpf | Off-Topic | Relaunch | Kultur | Bots | Ur-Thread | Politik 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|---|---|
| 39 | 47 | 30 | 41 | 34 | 45 | 47 | 44 | 38 | 60 / 60 / 60 |

Handy hochkant, simuliert, niedrig: Friedhof 59, Kultur 54, Politik 1 und 3 59 bis 60 (Ich-Sicht). Der Friedhof liegt am PC genau am Ziel, ohne Reserve. Kampf im Politik-Forum am PC: 59. Die übrigen Bossräume und Kämpfe in den neuen Gegenden sind nicht gemessen.

## Bewusste Unterschiede zur 32er-Fassung
- Freies Laufen statt Kachelschritte; Zufallskämpfe und Ausgänge zählen weiter nach Kacheln.
- Der Text unter „Steuerung“ und ein Satz zur Steuerung im Politik-Forum sind neu. Alles andere ist wortgleich.
- Das Politik-Forum wird wie in der 32er-Fassung aus der Ich-Sicht gespielt, aber mit freiem Laufen und Umsehen: Pfeile oder W/S gehen, Pfeile links/rechts drehen, A/D seitwärts, Maus oder rechter Daumen sieht sich um. Man sieht die ausgerüstete Waffe in der Hand. Look: düsteres Science-Fiction-Höllen-Verlies mit eigenen, gemalten Texturen (`js/mauern.js`, `js/verlies.js`, `js/waffe.js`), nichts aus anderen Spielen übernommen. Kämpfe zeigen die Gruppe weiter von außen. Drehtüren wirbeln die Kamera herum.
- Schrittgeräusche kommen, wenn in der Bewegung ein Fuß aufsetzt.
- Bei Schildern, Türen und Erzähltexten bleibt das Bild stehen. Nur im Gespräch mit einer Figur fährt die Kamera heran.
- Minikarte oben rechts (Norden oben, 19×19 Felder, am Handy 15×15 und kleiner); Antippen öffnet die große Karte.
- Im Vollbild folgt die Kamera der Maus, weich nachgezogen; Empfindlichkeit in den Optionen und am Zahnrad.
