// Karten kommen unverändert aus dem Spiel (buildMap in spiel/world.js) und werden hier in Meter umgerechnet. Kachel (24,20) liegt im Ursprung, bei jeder Karte.
export const M = 1.5, X0 = 24, Y0 = 20;
export const wx = tx => (tx - X0) * M, wz = ty => (ty - Y0) * M, tx = x => Math.round(x / M + X0), ty = z => Math.round(z / M + Y0);
const h2 = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export const rausch = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (h2(X, Y) * (1 - u) + h2(X + 1, Y) * u) * (1 - v) + (h2(X, Y + 1) * (1 - u) + h2(X + 1, Y + 1) * u) * v; };
export const zufall = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// Stimmung je Gegend: Dunst, Himmelslicht (oben, unten, Stärke), Sonne, Farben von Boden und Weg
export const THEMA = {
  start: { dunst: 0x453c42, dicht: .0215, oben: 0x8f9ccc, unten: 0x6a4c38, hell: 2.3, sonne: 0xffa05a, kraft: 4.4, gras: [.5, .6, .4], erde: [.74, .68, .62], weg: [.8, .8, .82], wegbild: 'pflaster', kraut: [.17, .19, .07], staub: 90, laub: 26 },
  dschungel: { dunst: 0x2c3a30, dicht: .026, oben: 0x86b0a0, unten: 0x4a4a2c, hell: 3, sonne: 0xffb468, kraft: 5, gras: [.34, .56, .3], erde: [.6, .62, .42], weg: [1.12, .92, .66], wegbild: 'erde', kraut: [.1, .2, .06], staub: 150, laub: 40, gruen: 1 },
  raum: { dunst: 0x1c120c, dicht: .006, oben: 0xb8b0b4, unten: 0x6a5a50, hell: 2.7, sonne: 0xffc894, kraft: 2.7, staub: 60, laub: 0 }
};
// Modelle für die Häuser der Startseite, in der Reihenfolge der Karte. x, z = Mitte; Front zeigt nach +z auf Höhe der Türkachel. fenster: leuchtende Stellen [x, y, z, Größe]
const HAUS = [{ n: 'haus', bx: 5.35, bz: 3.35, f: [[-2, 1.9, 3.45, 2.6], [2, 1.9, 3.45, 2.6], [-2, 4.8, 3.45, 2.3], [2, 4.8, 3.45, 2.3], [5.4, 4.8, 0, 2.3], [5.4, 1.9, 0, 1.6]] }, { n: 'laden', bx: 5.35, bz: 3.35, f: [[-2, 1.9, 3.45, 2.6], [2, 1.9, 3.45, 2.6], [-2, 4.8, 3.45, 2.3], [2, 4.8, 3.45, 2.3], [-5.4, 4.8, 0, 2.3]] }, { n: 'gasthaus', bx: 6.35, bz: 3.35, dx: 0, f: [[-3, 1.9, 3.45, 2.6], [-1, 1.9, 3.45, 2.4], [3, 1.9, 3.45, 2.6], [-3, 4.8, 3.45, 2.3], [3, 4.8, 3.45, 2.3], [6.4, 4.8, 0, 2.3]] }, { n: 'turm', bx: 3.35, bz: 3.35, f: [[-2, 4.8, 3.45, 1.7], [2, 4.8, 3.45, 1.7], [0, 7.8, 3.45, 1.7], [0, 10.8, 3.45, 2.3], [3.45, 10.8, 0, 2.3], [-3.45, 10.8, 0, 2.3]] }];
export class Karte {
  constructor(m) {
    this.id = m.id; this.w = m.w; this.h = m.h; this.d = m.d; this.boden = m.g; this.hindernis = m.o.slice(); this.deko = m.dc; this.ents = m.ents; this.raum = !!m.d.room; this.thema = THEMA[this.raum ? 'raum' : m.thema || m.id] || THEMA.start;
    this.haeuser = (m.d.houses || []).map((h, i) => ({ ...HAUS[i], x: wx(h.x + (h.w - 1) / 2), z: wz(h.y + h.h - 1) - 3, tx: wx(h.x + h.door) })); if (!this.raum) for (const h of m.d.houses || []) for (let y = 0; y < h.h; y++) for (let x = 0; x < h.w; x++) this.hindernis[(h.y + y) * this.w + h.x + x] = 'haus';
    const b = m.ents.find(e => e.art === 'brunnen'); this.brunnen = b ? { x: wx(b.x), z: wz(b.y - .5), r: 2.35 } : null;
    this.feuer = this.raum ? [] : this.fackeln(m); this.fest = [...(b ? [{ ...this.brunnen, r: 2.7 }] : []), ...this.feuer.map(([x, z]) => ({ x, z, r: .32 }))]; this.rund = this.fest; const weg = m.d.path;
    const mittel = fn => (x, z) => { const a = x / M + X0, b = z / M + Y0, X = Math.floor(a), Y = Math.floor(b), f = a - X, g = b - Y, q = (i, j) => i < 0 || j < 0 || i >= this.w || j >= this.h ? 0 : fn(j * this.w + i); return (q(X, Y) * (1 - f) + q(X + 1, Y) * f) * (1 - g) + (q(X, Y + 1) * (1 - f) + q(X + 1, Y + 1) * f) * g; };
    this.weg = mittel(i => this.boden[i] === weg ? 1 : 0); this.offen = mittel(i => this.hindernis[i] ? 0 : 1); this.nass = mittel(i => this.hindernis[i] === 'wasser' ? 1 : 0); this.hatWasser = this.hindernis.includes('wasser');
  }
  // Fackeln: auf der Startseite von Hand gesetzt, sonst am Rand der Lichtungen
  fackeln(m) {
    if (m.id === 'start') return [[20.4, 16.2], [27.6, 16.6], [11.3, 15.1], [20.7, 22.4], [27.4, 22.2], [32.3, 15.2], [37.6, 15.4], [12.1, 30.3], [16.3, 30.4], [33.3, 31.2], [37, 31.4], [3.4, 18.6], [44.6, 18.7]].map(([x, y]) => [wx(x), wz(y)]);
    if (m.feuer) return m.feuer; const l = []; for (const [px, py, R] of Object.values(m.d.P)) { if (R < 3) continue; let best = null; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const x = px + i, y = py + j, o = y * m.w + x; if (m.o[o] || m.g[o] === m.d.path || m.ents.some(e => Math.abs(e.x - x) < 2 && Math.abs(e.y - y) < 2)) continue; const zu = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => m.o[(y + b) * m.w + x + a]).length, g = zu * 3 - Math.abs(Math.hypot(i, j) - 2.5); if (!best || g > best[0]) best = [g, x, y]; } if (best) l.push([wx(best[1]), wz(best[2])]); } return l;
  }
  hoehe(x, z) { if (this.raum) return 0; const zu = 1 - this.offen(x, z); let f = 1; for (const h of this.haeuser) f = Math.min(f, 1 - Math.min(1, Math.max(0, 1 - Math.hypot(x - h.x, (z - h.z) * 1.4) / 9) * 2.2)); return ((rausch(x * .16 + 40, z * .16 + 9) - .4) * .5 * (1 - this.weg(x, z)) + zu * .28) * f - (this.hatWasser ? this.nass(x, z) * .95 : 0); }
  an(X, Y) { return X < 0 || Y < 0 || X >= this.w || Y >= this.h ? 'rand' : this.hindernis[Y * this.w + X]; }
  // Ein Laufschritt: in kleinen Stücken, damit auch ein langes Bild niemanden durch Hecke, Wand oder Kartenrand trägt
  schritt(x, z, dx, dz) {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .2)), zu = (a, b) => { const o = this.an(tx(a), ty(b)); return o && o !== 'haus'; };
    for (let i = 0; i < n; i++) { const [a, b] = this.schiebe(x + dx / n, z + dz / n); if (zu(a, b) && !zu(x, z)) break; x = a; z = b; }
    return [x, z];
  }
  // Kreis gegen Kacheln, Häuser und runde Hindernisse; gibt die berichtigte Stelle zurück
  schiebe(x, z, r = .32) {
    for (let n = 0; n < 3; n++) {
      const X = tx(x), Y = ty(z);
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const o = this.an(X + i, Y + j); if (!o || o === 'haus') continue; const cx = wx(X + i), cz = wz(Y + j), h = M / 2 - (this.raum && o !== 'rand' ? .1 : .22), nx = Math.max(cx - h, Math.min(cx + h, x)), nz = Math.max(cz - h, Math.min(cz + h, z)), dx = x - nx, dz = z - nz, d = Math.hypot(dx, dz); if (d < r) { if (d > 1e-5) { x = nx + dx / d * r; z = nz + dz / d * r; } else x += (x < cx ? -1 : 1) * r; } }
      for (const q of this.haeuser) { const nx = Math.max(q.x - q.bx, Math.min(q.x + q.bx, x)), nz = Math.max(q.z - q.bz, Math.min(q.z + q.bz, z)), dx = x - nx, dz = z - nz, d = Math.hypot(dx, dz); if (d < r) { if (d > 1e-5) { x = nx + dx / d * r; z = nz + dz / d * r; } else z = q.z + q.bz + r; } }
      for (const k of this.rund) { const dx = x - k.x, dz = z - k.z, d = Math.hypot(dx, dz), m = k.r + r; if (d < m && d > 1e-5) { x = k.x + dx / d * m; z = k.z + dz / d * m; } }
    }
    return [x, z];
  }
}
// Kleiner Kampfplatz in der Art einer Gegend: Lichtung um den Ursprung, zur Kamera hin offen
export function kampfplatz(thema) {
  const w = 48, h = 40, N = w * h, o = new Array(N).fill('leer'), g = new Array(N).fill('g'); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x - X0, Y = y - Y0, q = Math.hypot(X / 8.2, Y / 4.6) + (rausch(x * .7, y * .7) - .5) * .25, i = y * w + x; if (q < 1 || (q < 1.7 && (Y > 3 || X > 6))) o[i] = null; else if (q < 2.3 && Y < 5 && X < 8) o[i] = X < -4 && Y > -5 ? 'niedrig' : 'baum'; if (q < .72) g[i] = 'weg'; }
  return new Karte({ id: 'kampf_' + thema, thema, w, h, g, o, dc: [], ents: [], d: { path: 'weg' }, feuer: [[wx(24 - 6.6), wz(20 - 3.6)], [wx(24 + 6.4), wz(20 - 3.5)], [wx(24), wz(20 - 4.6)]] });
}
