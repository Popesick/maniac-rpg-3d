// Offline-Betrieb der installierten App: erst Netz (damit Updates sofort ankommen), sonst der letzte geladene Stand
const NAME = 'mf3d-5'; // eigener Name: Die beiden älteren Spiele liegen auf derselben Domain
// Liste prüft test/alles.mjs gegen die Dateien im Ordner
const DATEIEN = `./ stil.css symbol.svg manifest.webmanifest
js/anzeige.js js/bausteine.js js/boden.js js/brunnen.js js/dinge.js js/effekte.js js/figur.js js/funken.js js/gegner.js js/kampf.js js/karte.js js/leute.js js/main.js js/minikarte.js js/modelle.js js/raum.js js/mauern.js js/verlies.js js/waffe.js js/sachen.js js/stoffe.js js/stufen.js js/vorher.js js/wald.js js/wesen.js
spiel/art.js spiel/battle.js spiel/core.js spiel/data.js spiel/dungeon.js spiel/main.js spiel/maps.js spiel/npcs.js spiel/politik.js spiel/story.js spiel/world.js
lib/loaders/GLTFLoader.js lib/three.core.js lib/three.module.js lib/utils/BufferGeometryUtils.js lib/utils/SkeletonUtils.js
modelle/dorf.glb modelle/figuren.glb modelle/moebel.glb modelle/natur.glb
texturen/auge.webp texturen/backstein.webp texturen/backstein_n.webp texturen/bauer0.webp texturen/bauer1.webp texturen/bauer2.webp texturen/bauer3.webp texturen/bauer_n.webp texturen/blatt1.webp texturen/blatt2.webp texturen/bruchstein.webp texturen/bruchstein_n.webp texturen/erde.webp texturen/erde_n.webp texturen/fels.webp texturen/fhaut.webp texturen/fhaut_n.webp texturen/gras.webp texturen/gras_n.webp texturen/haar1.webp texturen/haar1_n.webp texturen/haar2.webp texturen/haar2_n.webp texturen/haut.webp texturen/haut_n.webp texturen/holz.webp texturen/holz_n.webp texturen/kram.webp texturen/kram_n.webp texturen/kraut.webp texturen/metall.webp texturen/metall_n.webp texturen/moebel.webp texturen/moebel_n.webp texturen/nadel.webp texturen/pflaster.webp texturen/pflaster_n.webp texturen/pilz.webp texturen/putz.webp texturen/putz_n.webp texturen/ranke.webp texturen/rinde1.webp texturen/rinde1_n.webp texturen/rinde2.webp texturen/rinde2_n.webp texturen/stoffbahn.webp texturen/stoffbahn_n.webp texturen/wald0.webp texturen/wald2.webp texturen/wald3.webp texturen/wald_n.webp texturen/werkstein.webp texturen/werkstein_n.webp texturen/ziegel.webp texturen/ziegel_n.webp`.split(/\s+/);
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
// Andere Projekte teilen sich die Domain: nur eigene Caches aufräumen
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('mf3d-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const seite = e.request.mode === 'navigate', key = seite ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(NAME), netz = fetch(seite ? e.request.url : e.request, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put(key, r.clone()); return r; });
    netz.catch(() => {}); const spaet = new Promise(r => setTimeout(r, 4000)); // lahmes Netz: nach 4 s aus dem Speicher
    try { const r = await Promise.race([netz, spaet]); if (r) return r; } catch { /* offline */ }
    return await c.match(key, { ignoreSearch: true }) || netz;
  })());
});
