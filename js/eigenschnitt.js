// Aus dem Umriss eines gescannten Stücks ein eigenes Schnittmuster machen und den Stoff fallen lassen.
import { rechne, rahmen, schreib, lies } from './rechnen.js';
const UNTEN = ['hose', 'jeans', 'shorts', 'rock'];
/** Höchster Punkt des Umrisses an der Stelle x */
const oben = (P, x) => { let t = -9; for (let i = 0; i < P.length; i++) { const [a, c] = P[i], [d, e] = P[(i + 1) % P.length]; if ((a > x) !== (d > x)) t = Math.max(t, c + (x - a) / (d - a) * (e - c)); } return t; };
/** Breite in Metern, wenn sie nicht gemessen wurde: über die übliche Länge, denn die Spannweite hängt davon ab, wie die Ärmel liegen */
export function breiteAus(kontur, art, lang) { const xs = kontur.map(p => p[0]), ys = kontur.map(p => p[1]); return Math.min(1.9, lang * (Math.max(...xs) - Math.min(...xs)) * art / (Math.max(...ys) - Math.min(...ys))); }
/** Schnitt aus dem Umriss. kontur: Punkte 0..1 im Foto (y nach unten), art: Breite/Höhe des Fotos, b: Breite des Stücks in Metern */
export function schnittAus(kontur, art, b, typ) {
  const xs = kontur.map(p => p[0]), ys = kontur.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), m = b / (x1 - x0), my = m / art, H = (y1 - y0) * my, unten = UNTEN.includes(typ); if (!(H > .1 && H < 2.2)) return null;
  // Mitte aus dem Rumpf, nicht aus den Ärmeln
  const quer = v => { const s = []; for (let i = 0; i < kontur.length; i++) { const [a, c] = kontur[i], [d, e] = kontur[(i + 1) % kontur.length]; if ((c > v) !== (e > v)) s.push(a + (v - c) / (e - c) * (d - a)); } return s; }, mitten = [.6, .7, .8].map(t => quer(y0 + (y1 - y0) * t)).filter(s => s.length > 1).map(s => (Math.min(...s) + Math.max(...s)) / 2), cx = mitten.length ? mitten.reduce((a, c) => a + c, 0) / mitten.length : (x0 + x1) / 2;
  let P = kontur.map(([x, y]) => [(x - cx) * m, -(y - y0) * my]), dy = 0, klemmen, buegel, naht;
  if (unten) {
    const br = Math.max(...P.filter(p => p[1] > -.03).map(p => Math.abs(p[0]))), n = Math.max(.08, br * .8), k = [-n, n].map(x => [x, oben(P, x)]); if (k.some(q => q[1] < -.12)) return null;
    klemmen = k.map(([x, y]) => [x, y, 1, .004, -y]); naht = ([x, y]) => y > -H * .93 && !(y > -.035 && Math.abs(x) < br * .97);
  } else {
    // Der Bügel folgt der Schulterlinie des Fotos
    const hals = Math.min(.085, b * .2), hoch = x => Math.min(oben(P, x), oben(P, -x)); let aus = Math.min(.2, Math.max(hals + .05, b * .32)); dy = hoch(hals);
    // Kapuze: Der Umriss fällt neben dem Hals steil ab. Dann liegt die Schulter tiefer, und die Kapuze bleibt oben stehen wie im Foto
    let schulter = 0; for (let x = hals; x < .19; x += .01) if (hoch(x) - hoch(x + .02) > .07) schulter = x + .03; const kapuze = schulter && -hoch(schulter) > .1; if (kapuze) { aus = Math.max(aus, Math.min(.18, schulter + .02)); dy = hoch(schulter) + .03; } while (!kapuze && aus > hals + .03 && hoch(aus + .014) < dy - .075) aus -= .005; if (dy < -H * (kapuze ? .45 : .3)) return null; P = P.map(([x, y]) => [x, y - dy]);
    const mi = (hals + aus) / 2, h1 = kapuze ? Math.min(-.022, hoch(mi)) : Math.min(0, hoch(mi)), h2 = Math.min(h1 - .004, hoch(aus)); if (h2 < -.2) return null; const tief = Math.min(...P.map(p => p[1]));
    buegel = { r: .017, z: .02, p: [[0, -.012], [hals, -.016], [mi, h1 - .016], [aus, h2 - .017]].map(([x, y]) => [x, y - (kapuze ? .022 : 0)]) }; klemmen = [.15, .55, .9].flatMap(t => { const x = hals + (aus - hals) * t; return [-x, x].map(q => [q, kapuze ? Math.min(-.02, oben(P, q)) : oben(P, q)]); }); if (kapuze) for (const x of [-.9, -.45, 0, .45, .9]) klemmen.push([x * hals, Math.max(.03, oben(P, x * hals) * .3), 1, .03 * Math.sqrt(1.05 - x * x), 0, 1]); /* hält Vorder- und Rückteil der Kapuze auseinander */ naht = ([x, y]) => y > tief + H * .06 && (kapuze || !(Math.abs(x) < hals && y > -.16));
  }
  const n = P.length, a = P.map((p, i) => { const q = P[(i + 1) % n]; return naht([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]) ? 1 : 0; }), s = a.findIndex((v, i) => v !== a[(i + n - 1) % n]); if (s < 0) return null;
  const k = []; for (let i = 0; i < n; i++) { const j = (s + i) % n, q = P[(j + 1) % n]; if (k.length && k.at(-1).naht === a[j]) k.at(-1).p.push(q); else k.push({ p: [P[j], q], naht: a[j] }); }
  return { art: unten ? 'hose' : 'oberteil', m: {}, kontur: k, hinten: k, klemmen, ...(buegel && { buegel }), steif: ['rock', 'kleid'].includes(typ) ? 1e-6 : 2e-5, foto: [-cx * m, -(1 - y0) * my - dy, m, my] };
}
/** Ergebnis brauchbar? Nichts ausgerissen, nichts zusammengefallen */
export function stabil(M, s) { const [x, y, b, h] = rahmen(s); let lo = 1e9; for (let i = 0; i < M.X.length; i += 3) { const [u, v, w] = [M.X[i], M.X[i + 1], M.X[i + 2]]; if (!(Math.abs(u) < b * .9 + .1 && v < .25 && v > y - h * .35 - .05 && Math.abs(w) < .4)) return false; lo = Math.min(lo, v); } if (lo > y + h * .4) return false;
  // Rumpf auf halber Höhe: Er darf Falten werfen, aber nicht zum Schlauch zusammenfallen
  const band = [[1e9, -1e9], [1e9, -1e9]]; for (let i = 0; i < M.n; i++) { const v = M.xy[i * 2 + 1] / y; if (v < .5 || v > .8) continue; [M.xy[i * 2], M.X[i * 3]].forEach((q, k) => { band[k][0] = Math.min(band[k][0], q); band[k][1] = Math.max(band[k][1], q); }); } return (band[1][1] - band[1][0]) / (band[0][1] - band[0][0]) > .5; }
