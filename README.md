# Maniac Forums RPG 3D (Probeszene)

Das Maniac Forums RPG in stilisiertem 3D. Bisher gibt es nur eine Probeszene: die Startseite am Abend mit Brunnen, Anmeldebüro, Newbie und Slapshot. Plan und Grenzen: [PLAN.md](PLAN.md), Quellen: [CREDITS.md](CREDITS.md).

Im Browser spielen: https://popesick.github.io/maniac-rpg-3d/

## Lokal starten

    python3 -m http.server 8033

Dann `http://localhost:8033` öffnen. Am Handy im selben WLAN: `http://<Adresse des PCs>:8033`.

**PC:** WASD/Pfeile laufen, Umschalt rennen, Maus ziehen oder Q/E dreht, Mausrad zoomt, Enter/Leertaste spricht an.
**Handy:** links unten wischen läuft, rechts wischen dreht, zwei Finger zoomen, Knopf spricht an.

Zahnrad: Grafikstufe, Ton, Bildrate, „Tempo messen (20 s)“.

## Tests

Brauchen Google Chrome und einen Ordner mit `playwright-core`:

    PW=~/Projekte/maniac-rpg-32 node test/spiel.mjs pc|handy|quer
    PW=~/Projekte/maniac-rpg-32 node test/tempo.mjs pc|handy 12 niedrig mittel hoch
