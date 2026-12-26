// Gesprächsfenster. Gleiche Textregeln wie im Original: ~hervorgehoben~, {name}, {er/sie/es}
import { Klang } from './klang.js';
const $ = i => document.getElementById(i), kasten = $('gespraech'), sicher = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
export const Gespraech = { offen: false, druck: null, spieler: { name: 'Newbie', sex: 0 },
  fuell(s) { return s.replace(/…/g, '...').replace(/\{name\}/g, this.spieler.name).replace(/\{([^{}/]*)\/([^{}/]*)\/([^{}/]*)\}/g, (_, ...a) => a[this.spieler.sex]); },
  ok() { if (this.druck) this.druck(); },
  async sag(wer, txt, wahl) {
    const s = this.fuell(txt), n = s.replace(/~/g, '').length, zeig = m => { let i = 0, an = false, h = ''; for (const c of s) { if (c === '~') { h += (an = !an) ? '<b>' : '</b>'; continue; } if (i++ === m) h += '<span style="opacity:0">'; h += sicher(c); } return h + (m < n ? '</span>' : ''); };
    this.offen = true; $('wer').textContent = wer ? wer.n : ''; $('wahl').replaceChildren(); kasten.hidden = false; kasten.className = 'tippt';
    await new Promise(r => { let m = 0, l = performance.now(), b = 0; this.druck = () => { m = n; }; const t = j => { m = Math.min(n, m + (j - l) * .06); l = j; if ((m / 3 | 0) > b) { b = m / 3 | 0; Klang.murmeln(wer ? wer.v || 260 : 520); } $('text').innerHTML = zeig(Math.floor(m)); m < n ? requestAnimationFrame(t) : r(); }; requestAnimationFrame(t); });
    if (!wahl) { kasten.className = ''; await new Promise(r => { this.druck = r; }); Klang.spiel('ok'); this.druck = null; return; }
    kasten.className = 'waehlt'; let i = 0; const e = await new Promise(r => { const l = wahl.map((w, j) => { const b = document.createElement('button'); b.textContent = w; b.onclick = q => { q.stopPropagation(); r(j); }; $('wahl').append(b); return b; }), mal = () => l.forEach((b, j) => b.classList.toggle('an', j === i)); this.druck = () => r(i); this.auf = d => { i = (i + d + l.length) % l.length; mal(); }; mal(); }); this.auf = this.druck = null; Klang.spiel('ok'); return e;
  },
  zu() { kasten.hidden = true; this.offen = false; }
};
kasten.addEventListener('click', () => { if (!kasten.classList.contains('waehlt')) Gespraech.ok(); });