let arbeiter = null, nr = 0; const offen = new Map();
/** Im Hintergrund rechnen, damit die App bedienbar bleibt. Ohne Worker direkt */
function rechneLeise(s) {
  if (typeof Worker === 'undefined') return Promise.resolve(rechne(s)); if (!arbeiter) try { arbeiter = new Worker(new URL('./schnitt-arbeiter.js', import.meta.url), { type: 'module' }); arbeiter.onmessage = e => { const o = offen.get(e.data.nr); offen.delete(e.data.nr); e.data.b ? o?.ok(lies(e.data.b)) : o?.no(new Error('Simulation')); }; arbeiter.onerror = () => { arbeiter = null; for (const o of offen.values()) o.no(new Error('Worker')); offen.clear(); }; } catch (_) { return Promise.resolve(rechne(s)); }
  return new Promise((ok, no) => { const id = ++nr; offen.set(id, { ok, no }); arbeiter.postMessage({ nr: id, s }); });
}
/** Fertig gerechnete Schnitte bleiben im Zwischenspeicher, damit der Schrank beim nächsten Start sofort steht */
async function gemerkt(k, f) { const u = new URL('../schnitt/' + encodeURIComponent(k), import.meta.url).href; let l = null; try { l = await caches.open('schnitt-5'); const r = await l.match(u); if (r) return lies(await r.arrayBuffer()); } catch (_) {} const M = await f(); try { await l?.put(u, new Response(schreib(M))); } catch (_) {} return M; }
/** Netz für ein gescanntes Stück oder null, dann gilt die Vorlage. bild: Foto mit width und height, lang: Länge der Vorlage */
export async function netz(x, bild, lang) {
  let breite = 0; try { const s = schnittAus(x.scan.kontur, bild.width / bild.height, x.scan.b || (breite = breiteAus(x.scan.kontur, bild.width / bild.height, lang)), x.typ); if (!s) return null; const M = await gemerkt(kennung(x) + '|' + (x.scan.b || breite).toFixed(3), () => rechneLeise(s)); if (!stabil(M, s)) return null; return { B: { schnitt: s }, M }; } catch (e) { console.warn('Eigener Schnitt', e); return null; }
}
export const kennung = x => { let h = 7; for (const [a, b] of x.scan.kontur) h = (h * 31 + a * 9973 + b * 7919) % 1e9; return Math.round(h) + '|' + (x.scan.b || '') + x.typ; };
