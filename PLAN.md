# Plan

Stand 26.12.2026: Probeszene fertig, über den Rest ist noch nicht entschieden.

## Was bleibt
Story, Quests, Dialoge, Humor, Kampfwerte und rundenbasierte Regeln kommen unverändert aus maniac-rpg-32. Karten behalten Namen und Feldkoordinaten; dadurch lassen sich die Spielstand-Codes (`MFRPG1:…`) übernehmen. Eigene Speicherschlüssel (`mf3d_`), später eigener Offline-Cache (`mf3d-…`). Beide alten Repos werden nur gelesen.

## Schritte (nach Freigabe)
1. **Fundament:** Regeln und Story aus dem alten Code übernehmen, Spielstand-Import, Menüs, Kartenwechsel. Der Kampfcode mischt Regeln und Zeichnen und muss dafür getrennt werden.
2. **Erster Abschnitt komplett:** Startseite mit allen Häusern, Anmeldebüro, erste Quest, erster Kampf mit Party. Danach wieder Abnahme.
3. **Figuren:** 36 Forenfiguren aus Baukasten, Frisuren, Bärten, Farben, Zubehör.
4. **Welt:** die übrigen der 23 Karten, gebaut aus wenigen Bausätzen (Dorf, Wald, Verlies, Forum).
5. **Gegner:** 53 Gegner aus 31 Grundformen, 7 Mod-Bosse, 9 Großformen.
6. **Abschluss:** Offline-Cache, Durchspieltest, Test auf echten Handys. Veröffentlichung nur auf ausdrückliche Ansage.

## Was nicht geht, ehrlich
- **Kein Dragon Age.** Stimmung und Kamera ja; Detailgrad, Mimik, Lippenbewegung und Zwischensequenzen eines großen Studios nein.
- **Gegner sind der größte Brocken.** Für Foren-Witzgegner gibt es keine freien Modelle. Viele werden aus Grundformen gebaut und schlichter aussehen als die Menschen.
- **Figuren ähneln sich im Körperbau.** Die freien Pakete haben wenige Körper und Gesichter. Unterscheidbar werden sie über Haare, Bart, Kleidung, Farben und Zubehör, nicht über Gesichtszüge.
- **Wenige Bewegungen.** Es gibt brauchbare freie Grundbewegungen, aber keine eigene für jeden Spezialangriff. Dort helfen Effekte und Kamera.
- **„Hoch“ ist nichts für den Laptop** (8 Bilder/s) und auf einer starken Grafikkarte noch nicht getestet.
- **Erst ein echtes Handy gemessen.** Das Pixel 11 Pro schafft „hoch“ mit 60 Bildern/s, aber nur über 20 s. Ältere Handys und längeres Spielen (Wärme) sind offen.
- **Mehr Daten.** Die Probeszene hat rund 5 MB Modelle und Texturen, das ganze Spiel grob geschätzt 30 bis 60 MB.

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

## Abweichungen in der Probeszene
Slapshot steht im Original in der Arena, hier auf der Startseite. Statt der drei weiteren Häuser steht Wald. Die Tür des Anmeldebüros ist zu, der Satz dazu ist neu; alle anderen Texte stammen aus dem Original.
