import test from 'node:test'; import a from 'node:assert/strict';
import * as R from '../js/sicherung.js';
const J = Date.UTC(2027, 0, 20), tag = n => J - n * R.TAG, k = (n, seit, x = {}) => Array.from({ length: n }, (_, i) => ({ id: 'k' + i, seit, ...x })), s = o => R.pruef(o, J);
test('Nur Eigenes zählt', () => { a.equal(R.faellig(s({ seit: tag(90) }), k(20, tag(90), { beispiel: true }), [], J), false); a.equal(R.faellig(s({ seit: tag(90) }), k(20, tag(90), { test: true }), [], J), false); a.equal(R.faellig(s({ seit: tag(14) }), [], [{ id: 'l' }], J), true); });
test('Abstand, viele neue Stücke und Nie', () => {
  a.equal(R.faellig(s({ seit: tag(13) }), k(3, tag(13)), [], J), false); a.equal(R.faellig(s({ seit: tag(14) }), k(3, tag(14)), [], J), true); a.equal(R.faellig(s({ seit: tag(7), tage: 7 }), k(1, 1), [], J), true);
  a.equal(R.faellig(s({ seit: tag(0) }), k(10, tag(0)), [], J), true); a.equal(R.faellig(s({ am: tag(2), seit: tag(1) }), k(10, tag(5)), [], J), false, 'alte Stücke sind nicht neu');
  a.equal(R.faellig(s({ seit: tag(99), tage: 0 }), k(30, 1), [], J), false); a.equal(R.faellig(s({ am: tag(99) }), k(30, tag(100)), [], J), false, 'ohne Änderung keine Erinnerung');
});
test('Später schiebt auf', () => { const z = s({ seit: tag(20), pause: J + R.PAUSE }); a.equal(R.melden(z, k(1, 1), [], J), false); a.equal(R.faellig(z, k(1, 1), [], J), true); a.equal(R.melden(z, k(1, 1), [], J + R.PAUSE), true); });
test('Unsinn im Speicher und verstellte Uhr', () => { a.deepEqual(s(undefined), { am: 0, seit: 0, pause: 0, tage: 14 }); a.deepEqual(s({ am: J * 2, seit: 'x', pause: J * 9, tage: 5 }), { am: J, seit: 0, pause: J + R.PAUSE, tage: 14 }); });
test('Was zählt', () => { a.ok(R.zaehlt('kleider')); a.ok(R.zaehlt('info', 'schrank')); a.ok(!R.zaehlt('info', 'app')); a.ok(!R.zaehlt('katalog')); });
test('Texte', () => { a.match(R.text(s({}), k(1, 1), []), /1 Teil liegt nur/); a.match(R.text(s({ am: tag(3), seit: tag(1) }), k(2, tag(1)), []), /17\. Januar 2027\. Seither kamen 2 Teile dazu/); a.match(R.text(s({ am: tag(3) }), k(2, tag(9)), []), /nichts dazugekommen/); });
