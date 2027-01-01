// Rechenregeln ohne Oberfläche, geprüft in test/logik.test.mjs
import { TYPEN } from './daten.js';
import { FACH } from './schrankdesign.js';

export const nurZiffern = s => String(s || '').replace(/\D/g, '');
/** Prüfziffer von EAN-8, UPC-A, EAN-13 und GTIN-14 */
export function gtinOk(s) {
  const z = nurZiffern(s); if (![8, 12, 13, 14].includes(z.length)) return false;
  const sum = [...z.slice(0, -1)].reverse().reduce((a, c, i) => a + c * (i % 2 ? 1 : 3), 0); return (10 - sum % 10) % 10 === +z.at(-1);
}
/** Ordnet eine Eingabe ein: Artikelnummer (4/3/3 und länger) oder Strichcode */
export function nummer(s) {
  const t = String(s || '').trim(), z = nurZiffern(t);
  const m = t.match(/(?:^|\D)(\d{4})[\/\-. ](\d{3})(?:[\/\-. ](\d{3}))?(?:[\/\-. ](\d{2}))?(?:\D|$)/);
  if (m) return { art: 'artikel', nr: [m[1], m[2], m[3]].filter(Boolean).join('/'), modell: m[1] + m[2] };
  if (gtinOk(z) && z.length === t.replace(/\s/g, '').length) return { art: 'gtin', nr: z.replace(/^0(?=\d{12}$)/, ''), intern: /^2/.test(z.padStart(13, '0')) || /^0[24]/.test(z.padStart(13, '0')) };
  if (/^\d{7}$|^\d{10}$/.test(z) && z === t.replace(/\s/g, '')) return { art: 'artikel', nr: [z.slice(0, 4), z.slice(4, 7), z.slice(7)].filter(Boolean).join('/'), modell: z.slice(0, 7) };
  return t ? { art: 'frei', nr: t } : null;
}
/** Treffer in der privaten Datei. Exakt vor Modell, sonst null */
export function finde(liste, eingabe) {
  const n = nummer(eingabe); if (!n) return null;
  if (n.art === 'gtin') return liste.find(x => nurZiffern(x.ean).replace(/^0(?=\d{12}$)/, '') === n.nr) || null;
  if (n.art === 'frei') return liste.find(x => String(x.nr || '').toLowerCase() === n.nr.toLowerCase()) || null;
  return liste.find(x => nurZiffern(x.nr) === nurZiffern(n.nr)) || liste.find(x => nurZiffern(x.nr).startsWith(n.modell)) || null;
}

/** EAN-13 aus einer Bildzeile (0 = schwarz, 255 = weiss) */
const L = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112'], G = L.map(s => [...s].reverse().join('')), PAR = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
function ziffer(r, nurL) {
  const s = r[0] + r[1] + r[2] + r[3]; let best = null, e0 = .16, e1 = 9;
  for (const [k, T] of nurL ? [['L', L]] : [['L', L], ['G', G]]) T.forEach((p, d) => { let e = 0; for (let i = 0; i < 4; i++) e += Math.abs(r[i] / s * 7 - p[i]) / 7; if (e < e0) { e1 = e0; e0 = e; best = { d, k }; } else e1 = Math.min(e1, e); });
  return best && e1 - e0 > .02 ? best : null;
}
export function eanZeile(z) {
  const n = z.length, w = Math.max(8, n >> 4), sum = new Float64Array(n + 1); for (let i = 0; i < n; i++) sum[i + 1] = sum[i] + z[i];
  let lo = 255, hi = 0; for (const v of z) { if (v < lo) lo = v; if (v > hi) hi = v; } if (hi - lo < 40) return null;
  const runs = []; let c = -1;
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - w), b = Math.min(n, i + w), m = (sum[b] - sum[a]) / (b - a), s = z[i] < Math.min(m, (lo + 3 * hi) / 4) ? 1 : 0; if (s === c) runs.at(-1).n++; else { runs.push({ s, n: 1 }); c = s; } }
  for (const R of [runs, [...runs].reverse()]) for (let i = 1; i + 58 < R.length; i++) {
    if (!R[i].s) continue; const q = R.slice(i, i + 59).map(x => x.n), mod = q.reduce((a, b) => a + b) / 95;
    if (R[i - 1].n < mod * 4 || [q[0], q[1], q[2], q[56], q[57], q[58]].some(v => v < mod * .4 || v > mod * 2)) continue;
    let par = '', out = ''; const les = (at, nurL) => { const d = ziffer(q.slice(at, at + 4), nurL); if (!d) return false; par += nurL ? '' : d.k; out += d.d; return true; };
    let ok = true; for (let k = 0; k < 6 && ok; k++) ok = les(3 + k * 4); for (let k = 0; k < 6 && ok; k++) ok = les(32 + k * 4, true); if (!ok) continue;
    const f = PAR.indexOf(par); if (f >= 0 && gtinOk(f + out)) return f + out;
  }
  return null;
}

