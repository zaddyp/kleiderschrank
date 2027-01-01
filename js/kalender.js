// Kalender: geplante und getragene Looks pro Tag. Nur Regeln, ohne Oberfläche, geprüft in test/planer.test.mjs
// Form: { 'JJJJ-MM-TT': { plan: [Look-Ids], an: [Ids der getragenen Stücke], looks: [Ids der getragenen Looks] } }
const zwei = n => String(n).padStart(2, '0');
/** Tag nach der Uhr des Geräts */
export const tag = (d = new Date()) => `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;
/** Mittag, damit die Zeitumstellung keinen Tag verschiebt */
export const alsDatum = t => { const [j, m, d] = t.split('-').map(Number); return new Date(j, m - 1, d, 12); };
export const plus = (t, n) => { const d = alsDatum(t); d.setDate(d.getDate() + n); return tag(d); };
export const istTag = t => typeof t === 'string' && /^\d{4}-\d\d-\d\d$/.test(t) && tag(alsDatum(t)) === t;
/** Alle Tage von bis, höchstens max */
export function spanne(von, bis, max = 60) { const o = []; for (let t = von; t <= bis && o.length < max; t = plus(t, 1)) o.push(t); return o; }
/** Ganze Wochen eines Monats «JJJJ-MM», Montag zuerst */
export function monat(m) {
  const a = alsDatum(m + '-01'), ende = new Date(a.getFullYear(), a.getMonth() + 1, 0, 12), vor = (a.getDay() + 6) % 7, nach = (7 - ende.getDay()) % 7;
  return spanne(plus(tag(a), -vor), plus(tag(ende), nach));
}
export const monatPlus = (m, n) => { const d = alsDatum(m + '-01'); d.setMonth(d.getMonth() + n); return tag(d).slice(0, 7); };

const LEER = Object.freeze({ plan: [], an: [], looks: [] });
export const eintrag = (k, t) => ({ ...LEER, ...k[t] });
function setz(k, t, e) { if (e.plan.length || e.an.length || e.looks.length) k[t] = e; else delete k[t]; }
export function plane(k, t, look) { const e = eintrag(k, t); if (!e.plan.includes(look)) setz(k, t, { ...e, plan: [...e.plan, look] }); }
export function entplane(k, t, look) { const e = eintrag(k, t); setz(k, t, { ...e, plan: e.plan.filter(i => i !== look) }); }
/** Trägt Stücke als getragen ein und gibt jene zurück, die an diesem Tag neu sind: nur sie zählen */
export function trage(k, t, ids, look) {
  const e = eintrag(k, t), neu = [...new Set(ids)].filter(i => !e.an.includes(i));
  setz(k, t, { ...e, an: [...e.an, ...neu], looks: look && !e.looks.includes(look) ? [...e.looks, look] : e.looks }); return neu;
}
/** Nimmt Stücke eines Tages zurück. Ein Look bleibt genannt, solange noch ein Teil davon eingetragen ist. teileVon: Look-Id zu Teilen */
export function streiche(k, t, ids, teileVon = () => []) {
  const e = eintrag(k, t), weg = e.an.filter(i => ids.includes(i)), an = e.an.filter(i => !ids.includes(i));
  setz(k, t, { ...e, an, looks: e.looks.filter(l => teileVon(l).some(i => an.includes(i))) }); return weg;
}
const letzter = (k, f) => Object.keys(k).filter(t => f(eintrag(k, t))).sort().at(-1) || null;
export const stueckZuletzt = (k, id) => letzter(k, e => e.an.includes(id));
export const lookZuletzt = (k, id) => letzter(k, e => e.looks.includes(id));
/** Kleider von früher haben nur «zuletzt»: daraus die ersten Einträge machen */
export function ausKleidern(kleider) { const k = {}; for (const x of kleider) if (x.zuletzt) trage(k, tag(new Date(x.zuletzt)), [x.id]); return k; }
/** Look, der genau aus diesen Teilen besteht */
export const lookAus = (looks, ids, da = () => true) => looks.find(l => { const t = l.teile.filter(da); return t.length > 1 && t.length === ids.length && t.every(i => ids.includes(i)); })?.id;
/** Aus einer Sicherung: nur gültige Tage und Ids */
export function pruef(k) {
  const o = {}, ids = a => [...new Set((Array.isArray(a) ? a : []).filter(i => typeof i === 'string' && i.length <= 60))].slice(0, 60);
  if (k && typeof k === 'object') for (const [t, e] of Object.entries(k).slice(0, 20000)) if (istTag(t)) setz(o, t, { plan: ids(e?.plan), an: ids(e?.an), looks: ids(e?.looks) }); return o;
}
