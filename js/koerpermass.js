// Körpermasse aus zwei Umrissen, von vorne und von der Seite. Reine Rechnung ohne DOM, Netz und Speicher.
// Umfang = Ellipse aus Breite (vorne) und Tiefe (Seite) mal Formfaktor, weil ein Rumpf kantiger ist als eine Ellipse. Faktoren an 3D-vermessenen Personen geprüft, siehe README.
export const GRENZEN = { schulter: [34, 56], brust: [74, 136], taille: [56, 130], huefte: [78, 140] };
const klemm = (v, a, b) => Math.max(a, Math.min(b, v)), mitte = l => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export const ellipse = (b, t) => { const a = b / 2, c = t / 2; return Math.PI * (3 * (a + c) - Math.sqrt((3 * a + c) * (a + 3 * c))); };
const FAKTOR = { maennlich: { brust: 1.12, taille: 1.08, huefte: 1.064, kilo: .85, schulter: .163 }, weiblich: { brust: 1.12, taille: 1.085, huefte: 1.045, kilo: .85, schulter: .15 } };
FAKTOR.neutral = Object.fromEntries(Object.entries(FAKTOR.maennlich).map(([k, v]) => [k, (v + FAKTOR.weiblich[k]) / 2]));

/** Grösstes zusammenhängendes Stück einer Maske (0 bis 255), alles andere wird 0 */
export function groesstes({ w, h, d }) {
  const n = w * h, z = new Int32Array(n), S = new Int32Array(n); let nr = 0, best = 0, bn = 0;
  for (let i = 0; i < n; i++) { if (d[i] < 128 || z[i]) continue; nr++; let p = 0, q = 0; S[q++] = i; z[i] = nr; const nimm = k => { if (!z[k] && d[k] >= 128) { z[k] = nr; S[q++] = k; } }; while (p < q) { const j = S[p++], x = j % w; if (x) nimm(j - 1); if (x < w - 1) nimm(j + 1); if (j >= w) nimm(j - w); if (j < n - w) nimm(j + w); } if (q > bn) { bn = q; best = nr; } }
  const o = new Uint8Array(n); if (best) for (let i = 0; i < n; i++) if (z[i] === best || (d[i] < 128 && ((i % w && z[i - 1] === best) || (i % w < w - 1 && z[i + 1] === best)))) o[i] = d[i]; return { w, h, d: o, anteil: bn / n };
}
/** Stücke einer Zeile, Kanten liegen zwischen den Bildpunkten */
function stuecke({ w, d }, y) { const o = [], r = y * w, k = (i, a) => (d[i] - 127.5) / (d[i] - a); let a = -1; for (let x = 0; x <= w; x++) { const v = x < w && d[r + x] >= 128; if (v && a < 0) a = x; if (!v && a >= 0) { o.push([a + .5 - (a ? k(r + a, d[r + a - 1]) : .5), x - .5 + (x < w ? k(r + x - 1, d[r + x]) : .5)]); a = -1; } } return o; }

/** Umriss lesen. Höhen sind Anteile der Körpergrösse ab Boden, Breiten Anteile der Umrisshöhe */
export function umriss(M) {
  let o = -1, u = -1; const Z = []; for (let y = 0; y < M.h; y++) { const s = stuecke(M, y).filter(([a, b]) => b - a > 1); Z.push(s); if (s.length) { if (o < 0) o = y; u = y; } } if (o < 0) return null;
  const h = u - o + 1, zeile = f => klemm(Math.round(u + .5 - f * h), 0, M.h - 1), breitestes = f => Z[zeile(f)].reduce((m, s) => !m || s[1] - s[0] > m[1] - m[0] ? s : m, null), B = breitestes(.52) || [0, 0], achse = (B[0] + B[1]) / 2, rumpf = f => Z[zeile(f)].find(([a, b]) => a <= achse && b >= achse) || null;
  /** Von der Seite: schmale Lücken zwischen Arm und Rumpf überbrücken */
  const ganz = f => { const q = breitestes(f); if (!q) return null; let [a, e] = q; const l = Z[zeile(f)], eng = h * .02; for (let i = l.length; i--;) if (l[i][1] <= a && a - l[i][1] < eng) a = l[i][0]; for (const [x, y] of l) if (x >= e && x - e < eng) e = y; return [a, e]; };
  /** Mittlere Breite in einem schmalen Band, damit einzelne Zeilen nicht stören */
  const b = (f, g = rumpf) => { const l = []; for (let i = -2; i <= 2; i++) { const s = g(f + i * .002); if (s) l.push((s[1] - s[0]) / h); } return l.length ? mitte(l) : 0; };
  return { M, Z, oben: o, unten: u, h, achse, zeile, rumpf, b, tief: f => b(f, ganz), rand: { oben: o < 2, unten: u > M.h - 3 } };
}
/** Achselhöhe: hier wächst der Arm an den Rumpf. 0, wenn die Arme zu nah anliegen */
export function achsel(U) { let v = U.b(.57); for (let f = .5725; f < .8; f += .0025) { const s = U.rumpf(f); if (!s) continue; const b = (s[1] - s[0]) / U.h; if (b > v * 1.13 + .012) return f < .615 ? 0 : f; v = v * .6 + b * .4; } return 0; }
/** Schritthöhe: hier teilen sich die Beine. 0, wenn sich die Oberschenkel berühren */
export function schritt(U) { for (let f = .54; f > .38; f -= .002) { const l = U.Z[U.zeile(f)].filter(([a, b]) => Math.abs((a + b) / 2 - U.achse) < U.h * .15 && b - a > U.h * .03); if (l.length > 1) return f; } return 0; }
const beine = (U, f) => { const l = U.Z[U.zeile(f)].filter(([a, b]) => Math.abs((a + b) / 2 - U.achse) < U.h * .22).map(([a, b]) => (b - a) / U.h).filter(x => x > .03).sort((a, b) => b - a); return l.length > 1 ? (l[0] + l[1]) / 2 : 0; };
/** Oberarm: Breite quer zur Armrichtung, Mittel aus beiden Armen */
function oberarm(U, a) { const o = []; for (const s of [-1, 1]) { const P = []; for (let f = a - .015; f > a - .075; f -= .006) { const l = U.Z[U.zeile(f)].filter(([p, q]) => ((p + q) / 2 - U.achse) * s > U.h * .08 && q - p < U.h * .12); if (l.length === 1) P.push([f, (l[0][0] + l[0][1]) / 2 / U.h * s, (l[0][1] - l[0][0]) / U.h]); } if (P.length < 4) continue; const n = P.length - 1, w = Math.atan((P[n][1] - P[0][1]) / (P[0][0] - P[n][0])); o.push(mitte(P.map(p => p[2])) * Math.cos(w)); } return o.length ? o.reduce((x, y) => x + y) / o.length : 0; }

