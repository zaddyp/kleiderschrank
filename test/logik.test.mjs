import test from 'node:test'; import a from 'node:assert/strict';
import * as L from '../js/logik.js'; import { BEISPIELE, LOOKS, TESTKATALOG, SCHRANK } from '../js/daten.js'; import { sauber, typAus } from '../js/einlesen.js';
const MU = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'], LC = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'], R = LC.map(s => s.replace(/./g, c => 1 - c)), G = R.map(s => [...s].reverse().join(''));
export const muster = e => '101' + [...e.slice(1, 7)].map((c, i) => (MU[e[0]][i] === 'L' ? LC : G)[c]).join('') + '01010' + [...e.slice(7)].map(c => R[c]).join('') + '101';
const bild = (e, m, st = 0) => { const s = '0'.repeat(12) + muster(e) + '0'.repeat(12), o = []; for (let i = 0; i < s.length * m; i++) o.push(Math.max(0, Math.min(255, (s[i / m | 0] === '1' ? 40 : 210) + Math.sin(i * 12.9) * st + i / 20))); return Uint8ClampedArray.from(o); };
test('Prüfziffern', () => { a.ok(L.gtinOk('4006381333931')); a.ok(!L.gtinOk('4006381333932')); TESTKATALOG.forEach(x => a.ok(L.gtinOk(x.ean), x.ean)); });
test('Nummern', () => { a.deepEqual(L.nummer('1234/567/800'), { art: 'artikel', nr: '1234/567/800', modell: '1234567' }); a.equal(L.nummer('REF. 1234/567').nr, '1234/567'); a.equal(L.nummer('1234567800').nr, '1234/567/800'); a.equal(L.nummer('4006381333931').intern, false); a.equal(L.nummer('2000000000015').intern, true); a.equal(L.nummer(' '), null); });
test('Private Datei finden', () => { a.equal(L.finde(TESTKATALOG, '1234/567/800').name, 'Kurzmantel mit Karo'); a.equal(L.finde(TESTKATALOG, '2345/678').name, 'Leinenhemd'); a.equal(L.finde(TESTKATALOG, '2000000000039').name, 'Rippstrickkleid'); a.equal(L.finde(TESTKATALOG, '9999/999'), null); });
test('Strichcode lesen', () => { for (const e of ['4006381333931', '2000000000015', '7612345678900']) for (const m of [2, 3.3, 7]) { a.equal(L.eanZeile(bild(e, m, 12)), e); a.equal(L.eanZeile(bild(e, m).reverse()), e); } a.equal(L.eanZeile(new Uint8ClampedArray(500).map((_, i) => i * 37 % 255)), null); });
test('Einräumen verliert nichts', () => { const { faecher, ohne } = L.einraeumen(BEISPIELE, SCHRANK); const draussen = BEISPIELE.filter(x => L.zustand(x) !== 'schrank').length; a.equal(draussen, 4); a.equal(faecher.flat().length + ohne.length + draussen, BEISPIELE.length); a.equal(ohne.length, 0); });
test('Vorschläge sind tragbar', () => { for (let i = 0; i < 50; i++) for (const s of ['kalt', 'warm']) { const v = L.vorschlag(BEISPIELE, { anlass: 'alltag', saison: s }); a.ok(v.teile.length >= 2); v.teile.forEach(t => { const x = BEISPIELE.find(b => b.id === t); a.ok(x.anlass.includes('alltag') && ['ganz', s].includes(x.saison)); }); } a.equal(L.vorschlag([], {}), null); });
test('Beispiele stimmen', () => LOOKS.forEach(l => l.teile.forEach(t => a.ok(BEISPIELE.some(b => b.id === t)))));
test('Fremde Daten', () => { const x = sauber({ name: '<img onerror=1>', typ: '__proto__', farbe: 'red;}', link: 'javascript:1', preis: '49,90' }); a.equal(x.typ, 'tshirt'); a.match(x.farbe, /^#/); a.equal(x.link, ''); a.equal(x.preis, 49.9); a.equal(typAus('Sweatshirt'), 'pullover'); a.equal(typAus('Strickkleid'), 'kleid'); a.equal(typAus('LINEN SHIRT'), 'hemd'); });

/* Scan: Bildrechnen */
import { umrissVon, schraeglage, ohneAnhaengsel, kasten } from '../js/bildkern.js';
import { auffrischen, weissVon } from '../js/auffrischen.js';
import { pruefScan } from '../js/logik.js';
const flaeche = (w, h, f) => { const b = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) b[y * w + x] = f(x, y) ? 1 : 0; return b; };
test('Umriss läuft im Uhrzeigersinn und trifft die Ecken', () => {
  const k = umrissVon(flaeche(200, 100, (x, y) => x >= 20 && x < 180 && y >= 10 && y < 90), 200, 100); a.equal(k.length, 120);
  const fl = k.reduce((s, [x, y], i) => { const [u, v] = k[(i + 1) % k.length]; return s + x * v - u * y; }, 0) / 2; a.ok(fl > .6 && fl < .66, 'Fläche ' + fl);
  a.ok(Math.min(...k.map(p => p[0])) < .12 && Math.max(...k.map(p => p[1])) > .87);
});
test('Haken verschwindet, Träger mit zwei Enden bleiben', () => {
  const b = flaeche(200, 200, (x, y) => x > 40 && x < 160 && y > 90 || Math.abs(x - 100) < 2 && y > 20 && y <= 90 || (x > 50 && x < 54 || x > 76 && x < 80) && y > 60 && y <= 90 || x > 50 && x < 80 && y > 58 && y <= 62), o = ohneAnhaengsel(b, 200, 200, 4);
  a.equal(o[40 * 200 + 100], 0); a.equal(o[75 * 200 + 52], 1); a.equal(o[150 * 200 + 100], 1);
});
test('Schräglage wird erkannt', () => {
  const c = Math.cos(.14), s = Math.sin(.14), g = schraeglage(flaeche(300, 300, (x, y) => { const u = (x - 150) * c + (y - 150) * s, v = -(x - 150) * s + (y - 150) * c; return Math.abs(u) < 50 && Math.abs(v) < 110; }), 300, 300); a.ok(Math.abs(g + 8) <= 2, 'Winkel ' + g); a.equal(schraeglage(flaeche(300, 300, (x, y) => Math.abs(x - 150) < 50 && Math.abs(y - 150) < 110), 300, 300), 0);
});
test('Auffrischen nimmt Falten weg und lässt Aufdruck und Farbe stehen', () => {
  const w = 300, h = 300, d = new Uint8ClampedArray(w * h * 4), m = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, in_ = x > 40 && x < 260 && y > 40 && y < 260, l = 1 + .22 * Math.sin(x / 11), p = x > 120 && x < 180 && y > 120 && y < 180, c = !in_ ? [235, 235, 235] : p ? [230, 225, 60] : [60, 80, 160]; for (let q = 0; q < 3; q++) d[i * 4 + q] = in_ ? c[q] * l * .8 : c[q]; d[i * 4 + 3] = 255; m[i] = in_ ? 1 : 0; }
  const r = auffrischen({ w, h, d }, m, { glatt: 1, weiss: null }), L = (x, y) => { const k = (y * r.bild.w + x) * 4; return [...r.bild.d.slice(k, k + 3)]; }, z = Array.from({ length: 60 }, (_, i) => L(15 + i, 190)[2]), wert = z.slice().sort((p, q) => p - q);
  a.ok(wert[55] / wert[4] < 1.15, 'Falten ' + wert[55] / wert[4]); const p = L(110, 110); a.ok(p[0] > 1.8 * L(30, 190)[0] && p[2] < 90, 'Aufdruck ' + p); const f = parseInt(r.farbe.slice(5), 16); a.ok(f > 115 && f < 175, r.farbe);
});
test('Weissabgleich nur bei hellem, farblosem Grund', () => {
  const bau = c => { const d = new Uint8ClampedArray(100 * 100 * 4); for (let i = 0; i < 1e4; i++) d.set([...c, 255], i * 4); return { w: 100, h: 100, d }; }, m = new Float32Array(1e4); a.deepEqual(weissVon(bau([220, 214, 200]), m), [220, 214, 200]); a.equal(weissVon(bau([170, 120, 70]), m), null); a.equal(weissVon(bau([60, 60, 60]), m), null);
});
test('Scan-Angaben aus einer Sicherung', () => {
  a.equal(pruefScan(null), null); a.deepEqual(pruefScan({ v: 9, kontur: [[0, 2]], b: 99, x: '<b>' }), { v: 1 }); const k = Array.from({ length: 20 }, (_, i) => [i / 20, .5]); a.deepEqual(pruefScan({ kontur: k, b: .52 }), { v: 1, kontur: k, b: .52 }); a.equal(kasten(new Float32Array(9).fill(2), 3, 3, 1)[4], 2);
});
test('Schräger Bund bleibt ganz, ein Bügel in der Mitte verschwindet', async () => {
  const { ohneBuegel } = await import('../js/freistellen.js'), w = 200, h = 200, bau = f => { const d = new Uint8ClampedArray(w * h * 4), b = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = f(x, y); if (c) { b[y * w + x] = 1; d.set([...c, 255], (y * w + x) * 4); } } return [b, { w, h, d }]; };
  const [b, i] = bau((x, y) => x > 20 && x < 180 && y < 190 && y > 10 + (x - 20) * .25 ? y < 70 ? [40, 120, 220] : [20, 25, 60] : null), n = b.reduce((s, v) => s + v); ohneBuegel(b, i); a.equal(b.reduce((s, v) => s + v), n);
  const [c, j] = bau((x, y) => y > 50 && y < 190 && x > 30 && x < 170 ? [60, 90, 160] : y > 38 && y <= 50 && x > 60 && x < 140 || y > 10 && y <= 38 && Math.abs(x - 100) < 4 ? [20, 20, 20] : null); a.equal(ohneBuegel(c, j), true); a.equal(c[25 * w + 100], 0); a.equal(c[45 * w + 100], 0); a.equal(c[120 * w + 100], 1);
});
test('Anzeigebild: Form wird symmetrisch, eine einzelne Tasche bleibt auf ihrer Seite', async () => {
  const { anzeigebild } = await import('../js/anzeige.js'), w = 320, h = 360, d = new Uint8ClampedArray(w * h * 4); // Rumpf mit zwei verschieden schrägen Ärmeln, Tasche rechts
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x - 160, l = -u, arm = (q, s) => q > 50 && q < 125 && y > 30 + (q - 50) * s && y < 95 + (q - 50) * s, an = Math.abs(u) < 70 && y > 25 && y < 330 || arm(u, .9) || arm(l, .5), t = u > 18 && u < 50 && y > 110 && y < 150; if (an) d.set(t ? [200, 40, 40, 255] : [90, 130, 190, 255], (y * w + x) * 4); }
  const r = anzeigebild({ w, h, d }, { typ: 'tshirt', uni: false }), { bild: b } = r; let un = 0, voll = 0, links = 0, rechts = 0; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const k = (y * b.w + x) * 4, m = (y * b.w + b.w - 1 - x) * 4; if (b.d[k + 3] > 127) { voll++; if (b.d[m + 3] <= 127) un++; if (b.d[k] > 140 && b.d[k + 2] < 90) x < b.w / 2 ? links++ : rechts++; } }
  a.ok(un / voll < .02, 'ungleich ' + un / voll); a.equal(links, 0); a.ok(rechts > 900 && rechts < 1800, 'Tasche ' + rechts);
});

