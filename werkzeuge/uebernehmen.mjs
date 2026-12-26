// Übernimmt Regeln, Story, Karten und Texte aus maniac-rpg-32 wörtlich nach spiel/. Das alte Projekt wird nur gelesen.
// node werkzeuge/uebernehmen.mjs <Ordner maniac-rpg-32> [pruefen]   (pruefen: nur vergleichen, nichts schreiben)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const [alt, nur] = process.argv.slice(2), ziel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../spiel');
if (!alt) throw Error('Ordner von maniac-rpg-32 angeben');
export const DATEIEN = ['core', 'art', 'data', 'world', 'dungeon', 'battle', 'npcs', 'story', 'maps', 'politik', 'main'];
// Einzige Abweichungen vom Original: [Datei, alt, neu, wie oft]
const TAUSCH = [['main', "'mf32_'", "'mf3d_'", 2]]; // eigene Speicher-Schlüssel
let schlecht = 0;
for (const n of DATEIEN) {
  let t = fs.readFileSync(path.join(alt, 'js', n + '.js'), 'utf8');
  for (const [d, a, b, z] of TAUSCH) if (d === n) { const l = t.split(a); if (l.length - 1 !== z) throw Error(`${n}: ${a} ${l.length - 1}-mal statt ${z}-mal gefunden`); t = l.join(b); }
  const p = path.join(ziel, n + '.js');
  if (nur) { if (fs.readFileSync(p, 'utf8') !== t) { schlecht++; console.log('WEICHT AB', n); } } else { fs.writeFileSync(p, t); console.log(n.padEnd(8), t.length); }
}
if (nur) { console.log(schlecht ? schlecht + ' Dateien weichen ab' : DATEIEN.length + ' Dateien wortgleich mit maniac-rpg-32 (bis auf die Speicher-Schlüssel)'); process.exitCode = schlecht ? 1 : 0; }
