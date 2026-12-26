'use strict';
/* Anzeige für die übernommenen Spieldateien (spiel/*.js, wörtlich aus maniac-rpg-32).
   Dieses klassische Skript lädt danach und ersetzt nur Funktionen, die etwas zeichnen oder abfragen. Regeln, Werte und Texte bleiben dort.
   Zeichenfunktionen (o.draw, Ebenen aus push) laufen im Mitschnitt: Statt Pixel zu malen, sammeln text, bar und dosBox Zeilen, die als lesbare Tafel erscheinen.
   Buehne ist die 3D-Seite (js/main.js); bis sie da ist, nimmt der Stellvertreter die Aufrufe entgegen. */
let Buehne = new Proxy({ laedt: false }, { get: (o, k) => k in o ? o[k] : () => {} });
const GEBAUT = new Set(['start', 'buero', 'laden', 'gasthaus', 'turm', 'dschungel', 'urwald', 'wueste', 'friedhof', 'sumpf', 'offtopic', 'relaunch', 'kultur', 'bots', 'faden', 'arena_slap', 'arena_flo', 'arena_levi', 'arena_rocco', 'arena_sui', 'politik1', 'politik2', 'politik3']); // Karten, die es in 3D schon gibt
const el = (art, klasse, inhalt) => { const e = document.createElement(art); if (klasse) e.className = klasse; if (inhalt !== undefined) e.textContent = inhalt; return e; };
const $1 = i => document.getElementById(i), sicher = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const fett = s => { let an = false, h = ''; for (const t of sicher(s).split('~')) { h += an ? `<b>${t}</b>` : t; an = !an; } return h; };
// Farbbuchstaben des Originals als gut lesbare Töne auf dunklem Grund
const TINTE = { [C.w]: '', [C.y]: 'gold', [C.g]: 'blass', [C.d]: 'matt', [C.C]: 'blau', [C.N]: 'gruen', [C.R]: 'rot', [C.M]: 'rosa', [C.B]: 'blau', [C.O]: 'orange', [C.k]: '', [C.b]: 'gold' };
/* ---------- Mitschnitt ---------- */
let Mit = null; const leer = mk(1), bildLeer = () => leer;
function mitschnitt(fn) { const alt = Mit, m = Mit = { tafeln: [] }; try { cx.save(); fn(); } finally { cx.restore(); Mit = alt; } return m.tafeln.filter(t => t.z.length || t.titel); }
const tafelneu = (x = 0, y = 0, w = W, h = H, titel, rot) => { const t = { x, y, w, h, titel, rot, z: [] }; Mit.tafeln.push(t); return t; };
const tafelbei = (x, y) => { for (let i = Mit.tafeln.length - 1; i >= 0; i--) { const t = Mit.tafeln[i]; if (x >= t.x - 4 && x < t.x + t.w + 4 && y >= t.y - 8 && y < t.y + t.h + 8) return t; } return tafelneu(); };
function text(s, x, y, col = C.w, hi = C.y, max = 1e9, sc = 1) { s = String(s); if (!Mit) return x; if (max < 1e9) { let n = 0, o = ''; for (const c of s) { if (c !== '~' && n++ >= max) break; o += c; } s = o; } if (s.trim()) tafelbei(x, y).z.push({ x, y, s, k: TINTE[col] ?? '', gross: sc > 1 }); return x + tlen(s) * 6 * sc; }
function bar(x, y, w, v, m, col) { if (Mit) tafelbei(x, y).z.push({ x, y: y - 3, bal: clamp(v / m, 0, 1), k: TINTE[col] || 'gold' }); }
function dosBox(x, y, w, h, title, col = C.b) { if (Mit) tafelneu(x, y, w, h, title, col !== C.b); }
function nesBox(x, y, w, h) { if (Mit) tafelneu(x, y, w, h); }
// Guthaben im Laden: beschriftet und am Rand statt mitten im Bild
function goldBox() { if (Mit) { const t = tafelneu(1e4, 1e4, 200, 22); t.geld = 1; t.z.push({ x: 1e4, y: 1e4, s: 'Dein Guthaben:', k: 'blass' }, { x: 1e4 + 100, y: 1e4, s: S.gold + ' Klicks', k: 'gold' }); } }
function fenster32() {}
function rect() {}
function wrap(s) { return fill(s).split('\n'); } // Zeilen bricht der Browser um
function figBild(s) { if (Mit) Mit.figur = s; return leer; }
function kopfBild(s) { if (Mit) window.VORSCHAU = s; return leer; }
const bild32 = bildLeer, kopf32 = bildLeer;
// Zeilen gleicher Höhe zusammenfassen und als Tafel ausgeben
function tafelHtml(t) {
  const zeilen = []; for (const z of [...t.z].sort((a, b) => a.y - b.y || a.x - b.x)) { const l = zeilen[zeilen.length - 1]; if (l && Math.abs(l.y - z.y) < 4) l.t.push(z); else zeilen.push({ y: z.y, t: [z] }); }
  return `<div class="blatt${t.rot ? ' rot' : ''}${t.geld ? ' geld' : ''}">${t.titel ? `<h3>${sicher(t.titel)}</h3>` : ''}${zeilen.map(l => { l.t.sort((a, b) => a.x - b.x); return `<div class="zeile${l.t.length > 1 ? ' mehr' : ''}">${l.t.map(z => z.bal !== undefined ? `<i class="balken ${z.k}" style="--v:${(z.bal * 100).toFixed(1)}%"></i>` : `<span class="${z.k}${z.gross ? ' gross' : ''}">${fett(z.s)}</span>`).join('')}</div>`; }).join('')}</div>`;
}
const setzHtml = (e, h) => { if (e.alt !== h) { e.alt = h; e.innerHTML = h; } };
/* ---------- Ebenen: alles, was das Spiel mit push({ draw }) zeigt ---------- */
function zeigeEbenen() {
  let h = ''; for (const l of G.layers) if (l.draw && !l.dom) for (const t of mitschnitt(() => l.draw())) h += tafelHtml(t); const e = $1('ebenen'); setzHtml(e, h); e.hidden = !h;
  for (const l of G.layers) if (l.dom && l.neben) { let q = ''; for (const f of l.neben) if (f) for (const t of mitschnitt(f)) q += tafelHtml(t); setzHtml(l.seite, q); l.seite.hidden = !q; }
  const o = G.toast, an = !!(o && o.t > G.tick), t = $1('toast'); if (an && t.textContent !== o.txt) t.textContent = o.txt; t.classList.toggle('da', an);
  const b = G.mode === 'battle' && B ? B.msg ? fett(B.msg.join(' ')) : B.rule ? '§ VERBOTEN: ' + B.rule.k + '!' : '' : ''; setzHtml($1('meldung'), b); $1('meldung').hidden = !b;
  $1('blitz').style.opacity = G.flash ? Math.min(.75, G.flash / 14) : 0; if (G.flash) $1('blitz').style.background = G.flashC;
}
// Tippen auf eine Ebene ohne Menü heißt „weiter“
const tippOk = () => { press('ok'); setTimeout(() => release('ok'), 60); };
addEventListener('DOMContentLoaded', () => { for (const i of ['ebenen', 'meldung', 'gespraech']) $1(i).addEventListener('click', e => { if (e.target.closest('button')) return; if (/← →/.test(e.currentTarget.textContent)) { const x = e.clientX / innerWidth, k = x < .35 ? 'left' : x > .65 ? 'right' : 'ok'; press(k); setTimeout(() => release(k), 60); } else tippOk(); }); });
document.addEventListener('pointerdown', e => { Snd.unlock(); if (e.target.closest('#menues button, #gespraech button, #leiste button, #reden')) e.preventDefault(); }, { capture: true });
/* ---------- Gespräch ---------- */
const NAMEVON = who => who && (typeof who === 'string' ? NPC[who] || (who === 'hero' ? { n: S.name, v: [230, 330, 280][S.sex], held: 1 } : { n: who, v: 260 }) : who);
function seiten(s, n = 250) { const o = []; for (const p of s.split('\n')) { let l = ''; for (const w of p.split(' ')) { if (l && tlen(l) + tlen(w) + 1 > n) { const i = Math.max(l.lastIndexOf('. '), l.lastIndexOf('! '), l.lastIndexOf('? ')); if (i > n * .45) { o.push(l.slice(0, i + 1)); l = l.slice(i + 2) + ' ' + w; } else { o.push(l); l = w; } } else l = l ? l + ' ' + w : w; } o.push(l); }
  let auf = false; return o.map(l => { const p = auf ? '~' + l : l; if ((l.match(/~/g) || []).length % 2) auf = !auf; return p; }); }
