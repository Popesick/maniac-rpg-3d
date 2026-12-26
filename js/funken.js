// Alle Teilchen in zwei Zeichenaufrufen: leuchtend (Flammen, Glut, Lichthöfe, Schwebstoffe) und deckend (Wassertropfen, Laub, Nebelfetzen). Bewegung rechnet die Grafikkarte.
import * as THREE from 'three'; import { stufe } from './stufen.js'; import { zufall, wx, wz } from './karte.js'; import { FEUER } from './brunnen.js'; import { uZeit, uFigur } from './stoffe.js';
const ART = { flamme: 0, glut: 1, hof: 2, staub: 3, wasser: 4, laub: 5, nebel: 6 };
const VS = `attribute vec4 aStart; attribute vec4 aArt; uniform float uZeit, uHoehe; uniform vec3 uFigur; varying vec4 vF; varying float vA, vS;
void main() { float art = aArt.x, s = aArt.y, gr = aArt.z, d = aArt.w, t = fract( uZeit / d + s ); vec3 p = aStart.xyz; float a = 1.; vec3 f = vec3( 1. ); vA = art; vS = s; float q = s * 6.283;
  if ( art < .5 ) { p += vec3( sin( q * 7. ) * .07 * ( 1. - t ) + sin( uZeit * 3. + q ) * .05 * t, t * .62, cos( q * 5. ) * .07 * ( 1. - t ) ); gr *= ( 1. - t * .75 ) * ( .6 + .4 * smoothstep( 0., .15, t ) ); f = mix( vec3( 1., .62, .2 ), vec3( .8, .14, .02 ), t ); a = smoothstep( 0., .1, t ) * ( 1. - t ) * .8; }
  else if ( art < 1.5 ) { p += vec3( sin( q * 3. + t * 4. ) * .35 * t + t * .4, t * 2.1, cos( q * 5. + t * 3. ) * .35 * t ); f = vec3( 1., .42, .1 ); a = ( 1. - t ) * step( .2, fract( s * 13. ) ) * 1.4; }
  else if ( art < 2.5 ) { f = vec3( 1., .5, .18 ); a = abs( aStart.w ) * ( .85 + .1 * sin( uZeit * 9. + q ) + .05 * sin( uZeit * 23. + q * 3. ) ); }
  else if ( art < 3.5 ) { p += vec3( sin( uZeit * .21 + q ) * 1.4 + t * 2., sin( uZeit * .33 + q * 2. ) * .5, cos( uZeit * .17 + q * 3. ) * 1.4 ); f = vec3( 1., .72, .4 ); a = sin( t * 3.1416 ) * .5; }
  else if ( art < 4.5 ) { float v = aStart.w, w = q; p += vec3( cos( w ) * ( .1 + v * t ), 0., sin( w ) * ( .1 + v * t ) ); p.y += t * 1.5 - 3.1 * t * t; f = vec3( .75, .72, .72 ); a = .55 * ( 1. - t * .4 ); }
  else if ( art < 5.5 ) { p += vec3( t * 5. + sin( t * 17. + q ) * .5, -t * aStart.w, sin( t * 11. + q ) * .7 ); f = mix( vec3( .42, .18, .05 ), vec3( .5, .32, .08 ), fract( s * 9. ) ); a = smoothstep( 0., .06, t ) * smoothstep( 1., .94, t ); }
  else { p += vec3( ( t - .5 ) * 14., 0., 0. ); f = vec3( .5, .4, .36 ); a = sin( t * 3.1416 ) * .16; }
  if ( aStart.w < 0. ) { vec2 c = cameraPosition.xz, b = uFigur.xz - c, o = aStart.xz - c; float l = max( length( b ), .01 ), v = dot( o, b ) / l; a *= max( max( smoothstep( 1.7, 2.7, length( o - b * v / l ) ), smoothstep( l - .9, l - .4, v ) ), smoothstep( 2.6, 3.4, mix( cameraPosition.y, uFigur.y - .9, clamp( v / l, 0., 1. ) ) - uFigur.y + 1.6 ) ); } // Wandfackel: verschwindet mit der gekappten Wand
  vec4 m = viewMatrix * vec4( p, 1. ); if ( art > 5.5 ) a *= smoothstep( 4., 11., -m.z ); vF = vec4( f, a ); gl_Position = projectionMatrix * m; gl_PointSize = clamp( gr * uHoehe * projectionMatrix[1][1] * .5 / -m.z, 1., uHoehe * .7 ); }`;
