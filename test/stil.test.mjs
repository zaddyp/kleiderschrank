import test from 'node:test'; import a from 'node:assert/strict';
import * as S from '../js/stil.js'; import { stunden, tagAus, art } from '../js/wetter.js'; import { BEISPIELE, TYPEN } from '../js/daten.js'; import { VORLAGEN } from '../js/vorlagen.js'; import { anlassVon } from '../js/sammlung-stil.js';
const T = (gefuehlt, x = {}) => ({ gefuehlt, abends: gefuehlt - 3, regen: 0, regenP: 0, wind: 10, schnee: 0, code: 3, ...x }), WINTER = new Date(2027, 0, 5), SOMMER = new Date(2027, 6, 5);
// Schrank mit jedem Stück der Sammlung
const ALLES = Object.entries(VORLAGEN).map(([id, v]) => ({ id, vorlage: id, typ: v.typ, name: v.name, farbe: v.farbe, muster: v.muster || 'uni', saison: 'ganz', anlass: [...anlassVon(id), 'alltag', 'abend'], getragen: 0 }));
const hole = (k, v) => v.teile.map(i => k.find(x => x.id === i));
test('Geschlecht: Herren bekommen keine Handtasche, Damen keine Krawatte, «Alle» mischt nicht', () => {
  for (const kl of [BEISPIELE, ALLES]) for (const anlass of ['alltag', 'arbeit', 'abend']) for (const t of [-4, 8, 16, 28]) for (const fuer of ['damen', 'herren', 'beide']) for (let i = 0; i < 4; i++) {
    const v = S.vorschlag(kl, { anlass, tag: T(t), datum: t > 15 ? SOMMER : WINTER, fuer }); if (!v) continue; const d = new Set(hole(kl, v).map(S.fuerVon)); if (fuer === 'damen') a.ok(!d.has('herren')); if (fuer === 'herren') a.ok(!d.has('damen')); a.ok(!(d.has('damen') && d.has('herren')));
  }
  a.equal(S.fuerVon({ typ: 'tasche', vorlage: 'handtasche' }), 'damen'); a.equal(S.fuerVon({ typ: 'tasche', vorlage: 'handtasche', fuer: 'beide' }), 'beide'); a.equal(S.fuerVon({ typ: 'tasche', name: 'Clutch rot' }), 'damen'); a.equal(S.fuerVon({ typ: 'hemd', name: 'Herrenhemd' }), 'beide'); a.equal(S.modeFuer(undefined, 'maennlich'), 'herren'); a.equal(S.modeFuer('damen', 'maennlich'), 'damen'); a.equal(S.modeFuer('', 'neutral'), 'beide');
});
test('Wärme passt zur Temperatur', () => {
  a.ok(S.bedarf(-5) > S.bedarf(10) && S.bedarf(10) > S.bedarf(25)); const w = (typ, vorlage) => S.waerme({ typ, vorlage }); a.ok(w('jacke', 'daunenjacke') > w('jacke', 'jeansjacke')); a.ok(w('hemd', 'leinenhemd') < w('hemd', 'flanellhemd')); a.ok(w('tshirt', 'tanktop') < w('tshirt', 'longsleeve'));
  for (let i = 0; i < 30; i++) { const k = hole(ALLES, S.vorschlag(ALLES, { tag: T(-4), datum: WINTER })), h = hole(ALLES, S.vorschlag(ALLES, { tag: T(30), datum: SOMMER })); a.ok(k.some(x => TYPEN[x.typ].zone === 'schicht')); a.ok(!k.some(x => ['shorts', 'sandale'].includes(x.typ))); a.ok(!h.some(x => ['mantel', 'pullover', 'boots'].includes(x.typ)), h.map(x => x.vorlage).join()); }
});
test('Regen: kein Wildleder, lieber etwas Dichtes', () => { let dicht = 0; for (let i = 0; i < 30; i++) { const v = S.vorschlag(ALLES, { tag: T(9, { regen: 8, regenP: 90, code: 63 }), datum: WINTER }), k = hole(ALLES, v), s = k.find(x => TYPEN[x.typ].zone === 'schuhe'); a.ok(!['wildleder', 'nubuk'].includes(VORLAGEN[s.vorlage].stoff)); a.notEqual(s.typ, 'sandale'); dicht += v.gruende.some(g => g.id === 'regen'); a.ok(v.gruende.some(g => g.id === 'regen') || v.tipps.some(t => /Schirm/.test(t))); } a.ok(dicht > 18, 'dicht: ' + dicht); });
test('Begründung, leere Schränke, Wäsche und neuer Vorschlag', () => {
  const v = S.vorschlag(BEISPIELE, { saison: 'kalt' }); a.ok(v.gruende.length >= 1 && v.gruende.length <= 4); a.equal(new Set(v.teile).size, v.teile.length); a.equal(S.vorschlag([], {}), null); a.equal(S.vorschlag(BEISPIELE.map(x => ({ ...x, wasch: true })), {}), null);
  const o = { tag: T(20), datum: SOMMER }; let anders = 0; for (let i = 0; i < 10; i++) { const x = S.vorschlag(ALLES, o), y = S.vorschlag(ALLES, { ...o, meide: x.teile }); anders += x.teile.join() !== y.teile.join(); } a.ok(anders >= 9);
});
test('Was fehlt', () => {
  const ohne = BEISPIELE.filter(x => !['mantel', 'jacke'].includes(x.typ)), f = S.fehlt(ohne, { fuer: 'herren', n: 6 }); a.ok(f.some(x => x.id === 'regen') && f.some(x => x.id === 'kalt')); for (const x of f) { a.ok(VORLAGEN[x.stueck.vorlage]); a.notEqual(S.fuerVon(x.stueck), 'damen'); }
  const g = S.fehlt(ohne, { fuer: 'herren', n: 6, weg: ['regen'] }); a.ok(!g.some(x => x.id === 'regen')); a.deepEqual(S.fehlt([], {}), []); a.ok(S.fehlt(ALLES, { fuer: 'damen' }).every(x => x.neu > 0));
});
test('Vorhersage umrechnen', () => {
  const time = [], t1 = [], t2 = [], r = [], c = []; for (let d = 1; d <= 2; d++) for (let h = 0; h < 24; h++) { time.push(`2027-01-0${d}T${String(h).padStart(2, '0')}:00`); t1.push(d === 1 ? h / 2 : null); t2.push(5); r.push(d === 1 && h === 12 ? 2 : 0); c.push(d === 1 && h === 12 ? 63 : 1); }
  const j = { hourly: { time, temperature_2m_meteoswiss_icon_seamless: t1, temperature_2m_best_match: t2, precipitation_best_match: r, weather_code_best_match: c, precipitation_probability_best_match: r.map(x => x * 40) } }, h = stunden(j), jetzt = new Date(2026, 11, 31), x = tagAus(h, '2027-01-01', jetzt), y = tagAus(h, '2027-01-02', jetzt);
  a.equal(h.length, 48); a.deepEqual([x.min, x.max, x.gefuehlt, x.regen, x.regenP, x.text, x.ms], [0, 12, 7, 2, 80, 'Regen', true]); a.deepEqual([y.max, y.text, y.ms], [5, 'Teils sonnig', false]); a.equal(tagAus(h, '2027-01-03', jetzt), null); a.ok(tagAus(h, '2027-01-01', new Date(2027, 0, 1, 23))); a.throws(() => stunden({})); a.equal(art(999).icon, 'wolke');
});
