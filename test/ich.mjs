// Ich-Sicht im Politik-Forum mit echter Eingabe: umsehen, drehen, gehen, seitwärts, Wände, Kampf und zurück, Treppe hinaus.
// PW=<Ordner mit playwright-core> node test/ich.mjs [pc|handy]
import { server, chrome, auf, devices } from './browser.mjs';
const handy = process.argv[2] === 'handy'; let schlecht = 0; const pruef = (n, ok, w = '') => { if (!ok) schlecht++; console.log(handy ? 'handy' : 'pc', ok ? 'ok    ' : 'FEHLER', n, w); };
const geraet = handy ? { ...devices['Pixel 7'] } : { viewport: { width: 1280, height: 720 } }; delete geraet.defaultBrowserType;
const s = await server(), b = await chrome(), p = await auf(b, s.url + '?stufe=niedrig#probe', geraet), warte = ms => p.waitForTimeout(ms), W = p.viewportSize().width, H = p.viewportSize().height;
const stand = () => p.evaluate(() => { const k = PROBE.kam.matrixWorld.elements; return { x: PROBE.pos.x, z: PROBE.pos.z, gier: Math.atan2(k[8], k[10]), neig: k[9], auge: k[13] - PROBE.pos.y, fern: Math.hypot(k[12] - PROBE.pos.x, k[14] - PROBE.pos.z), fov: PROBE.kam.fov, held: PROBE.held().g.visible, karte: World.m.id, modus: G.mode }; });
const dif = (a, c) => Math.atan2(Math.sin(a - c), Math.cos(a - c)), taste = async (t, ms) => { await p.keyboard.down(t); await warte(ms); await p.keyboard.up(t); await warte(350); };
// Langes gerades Gangstück suchen und in Gangrichtung stellen; Zufallskämpfe aus
const gang = await p.evaluate(() => { newState('Tester', 0); S.q.main = MS.indexOf('ende'); World.load('politik1', 'marke'); G.mode = 'world'; for (const k in ENC) delete ENC[k]; const M = World.m; let best = null; for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) for (const [a, c] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { let n = 0; while (World.free(x + a * n, y + c * n) && !World.ents.some(e => Math.abs(e.x - x - a * n) + Math.abs(e.y - y - c * n) < 2)) n++; if (!best || n > best.n) best = { x, y, a, c, n }; } window.stelle = () => { PROBE.stell(best.x + best.a, best.y + best.c, 0); PROBE.kamera({ gier: Math.atan2(-best.a, -best.c), neig: 0 }); }; stelle(); return best; });
await warte(1200); let a = await stand(); pruef('Ich-Sicht: Kamera in Augenhöhe, Held unsichtbar', a.fern < .3 && a.auge > 1 && a.auge < 1.5 && !a.held, JSON.stringify(a));
const vor = (u, v) => (v.x - u.x) * gang.a + (v.z - u.z) * gang.c, quer = (u, v) => Math.abs((v.x - u.x) * gang.c) + Math.abs((v.z - u.z) * gang.a); let c;
if (!handy) {
  await taste('ArrowUp', 600); c = await stand(); pruef('Pfeil hoch geht vorwärts', vor(a, c) > .8, vor(a, c).toFixed(2)); a = c;
  await taste('ArrowDown', 400); c = await stand(); pruef('Pfeil runter geht zurück', vor(a, c) < -.4, vor(a, c).toFixed(2)); pruef('ohne sich umzudrehen', Math.abs(dif(c.gier, a.gier)) < .05); a = c;
  await taste('ArrowLeft', 350); c = await stand(); pruef('Pfeil links dreht nach links', dif(c.gier, a.gier) > .3, dif(c.gier, a.gier).toFixed(2)); pruef('und bleibt am Platz', Math.hypot(c.x - a.x, c.z - a.z) < .05); a = c;
  await taste('ArrowRight', 350); c = await stand(); pruef('Pfeil rechts dreht nach rechts', dif(c.gier, a.gier) < -.3, dif(c.gier, a.gier).toFixed(2));
  await p.evaluate(() => stelle()); await warte(400); a = await stand(); await taste('KeyD', 500); c = await stand(); pruef('D geht seitwärts, Wand hält', quer(a, c) > .1 && quer(a, c) < .75 && Math.abs(dif(c.gier, a.gier)) < .05, quer(a, c).toFixed(2)); a = c;
  await taste('KeyA', 250); c = await stand(); pruef('A geht zurück', quer(a, c) > .1, quer(a, c).toFixed(2)); a = c;
  await p.mouse.move(600, 400); await p.mouse.down(); await p.mouse.move(700, 330, { steps: 5 }); await p.mouse.up(); await warte(700); c = await stand(); pruef('Maus ziehen: umsehen', Math.abs(dif(c.gier, a.gier)) > .2 && Math.abs(c.neig - a.neig) > .05, dif(c.gier, a.gier).toFixed(2));
} else {
  const cdp = await p.context().newCDPSession(p), t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 0 }] });
  await t('touchStart', W * .25, H * .75); await t('touchMove', W * .25, H * .75 - 30); await t('touchMove', W * .25, H * .75 - 60); await warte(700); await t('touchEnd'); await warte(350); c = await stand(); pruef('Links hochziehen: vorwärts', vor(a, c) > .6, vor(a, c).toFixed(2)); a = c;
  await t('touchStart', W * .7, H * .5); for (let i = 1; i <= 6; i++) { await t('touchMove', W * .7 - i * 12, H * .5); await warte(20); } await t('touchEnd'); await warte(700); c = await stand(); pruef('Rechts ziehen: umsehen', Math.abs(dif(c.gier, a.gier)) > .2, dif(c.gier, a.gier).toFixed(2));
}
// Gespräch: Blick geht zur Figur, danach wieder frei
await p.evaluate(() => { const e = World.ents.find(e => e.id === 'us'), [q, r] = [[0, 1], [1, 0], [-1, 0], [0, -1]].find(([q, r]) => World.free(e.x + q, e.y + r)); PROBE.stell(e.x + q, e.y + r, 0); PROBE.kamera({ gier: Math.atan2(q, r) + .7, neig: 0 }); window.ziel = Math.atan2(q, r); run(() => say('us', 'Test.')); }); await warte(1600);
c = await stand(); pruef('Gespräch: Blick zur Figur', Math.abs(dif(c.gier, await p.evaluate(() => ziel))) < .25 && c.fern < .4, JSON.stringify([c.gier, c.fern])); await p.evaluate(() => { G.opt.speed = 2.5; }); await (handy ? p.tap('#gespraech') : p.keyboard.press('Enter', { delay: 50 })); await warte(300); if (await p.evaluate(() => !!G.busy)) await (handy ? p.tap('#gespraech') : p.keyboard.press('Enter', { delay: 50 })); await warte(500); pruef('Gespräch endet', !await p.evaluate(() => !!G.busy));
// Kampf: Blick von außen mit sichtbarer Gruppe, danach zurück in die Ich-Sicht
await p.evaluate(() => { run(() => fight(['troll'])); }); await p.waitForFunction(() => G.mode === 'battle' && PROBE.kampf.b, null, { timeout: 15000 }); await warte(1500); c = await stand(); pruef('Kampf von außen', c.fov !== a.fov && c.auge > 1.5, JSON.stringify(c.fov)); await p.evaluate(() => { S.lv = 40; for (const f of B.foes) f.hp = 1; });
for (let i = 0; i < 90 && await p.evaluate(() => !!G.busy); i++) { if (handy) { const m = p.locator('#menues .menue:last-child .liste button').first(); if (await m.count()) await m.tap({ timeout: 800 }).catch(() => {}); else await p.touchscreen.tap(W * .5, H * .3); } else await p.keyboard.press('Enter', { delay: 30 }); await warte(200); }
await warte(1200); c = await stand(); pruef('nach dem Kampf wieder Ich-Sicht', c.modus === 'world' && c.fern < .3 && c.fov === a.fov && !c.held, JSON.stringify(c));
// Hinaus auf die Startseite: normale Kamera, Held sichtbar
await p.evaluate(() => World.load('start', 'politik')); await warte(1500); c = await stand(); pruef('Startseite: Kamera hinter dem Helden', c.karte === 'start' && c.fern > 2 && c.held && c.fov !== a.fov, JSON.stringify(c));
pruef('keine Fehler', !p.fehler.length, p.fehler.join(' ').slice(0, 300)); await b.close(); s.zu(); console.log(schlecht ? schlecht + ' FEHLER' : 'alles ok'); process.exit(schlecht ? 1 : 0);
