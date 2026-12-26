// Materialien, Farbkorrektur und Nebel. Die Farbkorrektur sitzt in der Tonwertumsetzung: kein zusätzlicher Bilddurchgang nötig.
import * as THREE from 'three'; import { stufe } from './stufen.js'; import { M, X0, Y0 } from './karte.js';
export const SONNE = new THREE.Vector3(-.7, .52, .55).normalize(), uZeit = { value: 0 }, uFigur = { value: new THREE.Vector3() };
const v3 = v => `vec3(${v.toArray().map(n => n.toFixed(5)).join(',')})`, C = THREE.ShaderChunk;
C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping( vec3 color ) {
  color *= toneMappingExposure; float l = dot( color, vec3( .2126, .7152, .0722 ) );
  color = mix( vec3( l ), color, .86 );                                         // etwas entsättigt
  color *= mix( vec3( .82, .93, 1.16 ), vec3( 1.09, .99, .84 ), smoothstep( .0, .55, l ) ); // Schatten kühl, Lichter warm
  color = max( color - .003, 0. ); return clamp( ( color * ( 2.51 * color + .03 ) ) / ( color * ( 2.43 * color + .59 ) + .14 ), 0., 1. );
}`);
if (!C.tonemapping_pars_fragment.includes('entsättigt')) console.error('Farbkorrektur: Einbaustelle in three.js nicht gefunden');
// Dunst: gegen die Sonne golden, sonst blaugrau
C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vDunst;\n#endif'; C.fog_vertex = '#ifdef USE_FOG\nvDunst = mvPosition.xyz;\n#endif';
C.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor; varying vec3 vDunst; uniform float fogDensity;\n#endif';
C.fog_fragment = `#ifdef USE_FOG
  float dl = length( vDunst ), df = 1. - exp( -fogDensity * fogDensity * dl * dl ); vec3 dw = ( vec4( vDunst / dl, 0. ) * viewMatrix ).xyz;
  float ds = max( dot( dw, ${v3(SONNE)} ), 0. ); gl_FragColor.rgb = mix( gl_FragColor.rgb, mix( fogColor, vec3( .62, .33, .15 ), ds * ds * ( fogColor.b > fogColor.r * 1.6 ? .06 : .8 ) ), df );
#endif`;
// Unterhalb von „hoch“ reicht eine Schattenprobe je Bildpunkt (die Karte glättet beim Lesen selbst)
if (!stufe.glatt) { const a = C.shadowmap_pars_fragment, i = a.indexOf('float getShadow( sampler2DShadow'), j = a.indexOf('{', i); if (i < 0) console.error('Schatten: Einbaustelle in three.js nicht gefunden'); else C.shadowmap_pars_fragment = a.slice(0, j + 1) + `
  vec3 c1 = shadowCoord.xyz / shadowCoord.w; if ( c1.x > 0. && c1.x < 1. && c1.y > 0. && c1.y < 1. && c1.z < 1. ) { vec2 e = vec2( shadowRadius * .35 ) / shadowMapSize; return mix( 1., .5 * ( texture( shadowMap, vec3( c1.xy + e, c1.z + shadowBias ) ) + texture( shadowMap, vec3( c1.xy - e, c1.z + shadowBias ) ) ), shadowIntensity ); } return 1.; }
  float getShadowAlt( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {` + a.slice(j + 1); }
