// Wald aus der Karte: Jede Baum-Kachel am Rand der Lichtungen kann einen Baum, Busch, Farn oder Felsen tragen. Je Feld und Art ein Zeichenaufruf.
import * as THREE from 'three'; import { stufe } from './stufen.js'; import { M, HAUS, BRUNNEN, wx, wz, zufall } from './karte.js'; import { laub, durchblick, stoff } from './stoffe.js';
const LAUB = ['#5a4a1c', '#6e4a18', '#7a3a14', '#4a4c1e', '#3c4620', '#83531a', '#55501f'], NADEL = ['#1f2c1e', '#26301c', '#1b2822', '#2c3520'], BUSCH = ['#3a4220', '#4c4a20', '#5a4319', '#2f3a20'];
export function baeume(k, gltf) {
  const r = zufall(31), g = new THREE.Group(), blatt = laub, rinde = (t, c) => durchblick(stoff(t, { color: c }), .004), S = { Bark_NormalTree: rinde('rinde1', 0x566264), Bark_TwistedTree: rinde('rinde2', 0x8a7f78), Leaves_NormalTree: blatt('blatt1', .009), Leaves_TwistedTree: blatt('blatt2', .009), Leaves_Pine: blatt('nadel', .007), Leaves: blatt('kraut', .06), Rocks: durchblick(stoff('fels', { color: 0x9a8f88, normal: 0 })) }; for (const m of Object.values(S)) m.map.flipY = false;
  const felder = {}, setz = (art, x, z, s, farbe) => { (felder[art + '_' + Math.floor(x / 16) + '_' + Math.floor(z / 16)] ||= { art, l: [] }).l.push([x, z, s, farbe]); };
  // Abstand zur nächsten freien Kachel
  const abst = (X, Y) => { let b = 9; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const x = X + i, y = Y + j; if (x >= 0 && y >= 0 && x < k.w && y < k.h && !k.hindernis[y * k.w + x]) b = Math.min(b, Math.max(Math.abs(i), Math.abs(j))); } return b; };
  for (let Y = -5; Y < k.h + 5; Y++) for (let X = -5; X < k.w + 5; X++) {
    const o = k.an(X, Y); if (!o || o === 'haus') continue; const x = wx(X) + (r() - .5) * .7, z = wz(Y) + (r() - .5) * .7; if (Math.abs(x - HAUS.x) < 6.6 && Math.abs(z - HAUS.z) < 4.6) continue; { const vx = BRUNNEN.x - HAUS.x, vz = BRUNNEN.z - HAUS.z, t = Math.max(0, Math.min(1, ((x - HAUS.x) * vx + (z - HAUS.z) * vz) / (vx * vx + vz * vz))); if (Math.hypot(x - HAUS.x - vx * t, z - HAUS.z - vz * t) < 5.2) { if (r() < .3) setz('busch', x, z, .5 + r() * .4, pick(BUSCH)); continue; } } const a = abst(X, Y), q = r(), frontal = Math.abs(x - HAUS.x) < 8.5 && z > HAUS.z && z < HAUS.z + 9;
    if (o === 'wasser') { if (a === 1 && q < .5) setz(q < .2 ? 'fels1' : 'farn', x, z, .5 + r() * .5, pick(BUSCH)); continue; }
    if (a === 1) { if (q < (frontal ? 0 : .13) * stufe.baeume) setz(q < .07 ? 'laub1' : 'laub2', x, z, 0.7 + r() * .3, pick(LAUB)); else if (q < .72) setz('busch', x, z, .75 + r() * .6, pick(BUSCH)); else if (q < .9) setz('farn', x, z, .8 + r() * .7, pick(BUSCH)); else setz(q < .95 ? 'fels1' : 'fels2', x, z, .4 + r() * .4, '#ffffff'); }
    else if (a === 2) { if (q < .5 * stufe.baeume) setz(q < .14 ? 'kiefer2' : q < .32 ? 'kiefer1' : q < .42 ? 'laub1' : 'laub2', x, z, .9 + r() * .5, pick(q < .32 ? NADEL : LAUB)); else if (q < .66) setz('busch', x, z, 1 + r() * .7, pick(BUSCH)); }
    else if (a <= 4) { if (q < .32 * stufe.baeume) setz(q < .25 ? 'kiefer_f' : 'laub_f', x, z, 1.1 + r() * .5, pick(q < .25 ? NADEL : LAUB)); }
    else if (q < .16 * stufe.baeume) setz('kiefer_f', x, z, 1.2 + r() * .5, pick(NADEL));
  }
  for (const [X, Y, s] of [[8.4, 14.4, .62], [30.8, 13.6, .7]]) setz('alt', wx(X), wz(Y), s, pick(['#7a3c14', '#8a4a16'])); // alte Bäume als Blickfang
  function pick(l) { return l[r() * l.length | 0]; }
  const m4 = new THREE.Matrix4(), qu = new THREE.Quaternion(), Yy = new THREE.Vector3(0, 1, 0), c = new THREE.Color(), weiss = new THREE.Color('#ffffff');
  for (const { art, l } of Object.values(felder)) gltf.scene.getObjectByName(art).traverse(o => { if (!o.isMesh) return; const n = o.material.name, im = new THREE.InstancedMesh(o.geometry, S[n], l.length); l.forEach(([x, z, s, f], i) => { m4.compose(new THREE.Vector3(x, k.hoehe(x, z) - .05, z), qu.setFromAxisAngle(Yy, (x * 7.13 + z * 3.7) % 6.28), new THREE.Vector3(s, s, s)); im.setMatrixAt(i, m4); im.setColorAt(i, /^Lea/.test(n) ? c.set(f).multiplyScalar(n === 'Leaves' ? 3 : 1.25) : weiss); }); im.castShadow = !/farn/.test(art); im.receiveShadow = true; im.computeBoundingSphere(); g.add(im); });
  return g;
}
