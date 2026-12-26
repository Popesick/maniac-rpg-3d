// Grafikstufen und Messung. Eigene Speicher-Schlüssel (mf3d_), damit sich die drei Spiele nicht stören.
export const speicher = { get(k) { try { return localStorage.getItem('mf3d_' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('mf3d_' + k, v); } catch { /* gesperrt */ } } };
export const HANDY = matchMedia('(pointer:coarse)').matches;
// zeilen: Obergrenze der gerechneten Bildhöhe (kurze Seite am Handy), physik: Material mit Glanz, lampen: echte Lichter der Fackeln
export const STUFEN = {
  niedrig: { zeilen: 576, physik: false, normalen: false, schatten: 2048, sicht: 38, lampen: 0, gras: 1500, nebelfetzen: 0, funken: .5, glatt: false, baeume: .7 },
  mittel: { zeilen: 810, physik: false, normalen: true, schatten: 4096, sicht: 42, lampen: 0, gras: 4000, nebelfetzen: 0, funken: 1, glatt: false, baeume: 1 },
  hoch: { zeilen: 1440, physik: true, normalen: true, schatten: 4096, sicht: 55, lampen: 4, gras: 9000, nebelfetzen: 7, funken: 1.5, glatt: true, baeume: 1 }
};
const url = new URLSearchParams(location.search);
export const wahl = url.get('stufe') || speicher.get('stufe') || 'auto';
export const FEST = url.has('fest'); // feste Auflösung, für Messungen
if (url.has('mit')) for (const s of Object.values(STUFEN)) Object.assign(s, JSON.parse(url.get('mit'))); // nur für Tests: einzelne Werte überschreiben
// Auto: Die Grafikkarte bestimmt Startstufe und Zielbildrate. Das Ziel ist eine Untergrenze, nach oben begrenzt nur der Bildschirm.
const karte = () => { try { const g = document.createElement('canvas').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'), n = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); g.getExtension('WEBGL_lose_context')?.loseContext(); return n; } catch { return ''; } };
export const staerke = n => !n || /Intel.*HD Graphics|SwiftShader|llvmpipe/i.test(n) ? 'schwach' : /GeForce (RTX|GTX 1[06])|Radeon.* RX|Arc.* [AB]\d|Apple M\d/i.test(n) ? 'stark' : 'normal';
// Neuere Handys schaffen mehr; mittel statt hoch schont Akku und Wärme
export const handyStark = n => /PowerVR [CD]-Series|Adreno.* [78]\d\d|Immortalis|Mali-G7[1-9]\d|Apple GPU/i.test(n);
const kraft = HANDY ? handyStark(karte()) ? 'handyStark' : 'handy' : staerke(karte()), REIHE = ['niedrig', 'mittel', 'hoch'], gemerkt = speicher.get('grafik_auto');
export const name = STUFEN[wahl] ? wahl : STUFEN[gemerkt] ? gemerkt : { handy: 'niedrig', handyStark: 'mittel', schwach: 'mittel', normal: 'mittel', stark: 'hoch' }[kraft];
export const stufe = STUFEN[name];
export const ziel = HANDY || kraft === 'schwach' ? 30 : 60;

// Bildzeiten sammeln; passt die Auflösung an, wenn das Ziel verfehlt wird
export class Takt {
  constructor(setze) { this.setze = setze; this.f = 1; this.z = []; this.t = 0; this.anzeige = 0; this.fps = 0; this.mess = null; this.ruhe = 90; }
  bild(dt) {
    this.z.push(dt); this.t += dt; if (this.mess) this.mess.push(dt);
    if (this.t < 1000) return false;
    const s = [...this.z].sort((a, b) => a - b), n = s.length; this.fps = 1000 * n / this.t; this.p95 = s[Math.floor(n * .95)]; this.z = []; this.t = 0;
    if (!FEST && !document.hidden && (this.ruhe -= n) < 0) {
      if (this.fps < ziel * .93 && this.f > .6) { this.f = Math.max(.6, this.f - .1); this.setze(this.f); this.ruhe = ziel; this.eng = (this.eng || 0) + 1; if (wahl === 'auto' && name !== 'niedrig' && this.f < .75) speicher.set('grafik_auto', REIHE[REIHE.indexOf(name) - 1]); }
      else if (this.fps > ziel * .985 && this.f < 1 && (this.gut = (this.gut || 0) + 1) > 6 + 6 * (this.eng || 0)) { this.gut = 0; this.f = Math.min(1, this.f + .1); this.setze(this.f); this.ruhe = ziel; }
    }
    return true;
  }
  messen(ms) { return new Promise(r => { this.mess = []; setTimeout(() => { const s = this.mess.sort((a, b) => a - b), n = s.length, sum = s.reduce((a, b) => a + b, 0), lang = s.slice(Math.floor(n * .99)); this.mess = null; r({ fps: +(1000 * n / sum).toFixed(1), mitte: +s[n >> 1].toFixed(1), p95: +s[Math.floor(n * .95)].toFixed(1), einProzent: +(1000 * lang.length / lang.reduce((a, b) => a + b, 0)).toFixed(1), laengstes: +s[n - 1].toFixed(1), bilder: n }); }, ms); }); }
}
