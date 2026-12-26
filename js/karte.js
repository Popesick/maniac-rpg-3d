// Karte der Startseite aus dem Original (daten/start.json), umgerechnet in Meter. Kachel (24,20) liegt im Ursprung.
export const M = 1.5, X0 = 24, Y0 = 20;
export const wx = tx => (tx - X0) * M, wz = ty => (ty - Y0) * M, tx = x => Math.round(x / M + X0), ty = z => Math.round(z / M + Y0);
export const HAUS = { x: wx(13), z: wz(12), bx: 5.35, bz: 3.35 };
export const BRUNNEN = { x: 0, z: wz(18.5), r: 2.35 };
export const SLAPSHOT = { x: wx(21), z: wz(18.6) };
export const FACKELN = [[wx(20.4), wz(16.2)], [wx(27.6), wz(16.6)], [wx(11.3), wz(15.1)], [wx(20.7), wz(22.4)], [wx(27.4), wz(22.2)]];
const h2 = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export const rausch = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (h2(X, Y) * (1 - u) + h2(X + 1, Y) * u) * (1 - v) + (h2(X, Y + 1) * (1 - u) + h2(X + 1, Y + 1) * u) * v; };
export const zufall = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export class Karte {
  constructor(d) {
    Object.assign(this, d); const h = this.haeuser[0], in_ = (b, x, y) => x >= b.x && y >= b.y && x < b.x + b.w && y < b.y + b.h;
    // Probeszene: nur das Anmeldebüro steht, an den Plätzen der übrigen drei Häuser wächst vorerst Wald
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const i = y * this.w + x; if (in_(h, x, y)) this.hindernis[i] = 'haus'; else if (this.haeuser.slice(1).some(b => in_(b, x, y))) this.hindernis[i] = 'baum'; }
    this.rund = [{ ...BRUNNEN, r: BRUNNEN.r + .35 }, { ...SLAPSHOT, r: .75 }, ...FACKELN.map(([x, z]) => ({ x, z, r: .4 })), { x: wx(15), z: wz(16), r: .4 }];
    // Weichgezeichneter Weg-Anteil, einmal je Achtelkachel
    this.weg = (x, z) => { const a = x / M + X0, b = z / M + Y0, X = Math.floor(a), Y = Math.floor(b), f = a - X, g = b - Y, q = (i, j) => i < 0 || j < 0 || i >= this.w || j >= this.h ? 0 : this.boden[j * this.w + i] === 'platz' ? 1 : 0; return (q(X, Y) * (1 - f) + q(X + 1, Y) * f) * (1 - g) + (q(X, Y + 1) * (1 - f) + q(X + 1, Y + 1) * f) * g; };
    this.offen = (x, z) => { const a = x / M + X0, b = z / M + Y0, X = Math.floor(a), Y = Math.floor(b), f = a - X, g = b - Y, q = (i, j) => i < 0 || j < 0 || i >= this.w || j >= this.h ? 0 : this.hindernis[j * this.w + i] ? 0 : 1; return (q(X, Y) * (1 - f) + q(X + 1, Y) * f) * (1 - g) + (q(X, Y + 1) * (1 - f) + q(X + 1, Y + 1) * f) * g; };
  }
  hoehe(x, z) { const zu = 1 - this.offen(x, z), nah = Math.max(0, 1 - Math.hypot(x - HAUS.x, (z - HAUS.z) * 1.4) / 9); return ((rausch(x * .16 + 40, z * .16 + 9) - .4) * .5 * (1 - this.weg(x, z)) + zu * .28) * (1 - Math.min(1, nah * 2.2)); }
  an(X, Y) { return X < 0 || Y < 0 || X >= this.w || Y >= this.h ? 'rand' : this.hindernis[Y * this.w + X]; }
  // Kreis gegen Kacheln, Haus und runde Hindernisse; gibt die berichtigte Stelle zurück
  schiebe(x, z, r = .32) {
    for (let n = 0; n < 3; n++) {
      const X = tx(x), Y = ty(z);
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const o = this.an(X + i, Y + j); if (!o || o === 'haus') continue; const cx = wx(X + i), cz = wz(Y + j), h = M / 2 - .22, nx = Math.max(cx - h, Math.min(cx + h, x)), nz = Math.max(cz - h, Math.min(cz + h, z)), dx = x - nx, dz = z - nz, d = Math.hypot(dx, dz); if (d < r) { if (d > 1e-5) { x = nx + dx / d * r; z = nz + dz / d * r; } else x += (x < cx ? -1 : 1) * r; } }
      { const nx = Math.max(HAUS.x - HAUS.bx, Math.min(HAUS.x + HAUS.bx, x)), nz = Math.max(HAUS.z - HAUS.bz, Math.min(HAUS.z + HAUS.bz, z)), dx = x - nx, dz = z - nz, d = Math.hypot(dx, dz); if (d < r) { if (d > 1e-5) { x = nx + dx / d * r; z = nz + dz / d * r; } else z = HAUS.z + HAUS.bz + r; } }
      for (const k of this.rund) { const dx = x - k.x, dz = z - k.z, d = Math.hypot(dx, dz), m = k.r + r; if (d < m && d > 1e-5) { x = k.x + dx / d * m; z = k.z + dz / d * m; } }
    }
    return [x, z];
  }
}
