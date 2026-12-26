# Maniac Forums RPG 3D

Das Maniac Forums RPG in stilisiertem 3D. Spielbar ist der erste Abschnitt: Anmeldung, Startseite mit vier Häusern samt Innenräumen, Small Talk-Dschungel und Kämpfe mit Party. Spielstand-Codes aus Maniac Forums RPG 32 lassen sich importieren. Plan und Grenzen: [PLAN.md](PLAN.md), Quellen: [CREDITS.md](CREDITS.md).

Im Browser spielen: https://popesick.github.io/maniac-rpg-3d/

## Lokal starten

    python3 -m http.server 8033

Dann `http://localhost:8033` öffnen. Am Handy im selben WLAN: `http://<Adresse des PCs>:8033`.

**PC:** WASD/Pfeile laufen, Umschalt rennen, Maus ziehen oder Komma/Punkt dreht, im Vollbild (F) folgt die Kamera der Maus, Mausrad zoomt, Enter/Leertaste/E spricht an, X/Esc Menü, M Karte, Q Quests.
**Handy:** links unten wischen läuft, rechts wischen dreht, zwei Finger zoomen, Knopf spricht an, oben Menü, Karte, Quests.

Zahnrad: Grafikstufe, Bildrate, Kamera-Empfindlichkeit, „Tempo messen (20 s)“.

## Tests

Brauchen Google Chrome und einen Ordner mit `playwright-core`:

    export PW=~/Projekte/maniac-rpg-32 ALT=~/Projekte/maniac-rpg-32
    node test/spiel.mjs pc|handy|quer 1|2      # echte Eingaben, zwei unabhängige Teile
    node test/alles.mjs                        # Import, Karten, Ränder, Offline-Liste
    node test/maus.mjs                         # Mausblick im Vollbild, Minikarte
    node test/durchspielen.mjs haupt|alles     # Story und Regeln automatisch, ohne 3D
    node test/tempo.mjs pc|handy 10 mittel     # allein laufen lassen
    node werkzeuge/uebernehmen.mjs $ALT pruefen
