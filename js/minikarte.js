// Kleine Karte: Norden bleibt oben, der Held ist der Pfeil in der Mitte, der helle Fächer zeigt die Blickrichtung der Kamera. Antippen öffnet die große Karte.
// Grundbild und Farben kommen aus kartenBild (js/anzeige.js), damit beide Karten gleich aussehen.
import { M, X0, Y0 } from './karte.js';
const PUNKT = { npc: ['#f4ead6', .32], save: ['#5f8ee8', .5], chest: ['#e0923c', .36] };
export class Minikarte {
  constructor(cv) { this.cv = cv; this.z = cv.getContext('2d'); this.karte = null; this.grund = null; }
  // x, z = Ort in Metern, w = Laufrichtung, g = Kamerawinkel
  male(x, z, w, g, marken, t) {
    const m = World.m, c = this.cv, d = Math.min(2, devicePixelRatio || 1), k = Math.round(c.clientWidth * d); if (!m || !k) return; if (c.width !== k) c.width = c.height = k;
    const nebel = m.d.fp ? FP.fog() : ''; if (this.karte !== m || this.nebel !== nebel) { this.nebel = nebel; this.karte = m; this.grund = kartenBild(m, 8); }
    const n = k / d < 130 ? 15 : 19, s = k / n, q = this.z, px = x / M + X0, py = z / M + Y0, h = k / 2, X = a => h + (a - px) * s, Y = b => h + (b - py) * s;
    q.fillStyle = m.d.room ? '#15100c' : '#171c12'; q.fillRect(0, 0, k, k); q.imageSmoothingEnabled = false; q.drawImage(this.grund, X(-.5), Y(-.5), m.w * s, m.h * s);
    q.save(); q.translate(h, h); q.rotate(-g); const f = q.createRadialGradient(0, 0, 0, 0, 0, s * 6); f.addColorStop(0, 'rgba(255,232,180,.42)'); f.addColorStop(1, 'rgba(255,232,180,0)'); q.fillStyle = f; q.beginPath(); q.moveTo(0, 0); q.arc(0, 0, s * 6, -Math.PI / 2 - .5, -Math.PI / 2 + .5); q.fill(); q.restore();
    const punkt = (a, b, r, farbe) => { q.fillStyle = '#0c0805'; q.beginPath(); q.arc(a, b, r + d, 0, 7); q.fill(); q.fillStyle = farbe; q.beginPath(); q.arc(a, b, r, 0, 7); q.fill(); };
    for (const e of World.ents) { if (!gesehen(e)) continue; const p = e.k === 'link' ? [linkOpen(e) === true ? '#7fc6d8' : '#c8503c', .45] : e.k === 'chest' && S.f['t_' + m.id + e.id] ? null : PUNKT[e.k]; if (p) punkt(X(e.x), Y(e.y), p[1] * s, p[0]); }
    // Ziele außerhalb des Ausschnitts bleiben am Rand stehen
    const rand = h - s * .8, puls = 1 + Math.sin(t * 5) * .14; for (const o of [...marken].reverse()) { let a = X(o.e.x) - h, b = Y(o.e.y) - h; const v = Math.max(1, Math.abs(a) / rand, Math.abs(b) / rand); punkt(h + a / v, h + b / v, s * .55 * puls, o.main ? '#ffcf5a' : '#d987c8'); }
    q.save(); q.translate(h, h); q.rotate(Math.PI - w); const r = Math.max(s, 7 * d); q.beginPath(); q.moveTo(0, -r); q.lineTo(r * .72, r * .82); q.lineTo(0, r * .4); q.lineTo(-r * .72, r * .82); q.closePath(); q.lineJoin = 'round'; q.lineWidth = 2.5 * d; q.strokeStyle = '#7a1c10'; q.stroke(); q.fillStyle = '#fff'; q.fill(); q.restore();
    q.font = `bold ${11 * d}px serif`; q.textAlign = 'center'; q.textBaseline = 'top'; q.lineWidth = 3 * d; q.strokeStyle = '#0c0805'; q.fillStyle = '#ffe2a0'; q.strokeText('N', h, 3 * d); q.fillText('N', h, 3 * d);
  }
}
