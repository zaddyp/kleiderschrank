// Reisen: Looks auf die Tage verteilen und daraus die Packliste ableiten. Nur Regeln, geprüft in test/planer.test.mjs
// Die Looks einer Reise sind die geplanten Looks im Kalender zwischen von und bis, es gibt sie nur dort.
// Form: { id, name, von, bis, saison, anlass, extra: [Stück-Ids], ohne: [Schlüssel], eigen: [{ id, t }], ok: [Schlüssel] }
import { TYPEN, ZONEN, SAISON, ANLASS } from './daten.js';
import { spanne, eintrag, istTag, plus } from './kalender.js';
export const MAXTAGE = 60;
export const tage = r => spanne(r.von, r.bis, MAXTAGE);
/** Was fast immer mitkommt: [Schlüssel, Text aus Anzahl Tagen, nur bei dieser Saison] */
const WASCHEN = 8, BASIS = [
  ['unterwaesche', n => `${Math.min(n + 1, WASCHEN)}× Unterwäsche`], ['socken', n => `${Math.min(n + 1, WASCHEN)} Paar Socken`], ['schlaf', () => 'Schlafkleidung'], ['necessaire', () => 'Necessaire'], ['medi', () => 'Medikamente'],
  ['lader', () => 'Ladegerät'], ['ausweis', () => 'Ausweis und Karten'], ['sonne', () => 'Sonnencreme', 'warm'], ['regen', () => 'Regenschirm'],
];
/** Stücke nach Art mit den Tagen, an denen sie dran sind, dann Grundausstattung und Eigenes */
export function packliste(r, kal, looks, kleider) {
  const T = tage(r), m = new Map(), dazu = (id, t) => { if (!m.has(id)) m.set(id, []); if (t && !m.get(id).includes(t)) m.get(id).push(t); };
  for (const t of T) for (const l of eintrag(kal, t).plan) for (const id of looks.find(q => q.id === l)?.teile || []) dazu(id, t);
  for (const id of r.extra) dazu(id);
  const stuecke = Object.keys(ZONEN).flatMap(z => kleider.filter(x => m.has(x.id) && TYPEN[x.typ].zone === z).map(x => ({ key: 's:' + x.id, x, zone: z, tage: m.get(x.id), extra: r.extra.includes(x.id) })));
  const basis = BASIS.filter(([k, , s]) => !r.ohne.includes(k) && (!s || s === r.saison)).map(([k, f]) => ({ key: 'b:' + k, t: f(T.length) })), eigen = r.eigen.map(e => ({ key: 'e:' + e.id, t: e.t }));
  const alle = [...stuecke, ...basis, ...eigen]; return { stuecke, basis, eigen, zahl: alle.length, gepackt: alle.filter(e => r.ok.includes(e.key)).length };
}
/** Füllt Tage ohne Look so, dass wenig mitkommt: Hosen, Jacken und Schuhe mehrmals, Oberteile möglichst frisch. Gibt { tag: lookId } zurück */
export function fuelle(r, kal, looks, kleider) {
  const st = id => kleider.find(x => x.id === id), zone = id => TYPEN[st(id).typ].zone, gut = looks.map(l => ({ id: l.id, anlass: l.anlass, teile: l.teile.filter(st) })).filter(l => l.teile.some(i => zone(i) === 'ganz') || ['oben', 'unten'].every(z => l.teile.some(i => zone(i) === z)))
    .filter(l => (!r.anlass || l.anlass === r.anlass) && l.teile.every(i => st(i).saison === 'ganz' || !st(i).saison || st(i).saison === r.saison)), T = tage(r), out = {};
  if (!gut.length) return out; const plan = t => out[t] ? [out[t]] : eintrag(kal, t).plan, teile = id => looks.find(l => l.id === id)?.teile.filter(st) || [];
  for (const t of T) {
    if (plan(t).length) continue; const dabei = new Map(r.extra.map(i => [i, 0])); for (const q of T) for (const i of plan(q).flatMap(teile)) dabei.set(i, (dabei.get(i) || 0) + 1);
    const nah = new Set([plus(t, -1), plus(t, 1)].flatMap(plan)), kosten = l => l.teile.reduce((s, i) => s + (dabei.has(i) ? 0 : 1) + (['oben', 'ganz'].includes(zone(i)) ? 2.5 * (dabei.get(i) || 0) : 0) + (st(i).wasch ? 1 : 0), 0) + (nah.has(l.id) ? 4 : 0);
    out[t] = gut.reduce((a, b) => kosten(b) < kosten(a) ? b : a).id;
  }
  return out;
}
/** Winterhalbjahr oder Sommerhalbjahr als Vorgabe */
export const saisonVon = t => [10, 11, 12, 1, 2, 3].includes(+t.slice(5, 7)) ? 'kalt' : 'warm';
export function pruef(r) {
  if (!r || !istTag(r.von) || !istTag(r.bis) || r.bis < r.von) return null; const ids = a => (Array.isArray(a) ? a : []).filter(i => typeof i === 'string' && i.length <= 70).slice(0, 300);
  return { id: /^[\w-]{1,60}$/.test(r.id || '') ? r.id : 'r' + Math.random().toString(36).slice(2), name: String(r.name || 'Reise').slice(0, 60), von: r.von, bis: r.bis < plus(r.von, MAXTAGE - 1) ? r.bis : plus(r.von, MAXTAGE - 1), saison: r.saison !== 'ganz' && Object.hasOwn(SAISON, r.saison ?? '') ? r.saison : saisonVon(r.von), anlass: Object.hasOwn(ANLASS, r.anlass ?? '') ? r.anlass : '',
    extra: ids(r.extra), ohne: ids(r.ohne), ok: ids(r.ok), eigen: (Array.isArray(r.eigen) ? r.eigen : []).filter(e => /^[\w-]{1,40}$/.test(e?.id || '') && e.t).slice(0, 200).map(e => ({ id: e.id, t: String(e.t).slice(0, 80) })) };
}
