// Inhalte der Wissensdatenbank: node --test test/wissen.test.mjs
import test from 'node:test'; import a from 'node:assert/strict';
import { ARTIKEL, BEREICHE, artikel, artikelZu, suche, desTages, gehoert } from '../js/wissen.js';
import { STOFFWERTE, STILWERTE, REGELN } from '../js/wissen-werte.js';
import { VORLAGEN } from '../js/vorlagen.js'; import { STOFFE } from '../js/stoffe.js'; import { MUSTER, TYPEN } from '../js/daten.js';
const modelle = m => m.ansichten ? m.ansichten.flatMap(x => modelle(x[1])) : Array.isArray(m) ? m.flatMap(modelle) : [m, ...(m.t || []).flatMap(modelle)];
test('Artikel sind vollständig, eindeutig und verlinkt', () => {
  a.equal(new Set(ARTIKEL.map(x => x.id)).size, ARTIKEL.length); a.equal(new Set(ARTIKEL.map(x => x.t)).size, ARTIKEL.length);
  for (const x of ARTIKEL) { a.ok(x.t && x.k && x.g && x.x.length >= 3 && x.x.every(([h, t]) => h && t?.length > 20), x.id); for (const s of x.s) a.ok(artikel(s) && s !== x.id, x.id + ' -> ' + s); a.ok(!/ß|—|–/.test(JSON.stringify(x)), 'Schreibweise: ' + x.id); }
  for (const [, , bild] of Object.values(BEREICHE)) a.ok(artikel(bild), bild);
});
test('Modelle gibt es wirklich', () => { for (const x of ARTIKEL) for (const m of modelle(x.m)) { if (m.v) a.ok(typeof m.v === 'string' && VORLAGEN[m.v], x.id + ': ' + m.v); if (m.st || m.stoff) a.ok(STOFFE[m.st || m.stoff], x.id); if (m.mu || m.muster) a.ok(MUSTER[m.mu || m.muster], x.id); a.ok(m.v || m.st || m.mu || m.d || m.fig, x.id); } });
test('Kürzel der Artikel gibt es, keines doppelt', () => { const v = ARTIKEL.filter(x => x.b === 'stuecke').flatMap(x => x.v), m = ARTIKEL.filter(x => x.b === 'muster').flatMap(x => x.v); for (const k of v) a.ok(VORLAGEN[k], k); a.equal(new Set(v).size, v.length, 'doppelt: ' + v.filter((k, i) => v.indexOf(k) !== i)); a.equal(new Set(m).size, m.length); for (const k of m) a.ok(MUSTER[k], k); });
test('Zu jedem Stück, Stoff und Muster gibt es einen Artikel', () => {
  for (const t of Object.keys(TYPEN)) a.ok(artikelZu({ typ: t })[0], t); for (const [k, v] of Object.entries(VORLAGEN)) a.ok(artikelZu({ typ: v.typ, vorlage: k })[0]?.b === 'stuecke', k);
  const ohneS = Object.keys(STOFFE).filter(s => !artikel(STOFFWERTE[s]?.[0])), ohneM = Object.keys(MUSTER).filter(m => m !== 'uni' && !artikelZu({ typ: 'hemd', muster: m })[1]); a.deepEqual([ohneS, ohneM], [[], []]);
  a.ok(gehoert(artikel('stoff-denim'), { typ: 'jeans', vorlage: 'jeans', stoff: 'denim' })); a.ok(!gehoert(artikel('stoff-denim'), { typ: 'hemd', vorlage: 'hemd', stoff: 'popeline' }));
});
test('Auswertbare Werte verweisen auf Artikel', () => { for (const [k, [id, w, n, f]] of Object.entries(STOFFWERTE)) { a.ok(STOFFE[k] && artikel(id), k + ' ' + id); a.ok(w >= 0 && w <= 5 && n >= 0 && n <= 3 && f >= 0 && f <= 4, k); } for (const s of Object.values(STILWERTE)) { a.ok(artikel(s.artikel)); s.schuhe.forEach(v => a.ok(VORLAGEN[v], v)); s.muster.forEach(m => a.ok(MUSTER[m], m)); } for (const id of Object.values(REGELN)) a.ok(artikel(id), id); });
test('Suche und Artikel des Tages', () => { a.equal(suche('leinen')[0].id, 'stoff-leinen'); a.ok(suche('motten kaschmir').some(x => x.id === 'pflege-motten')); a.equal(suche('xyzxyz').length, 0); a.ok(suche('pique')[0].id === 'stoff-pique'); a.notEqual(desTages(new Date(2027, 0, 1)), desTages(new Date(2027, 0, 2))); });