const FS = `varying vec4 vF; varying float vA, vS; uniform float uZeit; void main() { vec2 p = gl_PointCoord * 2. - 1.; float r = length( p ), a;
  if ( vA < .5 ) { p.x *= 1.35 + p.y * .5; a = smoothstep( 1., .1, length( p ) ); } else if ( vA > 1.5 && vA < 2.5 ) { a = max( 0., 1. - r ); a = a * a * a + .22 * a * a; } else if ( vA > 4.5 && vA < 5.5 ) { float w = uZeit * 2. + vS * 40.; p = mat2( cos( w ), sin( w ), -sin( w ), cos( w ) ) * p; a = step( length( vec2( p.x * 2.2, p.y ) ), .85 ); } else if ( vA > 5.5 ) a = max( 0., 1. - r ) * max( 0., 1. - r ); else a = smoothstep( 1., .2, r );
  if ( a * vF.a < .004 ) discard; gl_FragColor = vec4( vF.rgb, a * vF.a );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
// flammen: weitere Feuer in Innenräumen [x, y, z, Größe]
export function funken(k, fenster, flammen = []) {
  const T = k.thema, bx = k.w * .75, bz = k.h * .75, mx = wx(k.w / 2 - .5), mz = wz(k.h / 2 - .5), viel = Math.min(2.2, k.w * k.h / 1920), BRUNNEN = k.brunnen;
  const r = zufall(9), hell = [], deck = [], z = n => Math.round(n * stufe.funken), neu = (l, art, n, f) => { for (let i = 0; i < n; i++) { const [x, y, zz, w = 0, g, d] = f(i); l.push([x, y, zz, w, ART[art], r(), g, d]); } };
  for (const [x, zz] of k.feuer) { const y = k.hoehe(x, zz) + FEUER; neu(hell, 'flamme', z(11), () => [x, y - .08, zz, 0, .36 + r() * .14, .55 + r() * .4]); neu(hell, 'glut', z(8), () => [x, y, zz, 0, .035 + r() * .02, 1.6 + r() * 1.8]); neu(hell, 'hof', 1, () => [x, y + .15, zz, .34, 2.3, 1]); }
  for (const [x, y, zz, g, wand] of flammen) { neu(hell, 'flamme', z(6), () => [x, y, zz, wand ? -1 : 0, (.2 + r() * .1) * g, .5 + r() * .35]); neu(hell, 'hof', 1, () => [x, y + .1, zz, wand ? -.3 : .3, 1.7 * g, 1]); }
  for (const [x, y, zz, g] of fenster) neu(hell, 'hof', 1, () => [x, y, zz, .16, g * .8, 1]);
  neu(hell, 'staub', z(T.staub * (k.raum ? 1 : viel)), () => [mx + (r() - .5) * bx * 2, .4 + r() * 3.2, mz + (r() - .5) * bz * 2, 0, .035 + r() * .03, 9 + r() * 9]);
  if (BRUNNEN) neu(deck, 'wasser', z(130), () => [BRUNNEN.x, 1.92, BRUNNEN.z, .95 + r() * .65, .045 + r() * .035, .8 + r() * .12]); if (BRUNNEN) neu(deck, 'wasser', z(40), () => [BRUNNEN.x, 2.45, BRUNNEN.z, .45 + r() * .3, .04, .62]);
  neu(deck, 'laub', z(T.laub * viel), () => [mx + (r() - .5) * bx * 2, 6 + r() * 2, mz + (r() - .5) * bz * 2, 6 + r() * 2.2, .11 + r() * .05, 9 + r() * 8]);
  neu(deck, 'nebel', k.raum ? 0 : stufe.nebelfetzen, () => [mx + (r() - .5) * bx * 1.5, .8 + r() * .5, mz + (r() - .5) * bz * 1.5, 0, 8 + r() * 5, 34 + r() * 25]);
  const uHoehe = { value: 1 }, bau = (l, add) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l.flatMap(e => e.slice(0, 3)), 3)); g.setAttribute('aStart', new THREE.Float32BufferAttribute(l.flatMap(e => e.slice(0, 4)), 4)); g.setAttribute('aArt', new THREE.Float32BufferAttribute(l.flatMap(e => e.slice(4)), 4)); const p = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { uZeit, uHoehe, uFigur }, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); p.frustumCulled = false; p.renderOrder = add ? 3 : 2; return p; };
  const g = new THREE.Group(); if (deck.length) g.add(bau(deck, false)); if (hell.length) g.add(bau(hell, true)); g.groesse = h => { uHoehe.value = h; }; return g;
}