/* Schrank */
import { pruefSchrank, aufteilen, AUFBAU, STIL, HOLZ, WAND, BODEN, FACH, aussehen } from '../js/schrankdesign.js';
test('Aufteilen trifft die Breite genau', () => { for (const b of [40, 97, 200, 500]) for (const m of [[1], [30, 20, 30], [5, 60, 8, 9, 10, 11, 12, 13]]) { const r = aufteilen(m.map(b => ({ typ: 'boden', b })), b); a.equal(r.reduce((s, x) => s + x.b, 0), b); a.ok(r.every(x => x.b >= Math.min(25, Math.floor(b / m.length)))); } });
test('Vorlagen und Stile sind gültig', () => { for (const v of AUFBAU) { a.deepEqual(pruefSchrank({ ...v, ...aussehen({ tuer: v.tuer }) }).module, v.module); a.equal(v.module.reduce((s, m) => s + m.b, 0), v.b); } for (const { d } of STIL) for (const k in d) a.equal(aussehen(d)[k], d[k], k); });
test('Fremder Schrank wird geprüft', () => { const s = pruefSchrank({ b: 'x', h: 1e9, holz: 'url(javascript:1)', wand: '#12"><b', front: '#ABCDEF', module: [{ typ: '__proto__', b: 9 }, { typ: 'schub', b: 20, n: 99 }] }); a.deepEqual([s.b, s.h, s.holz, s.wand, s.front, s.module], [300, 280, 'eiche', 'app', '#abcdef', [{ typ: 'schub', b: 300, n: 8 }]]); a.equal(pruefSchrank({ module: [] }, null), null); });
test('Nicht Eingeräumtes bleibt draussen', () => { const { faecher } = L.einraeumen([{ id: 1, typ: 'hemd', raus: true }, { id: 2, typ: 'hemd' }], SCHRANK); a.deepEqual(faecher.flat().map(x => x.id), [2]); });
test('Getragenes und Wäsche', () => {
  const x = { id: 'a', typ: 'hemd', seitWasch: 2 }, s = { module: [{ typ: 'stange', b: 20 }] }, drin = () => L.einraeumen([x], s).faecher[0].length;
  a.equal(L.zustand(x), 'schrank'); a.equal(drin(), 1); L.setzZustand(x, 'getragen'); a.equal(L.zustand(x), 'getragen'); a.equal(drin(), 0); a.equal(x.seitWasch, 2);
  L.setzZustand(x, 'wasch'); a.equal(L.zustand(x), 'wasch'); a.equal(x.staender, undefined); a.equal(x.seitWasch, 2); a.equal(drin(), 0);
  L.setzZustand(x, 'schrank'); a.deepEqual(x, { id: 'a', typ: 'hemd' }); a.equal(drin(), 1);
  a.deepEqual(['hemd', 'waesche', 'sneaker', 'schal'].map(typ => L.nachTragen({ typ })), ['getragen', 'wasch', 'schrank', 'schrank']);
});