const STEUERUNG = () => GROB ? 'Linke Bildhälfte: Finger auflegen und ziehen, um zu laufen; weit ziehen heißt rennen. Rechte Hälfte: Kamera drehen, mit zwei Fingern zoomen. Steht jemand in der Nähe, erscheint ein Knopf mit dem Namen: ansprechen, öffnen, lesen. Oben: ~Menü~, ~Karte~, ~Quests~; auch die kleine Karte lässt sich antippen. Das ~Zahnrad~ stellt Grafik, Bildrate und Kamera-Empfindlichkeit ein.' : 'Pfeiltasten/WASD: laufen. ~Umschalt~: rennen. ~Enter/Leertaste/E~: reden, bestätigen. ~X/Esc~: Menü, zurück. ~M~: Karte. ~Q~: Questlog. ~F~: Vollbild, dort folgt die Kamera der Maus. Sonst Maus ziehen, ~Komma~ und ~Punkt~: Kamera drehen. Mausrad, ~Bild auf/ab~: zoomen. Das ~Zahnrad~ stellt Grafik, Bildrate und Kamera-Empfindlichkeit ein.';
// Die ersten n Zeichen sichtbar, der Rest unsichtbar (hält den Platz). Fett wird an der Grenze geschlossen und neu geöffnet, sonst endet das Unsichtbare schon beim </b>.
function tippHtml(s, n) { let k = 0, an = false, h = '', zu = false; for (const c of s) { if (k === n && !zu) { zu = true; h += (an ? '</b>' : '') + '<span class="noch">' + (an ? '<b>' : ''); } if (c === '~') { an = !an; h += an ? '<b>' : '</b>'; continue; } k++; h += sicher(c); } return h + (an ? '</b>' : '') + (zu ? '</span>' : ''); }
async function say(who, txt, o = {}) {
  if (!who && /^(Steuerkreuz: bewegen|Pfeiltasten\/WASD: bewegen)/.test(txt)) txt = STEUERUNG(); // die 32er-Tasten gibt es hier nicht
  txt = String(txt).replace('Im Dungeon gilt: links/rechts drehen, hoch vorwärts, runter zurück. ~M~ öffnet die Automap.', (GROB ? 'Im Dungeon siehst du mit eigenen Augen: links laufen, rechts umsehen.' : 'Im Dungeon siehst du mit eigenen Augen: ~Pfeile~ links/rechts oder die Maus drehen den Blick, ~W~ und ~S~ laufen, ~A~ und ~D~ gehen seitwärts.') + ' Die Karte zeigt nur, was du schon gesehen hast.');
  const p = NAMEVON(who), kasten = $1('gespraech'), pages = seiten(fill(txt)); Buehne.spricht(who, p);
  for (let i = 0; i < pages.length; i++) {
    const s = pages[i], total = tlen(s); G.chars += total; const L = push({ dom: 1, n: 0 }); $1('wer').textContent = p ? p.n : ''; $1('wahl').replaceChildren(); kasten.hidden = false; kasten.className = 'tippt';
    const mal = n => { $1('text').innerHTML = tippHtml(s, n); };
    const sp = [.5, 1, 2][G.opt.text - 1] || 1; let a = 0; mal(0);
    while (L.n < total) { await frame(); a += sp; if (hit('ok') || hit('back')) { L.n = total; break; } const b = Math.floor(a); if (b > L.n) { L.n = b; mal(b); if (b % 3 === 0 && !G.norender) Snd.babble(p ? p.v || 260 : 520); } }
    mal(total);
    if (o.hold && i === pages.length - 1) { kasten.className = 'waehlt'; return L; }
    kasten.className = ''; for (;;) { await frame(); if (hit('ok') || hit('back')) break; }
    drop(L);
  }
  kasten.hidden = true; if (!G.layers.some(l => l.spricht)) Buehne.schweigt();
}
async function ask(who, txt, opts, o = {}) {
  const L = await say(who, txt, { ...o, hold: true }); try { return await menu(opts.map(fill), { wahl: 1, cancel: false }); } finally { drop(L); $1('gespraech').hidden = true; Buehne.schweigt(); }
}
/* ---------- Menü ---------- */
async function menu(items, o = {}) {
  const it = items.map(i => typeof i === 'string' ? { t: i } : i), rows = Math.min(o.rows || 12, it.length); let cur = clamp(o.start || 0, 0, it.length - 1), klick = -1, zu = false;
  const kampf = G.mode === 'battle' && !o.wahl, L = push({ dom: 1 }), rahmen = el('div', 'menue' + (kampf ? ' kampf' : '') + (o.col ? ' rot' : '')), blatt = el('div', 'blatt'), liste = el('div', 'liste'); L.seite = el('div', 'seite'); L.neben = [o.under && (() => o.under(cur)), o.draw && (() => o.draw(cur, it[cur]))];
  if (o.title) blatt.append(el('h3', '', o.title)); if (o.cancel !== false && !o.wahl) { const x = el('button', 'zu', '×'); x.setAttribute('aria-label', 'Schließen'); x.onclick = () => { zu = true; }; blatt.append(x); }
  const kn = it.map((e, i) => { const b = el('button', (e.dis ? 'aus ' : '') + (TINTE[e.c] ?? '')); b.append(el('span', '', e.t)); if (e.r !== undefined) b.append(el('em', '', e.r)); b.onclick = () => { klick = i; }; b.onpointerenter = q => { if (q.pointerType === 'mouse' && cur !== i) { cur = i; mal(false); if (o.onmove) o.onmove(cur); } }; liste.append(b); return b; });
  const mal = roll => { kn.forEach((b, i) => b.classList.toggle('an', i === cur)); if (roll && kn[cur]) kn[cur].scrollIntoView({ block: 'nearest' }); };
  if (o.wahl) $1('wahl').replaceChildren(liste); else { blatt.append(liste); rahmen.append(blatt, L.seite); $1('menues').append(rahmen); } mal(true);
  try {
    for (;;) {
      await frame(); const was = cur; if (klick >= 0) { cur = klick; klick = -1; mal(false); buf.ok = G.tick + 1; }
      else { if (rep('up')) cur = (cur + it.length - 1) % it.length; if (rep('down')) cur = (cur + 1) % it.length; if (rows < it.length) { if (rep('left')) cur = clamp(cur - rows, 0, it.length - 1); if (rep('right')) cur = clamp(cur + rows, 0, it.length - 1); } }
      if (cur !== was) { sfx('move'); mal(true); if (o.onmove) o.onmove(cur); }
      if (hit('ok')) { if (it[cur].dis) { sfx('no'); if (typeof it[cur].dis === 'string') toast(it[cur].dis); continue; } sfx('ok'); return cur; }
      if ((zu || hit('back') || (o.close && hit(o.close))) && o.cancel !== false) { sfx('back'); return -1; }
    }
  } finally { drop(L); rahmen.remove(); if (o.wahl) $1('wahl').replaceChildren(); }
}
/* ---------- Einzelne Bildschirme ---------- */
function partyPanel() {
  dosBox(0, 0, W, H, 'Gruppe'); S.party.forEach((k, i) => { const y = 20 + i * 42, q = stats(k), e = S.mem[k]; text(nameOf(k), 10, y, C.y); text(MEM[k].r, 150, y, C.g); text(`${e.hp}/${q.hp} NV`, 10, y + 12); bar(80, y + 15, 70, e.hp, q.hp, C.N); text(`${e.mp}/${q.mp} BB`, 160, y + 12, C.C); bar(236, y + 15, 70, e.mp, q.mp, C.B); });
  text('Account #' + acct(), 10, 192, C.C); text('Stufe ' + S.lv, 150, 192, C.C); text(S.gold + ' Klicks', 10, 204, C.y); text('Zeit ' + playTime(), 150, 204, C.g); if (S.lv < MAXLV) text('EP ' + S.xp + '/' + xpFor(S.lv), 10, 216, C.g);
}
const DUNGEON = { weg: '#9a8a72', frei: '#6a5a4a', wald: '#2c2018', haus: '#2c2018' }, KARTENFARBE = { wueste: { frei: '#8a7048', wald: '#4a3820', weg: '#b89a68' }, friedhof: { frei: '#3c444c', wald: '#1c2028', weg: '#80868e' }, sumpf: { frei: '#4a4a2c', wald: '#1f2414', weg: '#8a7448', wasser: '#33402a' }, offtopic: { frei: '#6a3a2c', wald: '#2c1612', weg: '#b08a60', wasser: '#d0581c' }, relaunch: { frei: '#8a8894', wald: '#4a4856', weg: '#c0bcc8', wasser: '#0c0a12' }, kultur: DUNGEON, bots: { weg: '#7a90a4', frei: '#4a5866', wald: '#1a2028', haus: '#1a2028' }, faden: DUNGEON, amt: DUNGEON, studio: { weg: '#6a62a0', frei: '#6a62a0', haus: '#1c1a28' }, brand: { weg: '#a06048', frei: '#a06048', haus: '#2a1410' } };
const gesehen = e => !World.m.d.fp || FP.fog()[e.y * World.m.w + e.x] === '1';
// Grundriss einer Karte, s Bildpunkte je Feld (große Karte und Minikarte)
function kartenBild(M, s) {
  const c = mk(M.w * s, M.h * s), z = c.getContext('2d'), F = { wasser: '#23363f', haus: '#8a5a3a', weg: M.d.room ? '#6b5a48' : '#8d7f6c', frei: '#4a5230', wald: '#1d2415', wand: '#2a1c14' };
  Object.assign(F, KARTENFARBE[M.id] || KARTENFARBE[M.d.stil]); const nebel = M.d.fp && FP.fog(M.id);
  for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) { const i = y * M.w + x, o = M.o[i]; if (nebel && nebel[i] !== '1') continue; z.fillStyle = o === 'wasser' ? F.wasser : /^dach|wand/.test(o || '') ? M.d.room ? F.wand : F.haus : o ? M.d.room ? '#4d3524' : F.wald : M.g[i] === M.d.path || M.d.room ? F.weg : F.frei; z.fillRect(x * s, y * s, s + 1, s + 1); }
  return c;
}
async function mapScreen() {
  const M = World.m, s = Math.max(6, Math.floor(620 / Math.max(M.w, M.h))), c = kartenBild(M, s), z = c.getContext('2d');
  const dot = (e, f, r) => { z.fillStyle = '#0c0805'; z.beginPath(); z.arc((e.x + .5) * s, (e.y + .5) * s, r + 2, 0, 7); z.fill(); z.fillStyle = f; z.beginPath(); z.arc((e.x + .5) * s, (e.y + .5) * s, r, 0, 7); z.fill(); };
  for (const e of World.ents) { if (!gesehen(e)) continue; if (e.k === 'npc') dot(e, '#f4ead6', s * .35); if (e.k === 'link') dot(e, linkOpen(e) === true ? '#7fc6d8' : '#c8503c', s * .5); if (e.k === 'save') dot(e, '#5f8ee8', s * .5); } for (const k of World.marks()) dot(k.e, k.main ? '#ffcf5a' : '#d987c8', s * .75);
  z.save(); z.translate((World.x + .5) * s, (World.y + .5) * s); z.rotate({ up: 0, right: 1.571, down: 3.142, left: -1.571 }[World.dir]); z.fillStyle = '#fff'; z.strokeStyle = '#7a1c10'; z.lineWidth = 3; z.beginPath(); z.moveTo(0, -s); z.lineTo(s * .7, s * .8); z.lineTo(0, s * .4); z.lineTo(-s * .7, s * .8); z.closePath(); z.stroke(); z.fill(); z.restore();
  const L = push({ dom: 1 }), r = el('div', 'menue karte'), b = el('div', 'blatt'), x = el('button', 'zu', '×'), leg = el('div', 'legende'); let zu = false; x.setAttribute('aria-label', 'Schließen'); r.onclick = () => { zu = true; }; b.append(el('h3', '', M.d.n), x, c, leg); for (const [t, f] of [['Du', '#fff'], ['Ziel', '#ffcf5a'], ['Nebenziel', '#d987c8'], ['Ausgang', '#7fc6d8'], ['noch zu', '#c8503c'], ['Lesezeichen', '#5f8ee8']]) { const q = el('span', '', t); q.style.setProperty('--f', f); leg.append(q); } r.append(b); $1('menues').append(r);
  try { for (;;) { await frame(); if (zu || hit('ok') || hit('back') || hit('map')) return; } } finally { drop(L); r.remove(); }
}
G.opt.maus = Math.max(1, Math.min(10, G.opt.maus || 5)); // Kamera-Empfindlichkeit 1 bis 10
async function fullscreen() {
  const r = document.documentElement; try { if (isFull()) { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    Buehne.fangMaus(); await (r.requestFullscreen || r.webkitRequestFullscreen).call(r, { navigationUI: 'hide' }); if (navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(['Escape']).catch(() => {}); // Esc bleibt Menü, lang halten beendet
    toast(GROB ? 'Vollbild' : 'Vollbild: Die Kamera folgt der Maus. X öffnet das Menü.');
  } catch { sfx('no'); toast(GROB ? 'Kein Vollbild hier. Als App geht es!' : 'Vollbild gesperrt. Probier F11!'); }
}
async function options() {
  let st = 0; for (;;) { const o = G.opt, i = await menu([{ t: 'Lautstärke', r: o.vol + '/10' }, { t: 'Texttempo', r: ['langsam', 'normal', 'schnell'][o.text - 1] }, { t: 'Kampftempo', r: ({ 1: 'normal', 1.5: 'flott', 2.5: 'rasend' })[o.speed] }, { t: 'Grafik', r: 'einstellen' }, { t: 'Kamera-Empfindlichkeit', r: o.maus + '/10' }, { t: 'Vollbild (Taste F)', r: isFull() ? 'an' : 'aus' }, 'Laden', 'Spielstand übertragen', 'Zum Titel', 'Zurück'], { title: 'Optionen', start: st }); if (i < 0 || i === 9) return false; st = i; if (i === 0) { o.vol = (o.vol + 2) % 12; sfx('item'); } if (i === 1) o.text = o.text % 3 + 1; if (i === 2) o.speed = { 1: 1.5, 1.5: 2.5, 2.5: 1 }[o.speed]; if (i === 3) await Buehne.einstellungen(); if (i === 4) o.maus = o.maus % 10 + 1; if (i === 5) await fullscreen(); store.set('opt', JSON.stringify(o)); if (i === 6 && await loadMenu()) return true; if (i === 7 && await transfer()) return true; if (i === 8) { autosave(); G.mode = 'title'; run(title); return true; } }
}
function textBox(titel, wert, okText) { return new Promise(res => {
  const d = el('div', 'menue textfeld'), b = el('div', 'blatt'), t = el('textarea'), o = el('button', '', okText), n = el('button', '', 'Zurück'), h = el('h3', '', titel), ende = v => { d.remove(); clearKeys(); res(v); }; t.spellcheck = false; t.value = wert; t.readOnly = !!wert; t.setAttribute('aria-label', titel); if (!wert && /Name/.test(titel)) t.rows = 1; b.append(h, t, o, n); d.append(b); $1('menues').append(d); t.focus(); t.select();
  d.addEventListener('keydown', e => { if (e.key === 'Escape') ende(null); if (e.key === 'Enter' && t.rows === 1) { e.preventDefault(); ende(t.value); } e.stopPropagation(); }); n.onclick = () => ende(null); o.onclick = async () => { if (!wert) return ende(t.value); try { await navigator.clipboard.writeText(wert); o.textContent = 'Kopiert!'; } catch { t.focus(); t.select(); o.textContent = 'Markiert: jetzt Strg+C'; } }; }); }
async function typeName() { return [...(await textBox('Dein Name (höchstens 12 Zeichen):', '', 'Fertig') || '')].filter(z => FONT[z] && !'~{}'.includes(z)).slice(0, 12).join('').trim(); }
async function fade(out) { $1('schwarz').classList.toggle('da', !!out); await wait(out ? 16 : 6); }
function size() {}
/* ---------- Kampf ---------- */
function drawBattle() {}
async function waehle(list, i0, fertig) { // Pfeiltasten, Maus und Finger wählen aus list; Rückgabe Eintrag oder null
  let i = i0; const L = push({ dom: 1 }); Buehne.ziele(list, i, u => { if (u) { const j = list.indexOf(u); if (j === i || GROB) { i = j; buf.ok = G.tick + 1; } else { i = j; buf.ok = G.tick + 1; } } });
  try { for (;;) { await frame(); const was = i; if (rep('up') || rep('left')) i = (i + list.length - 1) % list.length; if (rep('down') || rep('right')) i = (i + 1) % list.length; if (i !== was) { sfx('move'); Buehne.ziel(i); } if (hit('ok')) { sfx('ok'); return list[i]; } if (hit('back')) { sfx('back'); return null; } } } finally { drop(L); Buehne.ziele(null); }
}
async function pickTarget(list) { return waehle(list, 0); }
async function movePick(u) {
  const L = push({ dom: 1 }); let tipp = null; toast('Wohin? Ein Feld weit. Vorn: mehr Schaden. Hinten: weniger.'); Buehne.felder(u, (x, y) => { tipp = [x - u.x, y - u.y]; });
  try { for (;;) { await frame(); if (tipp) { const [a, b] = tipp; tipp = null; if (doMove(u, a, b)) return true; sfx('no'); } if (hit('back') || hit('ok')) return false; for (const k in DIR) if (hit(k)) { const [a, b] = Buehne.richtung(k); if (doMove(u, a, b)) return true; sfx('no'); } } } finally { drop(L); Buehne.felder(null); }
}
function pop(u, t, c) { if (!G.norender) Buehne.zahl(u, t, TINTE[c] || ''); }
function burst(u, col) { if (!G.norender) Buehne.wirkung(u, 'funken', col); }
const wirkung = (u, art) => { if (!G.norender) Buehne.wirkung(u, art); };
function zerfall(u) { if (!G.norender) Buehne.zerfall(u); }
{ const alt = useSkill; useSkill = async (u, k, t) => { Buehne.zug(u, k, t); return alt(u, k, t); }; const h = hurt; hurt = async (t, v, c, s) => { Buehne.getroffen(t); return h(t, v, c, s); }; }
/* ---------- Welt ---------- */
{ const lade = World.load, frisch = World.refresh; World.load = function (id, pt) {
    if (!GEBAUT.has(id)) { World.fern = id; id = 'start'; pt = 'marke'; } lade.call(this, id, pt); this.banner = null; Buehne.karte(this.m); };
  World.refresh = function () { frisch.call(this); Buehne.abgleich(); }; }
World.draw = () => {};
World.update = function () {
  if (!this.m) return;
  if (Code.frei && !G.busy) { Code.frei = false; clearKeys(); run(cheatMenu); return; }
  if (this.fern) { const n = MAPS[this.fern].n; this.fern = null; run(() => say(null, `Dein Spielstand liegt in „${n}“. Diese Gegend gibt es in der 3D-Fassung noch nicht, deshalb wartest du auf der ~Startseite~. Quests, Gruppe und Gepäck sind vollständig da.`)); return; }
  if (Code.warte && G.tick >= Code.warte) { Code.warte = 0; run(() => mainMenu()); return; }
  if (hit('back')) { if (Code.passt(5)) { Code.warte = G.tick + 50; return; } run(() => mainMenu()); return; }
  if (hit('map')) { run(() => mapScreen()); return; }
  if (hit('log')) { run(() => questScreen()); return; }
  if (hit('ok')) { const e = Buehne.nah(); if (e) this.use(e); }
};
{ const alt = go; go = async (map, pt, snd) => { if (GEBAUT.has(map)) return alt(map, pt, snd); sfx('no'); await say(null, `Der Weg nach „${MAPS[map].n}“ ist frei, aber in der 3D-Fassung wird dort noch gebaut. Bis dahin: zurück ins bekannte Forum.`); }; }
{ const alt = title; title = async () => { Buehne.titel(true); await alt(); Buehne.titel(false); }; }
// Politik-Forum: In 3D wird die Kamera gewirbelt statt der Ich-Ansicht; nach einem Sturz steht die Gruppe am neuen Ort
{ const rein = FP.enter; FP.enter = function (neu) { rein.call(this, neu); Buehne.versetzt(); }; ACT.dreher = async () => { sfx('spell'); const w = (rnd(2) ? 1 : -1) * (1.6 + Math.random() * 3) / 26; for (let i = 0; i < 26; i++) { Buehne.wirbel(w); await wait(1); } toast('Drehtür-Argument! Wo war noch mal vorn?'); }; }