/** Was an einem Umrisspaar für eine verlässliche Messung fehlt */
export function maengel(V, S) { const o = []; for (const [U, n] of [[V, 'vorn'], [S, 'seite']]) if (!U || U.rand.oben || U.rand.unten) o.push(n + ':rand'); if (o.length) return o; if (!achsel(V)) o.push('vorn:arme'); if (S.tief(.5) > .24 || S.tief(.63) > .3) o.push('seite:arme'); return o; }

/** Masse in cm. k: { groesse, figur, kilo? }; kamera: Abstand D und Höhe c in Metern je Bild */
export function vermesse(V, S, k, kamera = {}) {
  const H = k.groesse, F = FAKTOR[k.figur] || FAKTOR.neutral, a = achsel(V) || .67;
  // Zehen ragen zur Kamera und verlängern den Umriss nach unten, je näher desto mehr. Die Faktoren gelten für rund 1.5 m Abstand
  const zeh = ({ D = 1.5, c = .95 } = {}, l) => (1 + l * c / D / (H / 100)) / (1 + l * .95 / 1.5 / 1.72), v = zeh(kamera.vorn, .2), s = zeh(kamera.seite, .15), um = (f, g = f) => ellipse(V.b(f) * v, S.tief(g) * s) * H;
  const taille = [.58, .595, .61, .625, .64].filter(f => f < a - .005).map(f => um(f)), roh = { brust: ellipse(V.b(a - .012) * v, Math.max(...[.7, .72, .74].map(S.tief)) * s) * H, taille: Math.min(...(taille.length ? taille : [um(.58)])), huefte: Math.max(um(.48), um(.5), um(.52)) };
  // Mit dem Gewicht lässt sich das Volumen der Umrisse abgleichen
  let q = 1, q0 = 1, unstimmig = false; if (k.kilo) { let vol = 0; const summe = (U, f) => U.Z[U.zeile(f)].reduce((m, [x, y]) => m + y - x, 0) / U.h; for (let f = .02; f < .98; f += .01) vol += Math.PI / 4 * summe(V, f) * v * summe(S, f) * s; vol *= H ** 3 * .01 / 1000; q = k.kilo / vol / F.kilo; unstimmig = q < .84 || q > 1.19; q0 = q; q = klemm(q, .84, 1.19) ** .4; }
  const masse = Object.fromEntries(Object.entries(roh).map(([n, x]) => [n, klemm(x * F[n] * q, ...GRENZEN[n])])), breit = V.b(.8) * v * H * .97; // Die Schulterbreite hängt im Bild stark von der Armhaltung ab, darum zählen Grösse und Brustumfang mehr
  masse.schulter = klemm(.7 * F.schulter * (H + masse.brust) + .3 * breit, ...GRENZEN.schulter);
  const mehr = {}, b = schritt(V), arm = oberarm(V, a); if (b) { const o = beine(V, Math.min(b - .01, .42)), w = beine(V, .25); if (o) mehr.oberschenkel = Math.PI * o * v * H * Math.sqrt(q); if (w) mehr.wade = ellipse(w * v, S.tief(.25) * s) * H * Math.sqrt(q); } if (arm) mehr.oberarm = arm * Math.PI * H * v * 1.06;
  return { masse, mehr, unstimmig, volumen: q0 };
}
