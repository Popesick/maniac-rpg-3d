// Gemeinsames Werkzeug: glTF-Teile lesen, zu Baugruppen verschmelzen (ein Netz je Material) und als kleines GLB schreiben
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { pathToFileURL } from 'url';
export async function laden(Q) { const req = createRequire(path.join(Q, 'npm/x.js')), hol = n => import(pathToFileURL(req.resolve(n))); return { ...(await hol('@gltf-transform/core')), ...(await hol('@gltf-transform/functions')), ...(await hol('@gltf-transform/extensions')) }; }
export const unter = (d, n) => { const t = fs.readdirSync(d).find(f => f.includes(n)); if (!t) throw Error(n + ' fehlt in ' + d); return path.join(d, t); };
const quat = ([x, y, z, w]) => [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)];
// Alle Teile einer Datei: [{ mat, P, N, U, F, I }]
const merk = {}; export function teile(p) {
  if (merk[p]) return merk[p]; const j = JSON.parse(fs.readFileSync(p)), bin = fs.readFileSync(path.join(path.dirname(p), decodeURIComponent(j.buffers[0].uri))), T = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, K = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }, out = [];
  const acc = i => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], C = T[a.componentType], k = K[a.type], g = C.BYTES_PER_ELEMENT, s = v.byteStride || g * k, o = (v.byteOffset || 0) + (a.byteOffset || 0), r = new C(a.count * k); for (let n = 0; n < a.count; n++) r.set(new C(bin.buffer.slice(bin.byteOffset + o + n * s, bin.byteOffset + o + n * s + g * k)), n * k); return a.normalized ? Float32Array.from(r, x => x / (2 ** (8 * g) - 1)) : r; };
  const geh = (i, M) => { const n = j.nodes[i], r = quat(n.rotation || [0, 0, 0, 1]), s = n.scale || [1, 1, 1], t = n.translation || [0, 0, 0], L = r.map((v, q) => v * s[q / 3 | 0]), dreh = v => [0, 1, 2].map(a => L[a] * v[0] + L[3 + a] * v[1] + L[6 + a] * v[2]), f = [v => M[0](dreh(v).map((x, a) => x + t[a])), v => M[1](dreh(v))];
    if (n.mesh !== undefined) for (const q of j.meshes[n.mesh].primitives) { const A = q.attributes, P = acc(A.POSITION), N = acc(A.NORMAL), P2 = [], N2 = []; for (let v = 0; v < P.length; v += 3) { P2.push(...f[0]([P[v], P[v + 1], P[v + 2]])); N2.push(...f[1]([N[v], N[v + 1], N[v + 2]])); } out.push({ knoten: n.name, mat: j.materials[q.material].name, P: P2, N: N2, U: A.TEXCOORD_0 !== undefined ? Array.from(acc(A.TEXCOORD_0)) : new Array(P.length / 3 * 2).fill(0), I: Array.from(acc(q.indices)) }); }
    for (const c of n.children || []) geh(c, f); };
  for (const i of j.scenes[0].nodes) geh(i, [v => v, v => v]); return merk[p] = out;
}
// Baugruppe: Liste aus [Datei#Knotenende, x, y, z, Drehung in Grad, Größe]; tausch benennt Materialien um
export function verschmelze(liste, finde, tausch = {}) {
  const G = {}; for (const [d, x = 0, y = 0, z = 0, w = 0, s = 1] of liste) { const c = Math.cos(w * Math.PI / 180), n = Math.sin(w * Math.PI / 180), [sx, sy, sz] = Array.isArray(s) ? s : [s, s, s];
    const [datei, nur] = d.split('#'); for (const t of teile(finde(datei))) { if (nur && !t.knoten.endsWith(nur)) continue; const m = tausch[t.mat] || t.mat, g = G[m] ||= { P: [], N: [], U: [], I: [] }, o = g.P.length / 3; for (let v = 0; v < t.P.length; v += 3) { const X = t.P[v] * sx, Y = t.P[v + 1] * sy, Z = t.P[v + 2] * sz, a = t.N[v], e = t.N[v + 2]; g.P.push(X * c + Z * n + x, Y + y, -X * n + Z * c + z); const l = Math.hypot(a, t.N[v + 1], e) || 1; g.N.push((a * c + e * n) / l, t.N[v + 1] / l, (-a * n + e * c) / l); } for (const u of t.U) g.U.push(u); for (const i of t.I) g.I.push(i + o); } }
  return G;
}
export async function schreibe(L, gruppen, ziel) {
  const doc = new L.Document(), buf = doc.createBuffer(), sz = doc.createScene('teile'), A = (t, a) => doc.createAccessor().setType(t).setArray(a).setBuffer(buf), mats = {}; doc.createExtension(L.KHRMeshQuantization);
  for (const [name, G] of Object.entries(gruppen)) { const m = doc.createMesh(name); let n = 0; for (const [k, g] of Object.entries(G)) { n += g.I.length / 3; m.addPrimitive(doc.createPrimitive().setMaterial(mats[k] ||= doc.createMaterial(k)).setIndices(A('SCALAR', g.P.length / 3 > 65535 ? new Uint32Array(g.I) : new Uint16Array(g.I))).setAttribute('POSITION', A('VEC3', new Float32Array(g.P))).setAttribute('NORMAL', A('VEC3', new Float32Array(g.N))).setAttribute('TEXCOORD_0', A('VEC2', new Float32Array(g.U)))); } sz.addChild(doc.createNode(name).setMesh(m)); console.log(name.padEnd(14), n, 'Dreiecke,', Object.keys(G).join(' ')); }
  await doc.transform(L.weld(), L.quantize({ pattern: /^NORMAL/ })); await new L.NodeIO().registerExtensions([L.KHRMeshQuantization]).write(ziel, doc); console.log(ziel, (fs.statSync(ziel).size / 1024 | 0) + ' KB');
}
