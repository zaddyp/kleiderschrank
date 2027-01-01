// Regeln für Kalender und Reisen: node --test test/planer.test.mjs
import test from 'node:test'; import a from 'node:assert/strict';
import * as K from '../js/kalender.js'; import * as R from '../js/reise.js'; import { BEISPIELE, LOOKS } from '../js/daten.js';
test('Tage: Monat beginnt am Montag, Zeitumstellung und Schaltjahr', () => {
  const m = K.monat('2027-01'); a.equal(m[0], '2026-12-28'); a.equal(m.at(-1), '2027-01-31'); a.equal(m.length % 7, 0); a.equal(K.monat('2027-02').length, 28); a.equal(K.monat('2027-08').at(-1), '2027-09-05');
  a.equal(K.plus('2027-03-27', 2), '2027-03-29'); a.equal(K.plus('2028-02-28', 1), '2028-02-29'); a.equal(K.monatPlus('2026-12', 1), '2027-01'); a.equal(K.istTag('2027-02-30'), false); a.equal(K.spanne('2027-01-01', '2029-01-01').length, 60);
});
test('Getragen zählt pro Tag einmal und lässt sich zurücknehmen', () => {
  const k = {}; a.deepEqual(K.trage(k, '2027-01-01', ['a', 'b'], 'l'), ['a', 'b']); a.deepEqual(K.trage(k, '2027-01-01', ['b', 'c']), ['c']); K.trage(k, '2027-01-03', ['a']); a.equal(K.stueckZuletzt(k, 'a'), '2027-01-03'); a.equal(K.lookZuletzt(k, 'l'), '2027-01-01');
  const t = () => ['a', 'b']; a.deepEqual(K.streiche(k, '2027-01-01', ['a', 'x'], t), ['a']); a.deepEqual(k['2027-01-01'].looks, ['l']); K.streiche(k, '2027-01-01', ['b'], t); a.deepEqual(k['2027-01-01'].looks, []); K.streiche(k, '2027-01-01', ['c'], t); a.equal(k['2027-01-01'], undefined);
});
test('Planen doppelt geht nicht, leere Tage verschwinden, Sicherung wird geprüft', () => {
  const k = {}; K.plane(k, '2027-01-02', 'l'); K.plane(k, '2027-01-02', 'l'); a.deepEqual(k['2027-01-02'].plan, ['l']); K.entplane(k, '2027-01-02', 'l'); a.deepEqual(k, {});
  a.deepEqual(K.pruef({ x: {}, '2027-13-01': { an: ['a'] }, '2027-01-01': { an: ['a', 5, 'a'], plan: 'l' }, '2027-01-02': null }), { '2027-01-01': { plan: [], an: ['a'], looks: [] } }); a.deepEqual(K.pruef(null), {});
  a.equal(R.pruef({ von: '2027-01-05', bis: '2027-01-01' }), null); a.equal(R.pruef({ von: '2027-07-01', bis: '2029-01-01', saison: 'x' }).saison, 'warm'); a.equal(R.tage(R.pruef({ von: '2027-07-01', bis: '2029-01-01' })).length, 60);
});
test('Packliste: jedes Stück einmal mit seinen Tagen, Füllen passt zum Wetter und nimmt wenig mit', () => {
  const r = R.pruef({ id: 'r', von: '2027-01-04', bis: '2027-01-07', saison: 'kalt', extra: ['b25'] }), k = {}; K.plane(k, '2027-01-04', 'l1'); K.plane(k, '2027-01-05', 'l3'); K.plane(k, '2027-02-05', 'l2');
  const p = R.packliste(r, k, LOOKS, BEISPIELE), ids = p.stuecke.map(s => s.x.id); a.equal(new Set(ids).size, ids.length); a.deepEqual(p.stuecke.find(s => s.x.id === 'b22').tage, ['2027-01-04', '2027-01-05']); a.ok(ids.includes('b25')); a.ok(!ids.includes('b2')); a.ok(!p.basis.some(b => b.key === 'b:sonne')); a.match(p.basis[0].t, /^5×/);
  const f = R.fuelle(r, k, LOOKS, BEISPIELE); a.deepEqual(Object.keys(f), ['2027-01-06', '2027-01-07']); a.ok(Object.values(f).every(l => l !== 'l2'), 'Sommerlook im Winter'); a.notEqual(f['2027-01-06'], 'l3', 'zweimal hintereinander');
  a.deepEqual(R.fuelle({ ...r, anlass: 'sport' }, k, LOOKS, BEISPIELE), {});
});
