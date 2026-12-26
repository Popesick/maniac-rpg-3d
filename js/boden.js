import * as THREE from 'three'; import { stufe } from './stufen.js'; import { M, X0, Y0, rausch, zufall, wx, wz } from './karte.js'; import { bildTextur, uZeit } from './stoffe.js';
// Mischbild: r Pflaster, g Erde, b Helligkeit (Schmutz, Ecken, grobe Flecken)
const TON = c => `vec3( ${c.map(v => v.toFixed(3)).join(', ')} )`;
function mischung(k) {
  const R = 8, w = k.w * R, h = k.h * R, d = new Uint8Array(w * h * 4), st = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = ((i + .5) / R - .5 - X0) * M, z = ((j + .5) / R - .5 - Y0) * M, n = rausch(x * 1.7, z * 1.7), g = rausch(x * .45 + 7, z * .45), weg = k.weg(x, z), off = k.offen(x, z), o = (j * w + i) * 4;
    let kante = 9; for (const q of k.haeuser) kante = Math.min(kante, Math.max(Math.abs(x - q.x) - q.bx + .35, Math.abs(z - q.z) - q.bz + .35)); const br = k.brunnen ? Math.hypot(x - k.brunnen.x, z - k.brunnen.z) : 99, pf = st(.42, .62, weg + (n - .5) * .42 + (g - .5) * .3);
    d[o] = 255 * Math.max(pf, st(3.6, 3, br)); d[o + 1] = 255 * Math.max(st(.45, .75, g + weg * .55 + (n - .5) * .3), 1 - off); d[o + 2] = 255 * (.52 + .3 * g + .18 * n) * (.5 + .5 * st(0, 1.6, kante)) * (.72 + .28 * off) * (.55 + .45 * st(2.3, 3.1, br)); d[o + 3] = 255;
  }
  const t = new THREE.DataTexture(d, w, h); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