/* Farben: einfache Regeln aus der Farblehre */
export function hsl(f) { const [r, g, b] = [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)), h = M === r ? (g - b) / d % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, s, l]; }
export const neutral = f => { const [h, s, l] = hsl(f); return s < .2 || l < .17 || l > .88 || h > 200 && h < 245 && l < .42 || h > 22 && h < 48 && s < .56; };
export function farbregel(teile) {
  const b = teile.filter(x => !neutral(x.farbe)), m = teile.filter(x => x.muster && !['uni', 'strick'].includes(x.muster)).length; let p = 0, t;
  if (!b.length) { p = 2; t = 'Lauter ruhige Töne, das passt immer.'; } else if (b.length === 1) { p = 3; t = 'Eine Farbe als Akzent, der Rest bleibt ruhig.'; }
  else { const d = Math.max(...b.flatMap(x => b.map(y => { const a = Math.abs(hsl(x.farbe)[0] - hsl(y.farbe)[0]); return Math.min(a, 360 - a); }))); if (d < 40) { p = 2.5; t = 'Verwandte Farbtöne, Ton in Ton.'; } else if (d > 150) { p = 1; t = 'Gegensätzliche Farben, ein kräftiger Auftritt.'; } else { p = -1; t = 'Mehrere Farben ohne klare Verbindung.'; } }
  if (m > 1) { p -= 2; t = 'Mehrere Muster zusammen wirken unruhig.'; } return { p, t };
}
const zone = x => TYPEN[x.typ].zone;
/** Look-Vorschlag: probiert zufällige Kombinationen, wertet Farben, Anlass und lange nicht getragene Stücke */
export function vorschlag(alle, { anlass = 'alltag', saison = 'kalt' } = {}, zufall = Math.random) {
  const gut = alle.filter(x => !x.wasch && (x.saison === 'ganz' || x.saison === saison) && (x.anlass || []).includes(anlass)), aus = z => gut.filter(x => zone(x) === z), eins = a => a[Math.floor(zufall() * a.length)];
  const Z = Object.fromEntries(['oben', 'schicht', 'unten', 'ganz', 'schuhe', 'acc'].map(z => [z, aus(z)])); if (!Z.ganz.length && !(Z.oben.length && Z.unten.length)) return null;
  const tage = x => x.zuletzt ? Math.min(60, (Date.now() - x.zuletzt) / 864e5) : 60; let best = null;
  for (let i = 0; i < 60; i++) {
    const g = Z.ganz.length && (!(Z.oben.length && Z.unten.length) || zufall() < .2), t = g ? [eins(Z.ganz)] : [eins(Z.oben), eins(Z.unten)];
    if (Z.schicht.length && (saison === 'kalt' || zufall() < .4)) t.push(eins(Z.schicht)); if (Z.schuhe.length) t.push(eins(Z.schuhe)); if (Z.acc.length && zufall() < .5) t.push(eins(Z.acc));
    const r = farbregel(t), p = r.p + t.reduce((s, x) => s + tage(x), 0) / t.length / 60 + zufall() * .8; if (!best || p > best.p) best = { p, teile: t.map(x => x.id), grund: r.t };
  }
  return best;
}
export const proTragen = x => x.preis && x.getragen ? x.preis / x.getragen : null;

/** Eingeräumt: liegt im Schrank und steht damit für Anprobe und Looks bereit. raus = erfasst, aber noch ohne Platz */
export const imSchrank = x => !x.raus;
/** Wo ein Stück gerade ist: 'schrank', 'getragen' (Kleiderständer oder Stuhl) oder 'wasch' (Wäschekorb) */
export const zustand = x => x.wasch ? 'wasch' : x.staender ? 'getragen' : 'schrank';
/** Legt ein Stück an einen anderen Ort. Aus der Wäsche kommt es sauber zurück, der Zähler beginnt neu */
export function setzZustand(x, z) { if (x.wasch && z !== 'wasch') delete x.seitWasch; delete x.wasch; delete x.staender; if (z === 'wasch') x.wasch = true; if (z === 'getragen') x.staender = true; return x; }
/** Wohin ein Stück nach dem Tragen kommt: Socken und Unterwäsche in die Wäsche, Schuhe und Accessoires zurück in den Schrank */
export const nachTragen = x => x.typ === 'waesche' ? 'wasch' : ['schuhe', 'acc'].includes(zone(x)) ? 'schrank' : 'getragen';

/** Das Fach, in das ein Stück von selbst käme. voll: wie viele Stücke schon in jedem Fach sind */
export function fachFuer(x, module, voll = module.map(() => 0)) {
  const hat = o => module.map((m, i) => i).filter(i => FACH[module[i].typ].orte.includes(o)), o = TYPEN[x.typ].ort; let c = hat(o); if (['mantel', 'kleid'].includes(x.typ)) { const l = c.filter(i => module[i].typ === 'stange'); if (l.length) c = l; }
  // Fächer, die ganz für diese Art da sind, kommen vor gemischten
  if (o !== 'stange') { const nur = c.filter(i => FACH[module[i].typ].orte[0] === o); if (nur.length) c = nur; }
  if (!c.length) c = hat('boden').concat(hat('schub')); if (!c.length) c = module.map((_, i) => i); return c.length ? c.reduce((a, b) => voll[b] / module[b].b < voll[a] / module[a].b ? b : a) : -1;
}
/** Verteilt die eingeräumten Stücke auf die Fächer. Was keinen Platz findet, steht unter «ohne» */
export function einraeumen(kleider, schrank) {
  const M = schrank.module, out = M.map(() => []), ohne = [];
  for (const x of kleider) { if (!imSchrank(x) || zustand(x) !== 'schrank') continue; const i = Number.isInteger(x.fach) && M[x.fach] ? x.fach : fachFuer(x, M, out.map(f => f.length)); i < 0 ? ohne.push(x) : out[i].push(x); }
  return { faecher: out, ohne };
}

/** Angaben eines Scans aus einer Sicherung prüfen: Umriss 0..1, Breite in Metern */
export function pruefScan(s) {
  if (!s || typeof s !== 'object') return null; const o = { v: 1 }, k = s.kontur;
  if (Array.isArray(k) && k.length >= 12 && k.length <= 400 && k.every(p => Array.isArray(p) && p.length === 2 && p.every(v => Number.isFinite(v) && v >= 0 && v <= 1))) o.kontur = k; if (Number.isFinite(s.b) && s.b >= .05 && s.b <= 2.5) o.b = s.b; return o;
}