const lader = new THREE.TextureLoader(), merk = {};
import { muster } from './bausteine.js';
export function bildTextur(n, farbe = true, wiederholt = true) { return farbe && muster(n) || (merk[n] ||= (() => { const t = lader.load('texturen/' + n + '.webp'); if (farbe) t.colorSpace = THREE.SRGBColorSpace; if (wiederholt) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = stufe.glatt ? 4 : 2; return t; })()); }
export function stoff(n, o = {}) {
  const { rau = .85, normal = 1, flipY = false, ...rest } = o, p = { map: bildTextur(n), ...rest }; p.map.flipY = flipY;
  if (stufe.normalen && normal) { p.normalMap = bildTextur(n.replace(/^(bauer|wald)\d/, '$1') + '_n', false); p.normalMap.flipY = flipY; p.normalScale = new THREE.Vector2(normal, normal); }
  return stufe.physik ? new THREE.MeshStandardMaterial({ roughness: rau, metalness: 0, ...p }) : new THREE.MeshLambertMaterial(p);
}
// Bäume zwischen Kamera und Figur werden als Ganzes gerastert ausgeblendet (Abstand des Stamms zur Sichtlinie)
// wand: Höhe von Wandbausteinen; stehen sie zwischen Kamera und Figur, werden sie auf Kniehöhe gekappt, damit der Grundriss lesbar bleibt
export function durchblick(m, wind = 0, wand = 0, breit = 1.7) {
  m.onBeforeCompile = s => { s.uniforms.uFigur = uFigur; s.uniforms.uZeit = uZeit;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uZeit; uniform vec3 uFigur; varying float vAus;').replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      { vec2 a = cameraPosition.xz, b = uFigur.xz - a, q = instanceMatrix[3].xz - a; float t = clamp( dot( q, b ) / dot( b, b ), -.1, .9 ), gr = length( instanceMatrix[0].xyz ); vAus = ${wand ? '1.' : 'smoothstep( 2.1, 2.8, length( q - b * t ) / max( gr, .75 ) )'};
        ${wind ? `float hw = max( position.y, 0. ) * ${wind.toFixed(4)}, ph = instanceMatrix[3].x * .35 + instanceMatrix[3].z * .27; transformed.x += hw * ( sin( uZeit * 1.1 + ph ) + .4 * sin( uZeit * 2.7 + ph * 2. + position.x ) ); transformed.z += hw * .6 * cos( uZeit * .9 + ph );` : ''} }
      ${wand ? `{ vec2 a = cameraPosition.xz, b = uFigur.xz - a, q = instanceMatrix[3].xz - a; float d = max( length( b ), .01 ), s = dot( q, b ) / d, quer = length( q - b * s / d ), hoch = mix( cameraPosition.y, uFigur.y - .9, clamp( s / d, 0., 1. ) ) - uFigur.y + 1.6;
        float steht = max( max( smoothstep( ${breit.toFixed(1)}, ${(breit + 1).toFixed(1)}, quer ), smoothstep( d - 1., d - .5, s ) ), smoothstep( ${wand.toFixed(1)}, ${(wand + .8).toFixed(1)}, hoch ) ); transformed.y = min( transformed.y, mix( .36, 3., steht ) + transformed.y * .012 ); }` : ''}
      if ( vAus < .02 ) transformed = vec3( 0. );
      else vAus *= smoothstep( ${wand ? '1., 2.' : '2.5, 6.'}, distance( ( instanceMatrix * vec4( transformed, 1. ) ).xyz, cameraPosition ) ); // Äste direkt vor der Kamera
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAus;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      if ( vAus < .98 && fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( .06711056, .00583715 ) ) ) ) > vAus ) discard;`); };
  m.customProgramCacheKey = () => 'durchblick' + wind + '/' + wand + '/' + breit; return m;
}
// Laub: Licht und Schatten werden je Ecke statt je Bildpunkt gerechnet (ein Blatt ist ganz hell oder ganz dunkel). Das spart auf schwachen Grafikkarten den größten Brocken.
export const uSonne = { tSonne: { value: null }, mSonne: { value: new THREE.Matrix4() }, uLS: { value: new THREE.Vector3(1.5, .54, .16) }, uLH: { value: new THREE.Vector3(.2, .235, .43) } };
export function laub(textur, wind) {
  const m = durchblick(new THREE.MeshBasicMaterial({ map: bildTextur(textur, true, false), alphaTest: .42, side: THREE.DoubleSide }), wind), alt = m.onBeforeCompile; m.map.flipY = false; m.userData.fs = 1;
  m.onBeforeCompile = s => { alt(s); Object.assign(s.uniforms, uSonne); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform highp sampler2DShadow tSonne; uniform vec3 uLS, uLH; uniform mat4 mSonne; varying vec3 vLicht;').replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 w = modelMatrix * instanceMatrix * vec4( transformed, 1. ); vec3 n = normalize( mat3( instanceMatrix ) * normal ), c = ( mSonne * w ).xyz; float d = dot( n, ${v3(SONNE)} ), sch = c.x > 0. && c.x < 1. && c.y > 0. && c.y < 1. ? texture( tSonne, vec3( c.xy, c.z - .004 ) ) : .5;
        vLicht = mix( vec3( .105, .06, .038 ), uLH, n.y * .5 + .5 ) + uLS * sch * ( .3 + .7 * max( d, 0. ) + .35 * max( -d, 0. ) ); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLicht;').replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= vLicht;'); };
  m.customProgramCacheKey = () => 'laub' + wind; return m;
}
/* ---------- Schatten der Figuren ----------
   Die Sonne steht still: Der Schatten der Kulisse wird einmal beim Laden gerechnet. Nur die Figuren werden je Bild in eine kleine eigene Karte gezeichnet. */
C.lights_fragment_begin = C.lights_fragment_begin.replace(/(directLight\.color \*= [^;]*getShadow\( directionalShadowMap\[ i \][^;]*;)/, '$1\n#ifdef FIGURSCHATTEN\ndirectLight.color *= figurSchatten( vDirectionalShadowCoord[ i ].xyz );\n#endif');
if (!C.lights_fragment_begin.includes('FIGURSCHATTEN')) console.error('Figurenschatten: Einbaustelle in three.js nicht gefunden');
// Fackellicht: rg Richtung, b Stärke über der Karte; ersetzt echte Punktlichter unterhalb von „hoch“
export function lichtkarte(k, licht) {
  const R = 4, w = k.w * R, h = k.h * R, d = new Uint8Array(w * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = ((i + .5) / R - .5 - X0) * M, z = ((j + .5) / R - .5 - Y0) * M; let s = 0, a = 0, b = 0; for (const [lx, , lz, st] of licht) { const dx = lx - x, dz = lz - z, r = Math.hypot(dx, dz); if (r > 8) continue; const q = st / 15 * Math.pow(1 - r / 8, 2) / (1 + r * r * .22); s += q; const g = q / Math.sqrt(r * r + 1.2); a += dx * g; b += dz * g; } const o = (j * w + i) * 4; d[o] = 127.5 + 127.5 * (s ? a / s : 0); d[o + 1] = 127.5 + 127.5 * (s ? b / s : 0); d[o + 2] = 255 * Math.sqrt(Math.min(1, s)); d[o + 3] = 255; }
  const t = new THREE.DataTexture(d, w, h); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return { tLK: { value: t }, uLK: { value: new THREE.Vector4(M, k.w, k.h, 1) }, uLF: { value: new THREE.Vector3(1.9, .76, .24) } };
}
const LK_KOPF = 'uniform sampler2D tLK; uniform vec4 uLK; uniform vec3 uLF;', LK = `{ vec3 pw = ( vec4( vDunst, 0. ) * viewMatrix ).xyz + cameraPosition, l = texture2D( tLK, ( pw.xz / uLK.x + vec2( ${(X0 + .5).toFixed(1)}, ${(Y0 + .5).toFixed(1)} ) ) / uLK.yz ).rgb; if ( l.b > .02 ) { vec3 nw = ( vec4( normal, 0. ) * viewMatrix ).xyz, r = vec3( l.r * 2. - 1., 0., l.g * 2. - 1. ); r.y = ( 2.2 - pw.y ) * .45; float hoch = 1. / ( 1. + .16 * ( pw.y - 2. ) * ( pw.y - 2. ) ); reflectedLight.directDiffuse += diffuseColor.rgb * uLF * ( l.b * l.b * uLK.w * hoch * max( .22, .25 + .9 * dot( nw, normalize( r + vec3( 0., .02, 0. ) ) ) ) ); } }`;
export class FigurSchatten {
  constructor(sonne, n, weite = 8) { this.s = sonne; this.w = weite; this.t = new THREE.WebGLRenderTarget(n, n, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.k = new THREE.OrthographicCamera(-weite, weite, weite, -weite, 0, 24); this.k.layers.set(1); this.m = new THREE.MeshDepthMaterial(); this.U = { tFS: { value: this.t.texture }, uFS: { value: new THREE.Matrix4() }, uFP: { value: 1 / n } }; this.b = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1); }
  zeichne(R, szene, mitte) { const k = this.k, u = this.U.uFS.value; k.position.copy(SONNE).multiplyScalar(12).add(mitte); k.lookAt(mitte); k.updateMatrixWorld(); u.copy(this.b).multiply(k.projectionMatrix).multiply(k.matrixWorldInverse).multiply(this.inv ||= this.s.shadow.matrix.clone().invert()); szene.overrideMaterial = this.m; R.setRenderTarget(this.t); R.clear(); R.render(szene, k); R.setRenderTarget(null); szene.overrideMaterial = null; }
  // Ergänzt ein Material: Kulisse empfängt Figurenschatten, Figuren bekommen eine Lichtkante
  mische(m, figur, lk) {
    if (m.userData.fs || !(m.isMeshLambertMaterial || m.isMeshStandardMaterial)) return; m.userData.fs = 1; const alt = m.onBeforeCompile, key = m.customProgramCacheKey.call(m) + (figur ? 'F' : 'S'), U = this.U; m.customProgramCacheKey = () => key;
    m.onBeforeCompile = (s, r) => { alt.call(m, s, r); if (lk) { Object.assign(s.uniforms, lk); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + LK_KOPF).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + LK); }
      if (figur) { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float rk = pow( 1. - max( dot( normal, normalize( vViewPosition ) ), 0. ), 2.5 ); totalEmissiveRadiance += diffuseColor.rgb * ( .14 + .6 * rk ) + vec3( .05, .036, .03 ) * rk; }'); return; }
      Object.assign(s.uniforms, U); s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', `#include <shadowmap_pars_fragment>
        #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
        #define FIGURSCHATTEN
        uniform sampler2D tFS; uniform mat4 uFS; uniform float uFP;
        float figurSchatten( vec3 c ) { vec3 p = ( uFS * vec4( c, 1. ) ).xyz; if ( p.x < .01 || p.x > .99 || p.y < .01 || p.y > .99 ) return 1.; float z = 1. - p.z + .006, d = uFP * .8; return 1. - ${stufe.glatt ? '.2 * ( step( z, texture2D( tFS, p.xy ).r ) + step( z, texture2D( tFS, p.xy + vec2( d, d * .4 ) * 1.5 ).r ) + step( z, texture2D( tFS, p.xy + vec2( -d, -d * .4 ) * 1.5 ).r ) + step( z, texture2D( tFS, p.xy + vec2( -d * .4, d ) * 1.5 ).r ) + step( z, texture2D( tFS, p.xy + vec2( d * .4, -d ) * 1.5 ).r ) )' : '.5 * ( step( z, texture2D( tFS, p.xy + vec2( d, d * .5 ) ).r ) + step( z, texture2D( tFS, p.xy - vec2( d, d * .5 ) ).r ) )'}; }
        #endif`); };
  }
}