export function boden(k) {
  const T = k.thema;
  const rand = 18, bw = k.w * M + rand * 2, bh = k.h * M + rand * 2, geo = new THREE.PlaneGeometry(bw, bh, Math.round(bw / 1.5), Math.round(bh / 1.5)).rotateX(-Math.PI / 2), p = geo.attributes.position, mx = wx(k.w / 2 - .5), mz = wz(k.h / 2 - .5);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + mx, z = p.getZ(i) + mz; p.setXYZ(i, x, k.hoehe(x, z), z); } geo.computeVertexNormals();
  const mat = stufe.physik ? new THREE.MeshStandardMaterial({ roughness: .9, metalness: 0 }) : new THREE.MeshLambertMaterial(), U = { tMisch: { value: mischung(k) }, tGras: { value: bildTextur('gras') }, tErde: { value: bildTextur('erde') }, tPfl: { value: bildTextur(T.wegbild) } };
  if (stufe.normalen) Object.assign(U, { nPfl: { value: bildTextur(T.wegbild + '_n', false) } });
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vBoden;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBoden = position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vBoden; uniform sampler2D tMisch, tGras, tErde, tPfl${stufe.normalen ? ', nPfl' : ''}; vec3 mb;`).replace('#include <map_fragment>', `
      mb = texture2D( tMisch, ( vBoden / ${M.toFixed(2)} + vec2( ${(X0 + .5).toFixed(1)}, ${(Y0 + .5).toFixed(1)} ) ) / vec2( ${k.w}., ${k.h}. ) ).rgb;
      vec2 bu = vBoden * .3; vec3 cg = texture2D( tGras, bu * 1.2 ).rgb * ${TON(T.gras)}, ce = texture2D( tErde, bu ).rgb * ${TON(T.erde)}, cp = texture2D( tPfl, bu ).rgb * ${TON(T.weg)};
      mb.r = smoothstep( .28, .62, mb.r + ( dot( cp, vec3( .5 ) ) - .42 ) * ( 1. - mb.r ) * mb.r * 3.4 );
      diffuseColor.rgb = mix( mix( cg, ce, mb.g ), cp, mb.r ) * ( .45 + .8 * mb.b );`);
    if (stufe.normalen) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `{ vec2 nb = texture2D( nPfl, bu ).xy * 2. - 1.; normal = normalize( normal + ( viewMatrix * vec4( nb.x, 0., -nb.y, 0. ) ).xyz * mb.r * 1.15 ); }`);
    if (stufe.physik) s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix( .96, .62, mb.r );'); };
  mat.customProgramCacheKey = () => 'boden' + k.id;
  const n = new THREE.Mesh(geo, mat); n.userData.eigen = [U.tMisch.value]; n.receiveShadow = true; n.renderOrder = 1; return n; // zuletzt, damit Verdecktes nicht gerechnet wird
}
// Grasbüschel: sieben Halme aus je zwei Dreiecken, in Feldern von 12 m, damit nur Sichtbares gezeichnet wird
export function gras(k) {
  const r = zufall(5), P = [], F = [], N = [], I = []; for (let i = 0; i < 7; i++) { const a = r() * 6.28, d = r() * .13, x = Math.cos(a) * d, z = Math.sin(a) * d, b = r() * 6.28, w = .022 + r() * .014, H = .16 + r() * .24, nx = Math.cos(b) * w, nz = Math.sin(b) * w, lx = Math.cos(a) * H * .4, lz = Math.sin(a) * H * .4, o = P.length / 3; P.push(x - nx, -.03, z - nz, x + nx, -.03, z + nz, x + lx * .4 - nx * .7, H * .6, z + lz * .4 - nz * .7, x + lx * .4 + nx * .7, H * .6, z + lz * .4 + nz * .7, x + lx, H, z + lz); for (const h of [.25, .25, .75, .75, 1.15]) { F.push(h * .9, h, h * .55); N.push(0, 1, 0); } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); }
  const geo = new THREE.BufferGeometry(); geo.setIndex(I); for (const [n, a] of [['position', P], ['color', F], ['normal', N]]) geo.setAttribute(n, new THREE.Float32BufferAttribute(a, 3));
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); mat.onBeforeCompile = s => { s.uniforms.uZeit = uZeit; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uZeit;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ float ph = instanceMatrix[3].x * .5 + instanceMatrix[3].z * .4, b = position.y * position.y * 1.1; transformed.x += b * ( .5 + sin( uZeit * 1.6 + ph ) + .5 * sin( uZeit * 3.7 + ph * 3. ) ); transformed.z += b * cos( uZeit * 1.3 + ph ); }'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize( ( viewMatrix * vec4( 0., 1., 0., 0. ) ).xyz );'); };
  const zahl = stufe.gras * Math.min(1.5, k.w * k.h / 1920) | 0, [cr, cg, cb] = k.thema.kraut, felder = {}, q = zufall(77); for (let n = 0, t = 0; n < zahl && t < zahl * 12; t++) { const x = wx(q() * k.w - .5), z = wz(q() * k.h - .5), off = k.offen(x, z); if (off < .25 || k.weg(x, z) + (rausch(x * 1.7, z * 1.7) - .5) * .4 > .4 || q() > .25 + rausch(x * .45 + 7, z * .45 + 3) * 1.1 || (k.brunnen && Math.hypot(x - k.brunnen.x, z - k.brunnen.z) < 3.1) || k.nass(x, z) > .1 || k.haeuser.some(h => Math.abs(x - h.x) < h.bx && Math.abs(z - h.z) < h.bz)) continue; (felder[Math.floor(x / 12) + '_' + Math.floor(z / 12)] ||= []).push([x, z]); n++; }
  const g = new THREE.Group(), m4 = new THREE.Matrix4(), e = new THREE.Euler(), qu = new THREE.Quaternion(), c = new THREE.Color(); for (const f of Object.values(felder)) { const im = new THREE.InstancedMesh(geo, mat, f.length); f.forEach(([x, z], i) => { const s = .7 + q() * .75; m4.compose(new THREE.Vector3(x, k.hoehe(x, z), z), qu.setFromEuler(e.set(0, q() * 6.28, 0)), new THREE.Vector3(s, s * (.8 + q() * .5), s)); im.setMatrixAt(i, m4); im.setColorAt(i, c.setRGB(cr + q() * .1, cg + q() * .06, cb + q() * .03)); }); im.receiveShadow = true; im.computeBoundingSphere(); g.add(im); } return g;
}
// Teiche: eine Fläche je Wasserkachel, etwas größer als die Senke
const teichStoff = () => { const m = new THREE.ShaderMaterial({ fog: true, transparent: true, depthWrite: false, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uZeit }, vertexShader: 'attribute float aRand; varying float vR; varying vec3 vP;\n#include <fog_pars_vertex>\nvoid main() { vR = aRand; vP = position; vec4 mvPosition = modelViewMatrix * vec4( position, 1. ); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}', fragmentShader: `varying float vR; varying vec3 vP; uniform float uZeit;
#include <fog_pars_fragment>
void main() { vec2 p = vP.xz; float t = uZeit, w = sin( p.x * 1.7 + t * .8 + sin( p.y * 1.3 - t * .5 ) * 1.6 ) * sin( p.y * 2.1 - t * .6 + sin( p.x * .9 ) * 1.4 ); vec3 v = normalize( cameraPosition - vP ); float f = pow( 1. - max( v.y, 0. ), 3. ); vec3 c = mix( vec3( .012, .035, .036 ), vec3( .16, .15, .13 ), f * ( .75 + .25 * w ) ) + vec3( .3, .2, .1 ) * smoothstep( .9, 1., w ) * .35; gl_FragColor = vec4( c, .92 * vR );
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` }); m.uniforms.uZeit = uZeit; return m; };
export function teiche(k) { if (!k.hatWasser) return null; const n = 3, W = k.w * n, H = k.h * n, P = [], A = [], I = [], ix = new Map(), ecke = (i, j) => { const q = j * (W + 1) + i; if (!ix.has(q)) { const x = wx(i / n - .5), z = wz(j / n - .5), t = Math.max(0, Math.min(1, (k.nass(x, z) - .22) / .3)); ix.set(q, P.length / 3); P.push(x, 0, z); A.push(t * t * (3 - 2 * t)); } return ix.get(q); }; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (k.nass(wx((i + .5) / n - .5), wz((j + .5) / n - .5)) > .15) { const a = ecke(i, j), b = ecke(i + 1, j), c = ecke(i, j + 1), d = ecke(i + 1, j + 1); I.push(a, c, b, b, c, d); } const g = new THREE.BufferGeometry(); g.setIndex(I); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aRand', new THREE.Float32BufferAttribute(A, 1)); const m = new THREE.Mesh(g, teichStoff()); m.position.y = -.3; m.renderOrder = 1; return m; }
