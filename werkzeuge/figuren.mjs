// Baut modelle/figuren.glb aus den Quaternius-Paketen: ein gemeinsames Skelett, einzelne Körper- und Kleidungsteile, wenige Animationen.
// node werkzeuge/figuren.mjs <Quellordner> ; braucht @gltf-transform (NODE-Ordner in <Quellordner>/npm)
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath, pathToFileURL } from 'url';
const Q = path.resolve(process.argv[2]), ZIEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../modelle/figuren.glb');
const req = createRequire(path.join(Q, 'npm/x.js')), hol = n => import(pathToFileURL(req.resolve(n)));
const { Document, NodeIO } = await hol('@gltf-transform/core'), { quantize, resample, prune, weld } = await hol('@gltf-transform/functions'), { KHRMeshQuantization } = await hol('@gltf-transform/extensions'), { MeshoptSimplifier: V } = await hol('meshoptimizer'); await V.ready;
const eins = (d, n) => { const t = fs.readdirSync(d).find(f => f.includes(n)); if (!t) throw Error(n + ' fehlt in ' + d); return path.join(d, t); };
const BASIS = eins(Q + '/x/basis', 'Base'), KLEID = eins(Q + '/x/kleid', 'Outfits') + '/Exports/glTF (Godot-Unreal)/Modular Parts/', HAAR = BASIS + '/Hairstyles/Rigged to Head Bone/glTF (Godot -Unreal)/', KOERPER = BASIS + '/Base Characters/Godot - UE/', ANIM = eins(Q + '/x/anim', 'Animation') + '/Unreal-Godot/UAL1_Standard.glb';
function lies(p) {
  const b = fs.readFileSync(p); let j, bin; if (p.endsWith('.glb')) { const n = b.readUInt32LE(12); j = JSON.parse(b.subarray(20, 20 + n)); bin = b.subarray(28 + n); } else { j = JSON.parse(b); bin = fs.readFileSync(p.replace(/\.gltf$/, '.bin')); }
  const T = { 5120: Int8Array, 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, K = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
  const acc = i => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], C = T[a.componentType], k = K[a.type], s = v.byteStride || C.BYTES_PER_ELEMENT * k, o = (v.byteOffset || 0) + (a.byteOffset || 0), r = new C(a.count * k); for (let n = 0; n < a.count; n++) { const t = new C(bin.buffer.slice(bin.byteOffset + o + n * s, bin.byteOffset + o + n * s + C.BYTES_PER_ELEMENT * k)); r.set(t, n * k); } return a.normalized ? Float32Array.from(r, x => x / (2 ** (8 * C.BYTES_PER_ELEMENT) - 1)) : r; };
  return { j, acc };
}
const mul = (a, b) => { const r = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let z = 0; z < 4; z++) for (let k = 0; k < 4; k++) r[c * 4 + z] += a[k * 4 + z] * b[c * 4 + k]; return r; };
// Umkehrung einer Bewegung ohne Skalierung
const inv = m => { const r = [m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0, 0, 0, 0, 1]; for (let i = 0; i < 3; i++) r[12 + i] = -(r[i] * m[12] + r[4 + i] * m[13] + r[8 + i] * m[14]); return r; };
const doc = new Document(); doc.createExtension(KHRMeshQuantization); const buf = doc.createBuffer(), sz = doc.createScene('figuren');
// Skelett aus dem Kleidungspaket (dort passen die Kleider ohne Umrechnung)
const S = lies(KLEID + 'Male_Peasant_Body.gltf'), sk = S.j.skins[0], NAMEN = sk.joints.map(i => S.j.nodes[i].name), ibm = S.acc(sk.inverseBindMatrices), IB = NAMEN.map((_, i) => Array.from(ibm.subarray(i * 16, i * 16 + 16)));
const knoten = {}; for (const i of sk.joints) { const n = S.j.nodes[i], k = knoten[i] = doc.createNode(n.name); if (n.translation) k.setTranslation(n.translation); if (n.rotation) k.setRotation(n.rotation); if (n.scale) k.setScale(n.scale); }
for (const i of sk.joints) for (const c of S.j.nodes[i].children || []) if (knoten[c]) knoten[i].addChild(knoten[c]);
const arm = doc.createNode('Skelett'); sz.addChild(arm); arm.addChild(knoten[sk.joints[NAMEN.indexOf('root')]]);
const skin = doc.createSkin('haut').setInverseBindMatrices(doc.createAccessor().setType('MAT4').setArray(new Float32Array(ibm)).setBuffer(buf)); for (const i of sk.joints) skin.addJoint(knoten[i]);
// filter(gewicht: Name -> Summe) entscheidet je Ecke, ob sie bleibt
const ZIELZAHL = { haende: 1300, augen: 260, brauen: 420, b_fuesse: 1300, w_stiefel: 2400, w_arme: 1500, b_rumpf: 2400, w_rumpf: 2300, fkopf: 2600, haar_dutt: 1500 };
function teil(name, datei, mat, filter) {
  const D = lies(datei), s = D.j.skins[0], jn = s.joints.map(i => D.j.nodes[i].name), ib = D.acc(s.inverseBindMatrices), um = jn.map(n => NAMEN.indexOf(n));
  const M = jn.map((n, i) => mul(inv(IB[um[i]]), Array.from(ib.subarray(i * 16, i * 16 + 16)))); // Bindelage dieser Datei -> gemeinsame Bindelage
  for (const m of D.j.meshes) for (const p of m.primitives) {
    if (mat && D.j.materials[p.material].name !== mat) continue;
    const pos = D.acc(p.attributes.POSITION), nor = D.acc(p.attributes.NORMAL), uv = D.acc(p.attributes.TEXCOORD_0), J = D.acc(p.attributes.JOINTS_0), G = D.acc(p.attributes.WEIGHTS_0); let ix = Array.from(D.acc(p.indices)); const n = pos.length / 3;
    if (filter) { const ok = []; for (let v = 0; v < n; v++) { const g = {}; for (let k = 0; k < 4; k++) g[jn[J[v * 4 + k]]] = (g[jn[J[v * 4 + k]]] || 0) + G[v * 4 + k]; ok[v] = filter(g, pos.subarray(v * 3, v * 3 + 3)); } ix = ix.filter((_, i) => { const t = i - i % 3; return ok[ix[t]] || ok[ix[t + 1]] || ok[ix[t + 2]]; }); }
    if (ZIELZAHL[name]) ix = Array.from(V.simplify(new Uint32Array(ix), new Float32Array(pos), 3, ZIELZAHL[name] * 3, .02, ['Permissive'])[0]);
    const neu = new Map(), P = [], N = [], U = [], JJ = [], W = [], I = ix.map(v => { if (neu.has(v)) return neu.get(v); neu.set(v, neu.size); const q = [0, 0, 0], r = [0, 0, 0]; let sum = 0; for (let k = 0; k < 4; k++) sum += G[v * 4 + k]; for (let k = 0; k < 4; k++) { const w = G[v * 4 + k] / sum, m = M[J[v * 4 + k]]; if (w) for (let a = 0; a < 3; a++) { q[a] += w * (m[a] * pos[v * 3] + m[4 + a] * pos[v * 3 + 1] + m[8 + a] * pos[v * 3 + 2] + m[12 + a]); r[a] += w * (m[a] * nor[v * 3] + m[4 + a] * nor[v * 3 + 1] + m[8 + a] * nor[v * 3 + 2]); } JJ.push(w ? um[J[v * 4 + k]] : 0); W.push(w); } const l = Math.hypot(...r); P.push(...q); N.push(...r.map(x => x / l)); U.push(uv[v * 2], uv[v * 2 + 1]); return neu.size - 1; });
    const A = (t, a) => doc.createAccessor().setType(t).setArray(a).setBuffer(buf), pr = doc.createPrimitive().setIndices(A('SCALAR', new Uint16Array(I))).setAttribute('POSITION', A('VEC3', new Float32Array(P))).setAttribute('NORMAL', A('VEC3', new Float32Array(N))).setAttribute('TEXCOORD_0', A('VEC2', new Float32Array(U))).setAttribute('JOINTS_0', A('VEC4', new Uint8Array(JJ))).setAttribute('WEIGHTS_0', A('VEC4', new Float32Array(W)));
    sz.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(pr)).setSkin(skin)); console.log(name.padEnd(14), I.length / 3, 'Dreiecke'); return;
  }
  throw Error('Teil fehlt: ' + name);
}
const summe = (g, re) => Object.entries(g).reduce((a, [k, w]) => a + (re.test(k) ? w : 0), 0), M_ = KOERPER + 'Superhero_Male_FullBody.gltf';
teil('kopf', M_, 'MI_Superhero_Male', g => summe(g, /^(Head|neck_01)$/) > .5); teil('haende', M_, 'MI_Superhero_Male', g => summe(g, /^(hand|index|middle|pinky|ring|thumb|lowerarm)_/) > .85);
const F_ = KOERPER + 'Superhero_Female_FullBody.gltf'; teil('fkopf', F_, 'MI_Superhero_Female', g => summe(g, /^(Head|neck_01)$/) > .5); teil('faugen', F_, 'MI_Eyes'); teil('fbrauen', HAAR + 'Eyebrows_Female.gltf');
teil('augen', M_, 'MI_Eyes'); teil('brauen', HAAR + 'Eyebrows_Regular.gltf');
for (const [n, f] of [['haar_scheitel', 'Hair_SimpleParted'], ['haar_kurz', 'Hair_Buzzed'], ['haar_lang', 'Hair_Long'], ['haar_dutt', 'Hair_Buns'], ['bart', 'Hair_Beard']]) teil(n, HAAR + f + '.gltf');
for (const [n, f] of [['b_arme', 'Peasant_Arms'], ['b_rumpf', 'Peasant_Body'], ['b_fuesse', 'Peasant_Feet'], ['b_beine', 'Peasant_Legs'], ['w_arme', 'Ranger_Arms'], ['w_rumpf', 'Ranger_Body'], ['w_gurte', 'Ranger_Body_Belts'], ['w_beine', 'Ranger_Legs'], ['w_stiefel', 'Ranger_Feet_Boots'], ['w_kapuze', 'Ranger_Head_Hood']]) teil(n, KLEID + 'Male_' + f + '.gltf');
// Animationen: nur Drehungen (Knochenlängen bleiben die der Figur), dazu die Hüftbewegung
const A = lies(ANIM), hoehe = d => { const n = d.j.nodes.find(n => n.name === 'pelvis'); return Math.hypot(...n.translation); }, ver = hoehe(S) / hoehe(A);
for (const [neu, alt] of [['stehen', 'Idle_Loop'], ['gehen', 'Walk_Loop'], ['laufen', 'Jog_Fwd_Loop'], ['reden', 'Idle_Talking_Loop'], ['kampf', 'Sword_Idle'], ['schlag', 'Punch_Cross'], ['hieb', 'Sword_Attack'], ['zauber', 'Spell_Simple_Shoot'], ['treffer', 'Hit_Chest'], ['tod', 'Death01'], ['sitzen', 'Sitting_Idle_Loop'], ['jubel', 'Dance_Loop']]) {
  const a = A.j.animations.find(a => a.name === alt), an = doc.createAnimation(neu), T = {};
  for (const c of a.channels) { const name = A.j.nodes[c.target.node].name, i = NAMEN.indexOf(name), pfad = c.target.path; if (i < 0 || pfad === 'scale' || (pfad === 'translation' && name !== 'pelvis')) continue; const s = a.samplers[c.sampler], t = T[s.input] ||= doc.createAccessor().setType('SCALAR').setArray(new Float32Array(A.acc(s.input))).setBuffer(buf), w = new Float32Array(A.acc(s.output)); if (pfad === 'translation') for (let k = 0; k < w.length; k++) w[k] *= ver;
    const sa = doc.createAnimationSampler().setInput(t).setOutput(doc.createAccessor().setType(pfad === 'rotation' ? 'VEC4' : 'VEC3').setArray(w).setBuffer(buf)).setInterpolation(s.interpolation || 'LINEAR'); an.addSampler(sa).addChannel(doc.createAnimationChannel().setTargetNode(knoten[sk.joints[i]]).setTargetPath(pfad).setSampler(sa)); }
}
await doc.transform(resample({ tolerance: 2e-4 }), quantize({ pattern: /^(NORMAL|TEXCOORD|WEIGHTS|JOINTS)/ }), prune({ keepLeaves: true, keepAttributes: true }));
await new NodeIO().registerExtensions([KHRMeshQuantization]).write(ZIEL, doc); console.log(ZIEL, (fs.statSync(ZIEL).size / 1024 | 0) + ' KB');
