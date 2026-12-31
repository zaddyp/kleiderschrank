// Körpernetz laden und nach den Massen formen. Ohne three.js und ohne DOM, damit auch das Werkzeug zum Anziehen es nutzen kann.
// Netz und Formziele: MakeHuman, gemeinfrei (CC0), siehe koerper/LIZENZ.md.
const lager = new Map(); export const einmal = (k, f) => { if (!lager.has(k)) lager.set(k, f().catch(e => { lager.delete(k); throw e; })); return lager.get(k); };
export function oeffne(b) { const l = new DataView(b).getUint32(0, true), k = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))), A = { int16: Int16Array, uint16: Uint16Array, uint8: Uint8Array }; k.f = {}; for (const [n, t, o, z] of k.felder) k.f[n] = new A[t](b, 4 + l + o, z); return k; }
let hol = async n => { const r = await fetch(new URL(`../koerper/${n}.bin`, import.meta.url)); if (!r.ok) throw Error(n); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }; export const lader = f => { hol = f; };
export const datei = n => einmal(n, async () => oeffne(await hol(n)));

/** Umfang der konvexen Hülle eines Schnitts, wie ein Massband */
export function huelle(P) { P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const h = []; for (const L of [P, [...P].reverse()]) { const s = h.length; for (const p of L) { while (h.length >= s + 2 && (h[h.length - 1][0] - h[h.length - 2][0]) * (p[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (p[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(p); } h.pop(); } return h; }
export const umfang = h => h.reduce((s, p, i) => { const q = h[(i + 1) % h.length]; return s + Math.hypot(p[0] - q[0], p[1] - q[1]); }, 0);
/** Schnitt durch ausgewählte Dreiecke auf Höhe y: Punkte [x, z] */
export function schnitt(X, D, y) { const o = []; for (let t = 0; t < D.length; t += 3) { const a = D[t] * 3, b = D[t + 1] * 3, c = D[t + 2] * 3, ya = X[a + 1] - y, yb = X[b + 1] - y, yc = X[c + 1] - y; if (ya > 0 === yb > 0 && yb > 0 === yc > 0) continue; for (const [p, q, u, v] of [[a, b, ya, yb], [b, c, yb, yc], [c, a, yc, ya]]) if (u > 0 !== v > 0) { const f = u / (u - v); o.push([X[p] + (X[q] - X[p]) * f, X[p + 2] + (X[q + 2] - X[p + 2]) * f]); } } return o; }

let grund; // Dreiecke je Körperteil
function teile(B) { if (grund) return grund; const { von, idx, gew } = B.f, g = (t, k) => Math.min(...[0, 1, 2].map(i => gew[von[idx[t + i]] * 5 + k])), h = (t, k) => Math.max(...[0, 1, 2].map(i => gew[von[idx[t + i]] * 5 + k])), rumpf = [], x = B.f['m:m']; const arm = [[], []], bein = [[], []]; for (let t = 0; t < idx.length; t += 3) { const q = [von[idx[t]], von[idx[t + 1]], von[idx[t + 2]]], s = x[q[0] * 3] > 0 ? 0 : 1; if (h(t, 0) < 120) rumpf.push(...q); if (g(t, 0) > 60) arm[s].push(...q); if (g(t, 2) > 60) bein[s].push(...q); } return grund = { rumpf, arm, bein }; }

/** Gewicht der Arme je Punkt, am Schultergelenk weich */
export const armGewicht = B => B.wa ||= Float32Array.from({ length: B.n }, (_, i) => { const w = B.f.gew[i * 5] / 255; return w * w * (3 - 2 * w); });
/** Arme seitlich anheben, Winkel in Bogenmass. Weite Röcke brauchen Platz */
function heben(X, G, B, a) { const wa = armGewicht(B), L = [['l', 1], ['r', -1]].map(([q, s]) => [G[q + '-shoulder'], s]), dreh = (p, w, [z, s]) => { const c = Math.cos(s * a * w), e = Math.sin(s * a * w), u = p[0] - z[0], v = p[1] - z[1]; return [z[0] + u * c - v * e, z[1] + u * e + v * c, p[2]]; }; for (let i = 0; i < B.n; i++) if (wa[i]) { const k = i * 3, p = dreh([X[k], X[k + 1], X[k + 2]], wa[i], L[X[k] > 0 ? 0 : 1]); X[k] = p[0]; X[k + 1] = p[1]; } ['l', 'r'].forEach((q, j) => { for (const g of ['elbow', 'hand', 'finger-3-1']) G[`${q}-${g}`] = dreh(G[`${q}-${g}`], 1, L[j]); }); }

/** Freiwillige Masse in cm, je mit eigenem Formziel. Fehlen sie, bleibt die Form wie aus den fünf Grundmassen */
export const ZUSATZ = ['hals', 'oberarm', 'oberschenkel', 'wade', 'beinlaenge', 'armlaenge'];
/** Diese Masse am fertigen Netz nehmen: Umfänge wie mit dem Massband, Beinlänge Boden bis Schritt, Armlänge Schulter- bis Handgelenk */
function zusatzMass(X, G, B, T_, H) {
  const um = (D, y, q = 1, w = 1) => { const h = huelle(schnitt(X, D, y).map(([x, z]) => [x * q, z * w])); return h.length > 2 ? umfang(h) * 100 : 0; }, l = (a, b) => Math.hypot(...G[a].map((v, c) => v - G[b][c])), reihe = (a, b, n, f) => Array.from({ length: n }, (_, i) => f(a + (b - a) * i / (n - 1)));
  if (!B.schritt) { const a = B.f['m:m'], f = B.morph.m; let y = 1e9; for (let i = 0; i < B.nk; i++) { const v = a[i * 3 + 1] * f; if (Math.abs(a[i * 3] * f) < .003 && B.f.ruhe[i * 3 + 1] > 12000 && v < y) { y = v; B.schritt = i; } } }
  const schritt = X[B.schritt * 3 + 1];
  const [s, e, h] = ['l-shoulder', 'l-elbow', 'l-hand'], cos = (G[s][1] - G[e][1]) / l(s, e), kn = G['l-knee'][1], kd = G['l-ankle'][1], n0 = G.neck[1], n1 = G.head[1], schraeg = (n1 - n0) / l('neck', 'head');
  return { hals: Math.min(...reihe(n0 + (n1 - n0) * .35, n1, 4, y => um(T_.rumpf, y, 1, schraeg))), oberarm: Math.max(...reihe(.45, .6, 3, t => um(T_.arm[0], G[s][1] + (G[e][1] - G[s][1]) * t, cos))), oberschenkel: Math.max(...reihe(.012, .05, 3, d => um(T_.bein[0], schritt - d * H))), wade: Math.max(...reihe(.5, .8, 5, t => um(T_.bein[0], kd + (kn - kd) * t))), beinlaenge: schritt * 100, armlaenge: (l(s, e) + l(e, h)) * 100 };
}
/** Form aus den Massen lösen */
const formen = new Map();
export async function form(k) {
  const B = await datei('koerper'), key = [k.groesse, k.schulter, k.brust, k.taille, k.huefte, k.figur, k.arm || 0, ...ZUSATZ.map(z => k[z] || 0)].join(); if (formen.has(key)) return formen.get(key);
  const m = k.figur === 'weiblich' ? 0 : k.figur === 'maennlich' ? 1 : .5, N = Object.keys(B.morph), n = B.n * 3, D = N.map(q => { const a = B.f['m:' + q], s = B.morph[q], o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = a[i] * s; return o; }), T_ = teile(B);
  const gewicht = p => { const f = w => [Math.max(0, -w), Math.max(0, w)], [a, b] = f(p[0]); return [1 - m, m, (1 - m) * a, (1 - m) * b, m * a, m * b, ...p.slice(1)]; };
  const X = new Float32Array(n), setze = p => { const g = gewicht(p); X.fill(0); g.forEach((w, j) => { if (w) { const d = D[j]; for (let i = 0; i < n; i++) X[i] += w * d[i]; } }); let lo = 1e9, hi = -1e9; for (let i = 1; i < B.nk * 3; i += 3) { if (X[i] < lo) lo = X[i]; if (X[i] > hi) hi = X[i]; } const s = k.groesse / 100 / (hi - lo); for (let i = 0; i < n; i += 3) { X[i] *= s; X[i + 1] = (X[i + 1] - lo) * s; X[i + 2] *= s; } const G = {}; for (const [q, l] of Object.entries(B.gelenke)) { const v = [0, 0, 0]; g.forEach((w, j) => { for (let c = 0; c < 3; c++) v[c] += w * l[j][c]; }); G[q] = [v[0] * s, (v[1] - lo) * s, v[2] * s]; } return { G, s }; };
  const H = k.groesse / 100; let steht = null; // Höhe von Hüfte und Schulter ohne Zusatzmasse, damit die Messhöhen bei anderer Beinlänge mitwandern
  const um = y => umfang(huelle(schnitt(X, T_.rumpf, y))) * 100, miss = p => { const { G } = setze(p), u = G['l-upper-leg'][1], v = G['l-shoulder'][1]; steht ||= [u, v]; const y = f => p.length > 5 ? u + (f * H - steht[0]) * (v - u) / (steht[1] - steht[0]) : f * H; return [um(y(.735)), Math.min(um(y(.6)), um(y(.625)), um(y(.65))), Math.max(um(y(.5)), um(y(.52))), (G['l-shoulder'][0] - G['r-shoulder'][0] + .075) * 100]; };
  const Z = [k.brust, k.taille, k.huefte, k.schulter], p = [0, 0, 0, 0, 0], wunsch = ZUSATZ.some(z => k[z] > 0); let r = miss(p);
  // Erst das Gewicht, dann die einzelnen Umfänge
  for (let i = 0; i < 3; i++) { const q = [...p]; q[0] += p[0] > .6 ? -.2 : .2; const r2 = miss(q), d = r2.map((v, j) => (v - r[j]) / (q[0] - p[0])); let a = 0, b = 0; for (let j = 0; j < 3; j++) { a += d[j] * (Z[j] - r[j]); b += d[j] * d[j]; } p[0] = Math.max(-1.1, Math.min(1.7, p[0] + a / b)); r = miss(p); }
  const loese = () => { for (let i = 0; i < 4; i++) { const J = [1, 2, 3, 4].map(c => { const q = [...p]; q[c] += .3; return miss(q).map((v, j) => (v - r[j]) / .3); }), A = Z.map((z, j) => [...J.map(s => s[j]), z - r[j]]); for (let c = 0; c < 4; c++) { let b = c; for (let j = c + 1; j < 4; j++) if (Math.abs(A[j][c]) > Math.abs(A[b][c])) b = j; [A[c], A[b]] = [A[b], A[c]]; if (Math.abs(A[c][c]) < 1e-6) A[c][c] = 1e-6; for (let j = 0; j < 4; j++) if (j !== c) { const f = A[j][c] / A[c][c]; for (let u = c; u < 5; u++) A[j][u] -= f * A[c][u]; } } for (let c = 0; c < 4; c++) p[c + 1] = Math.max(-3.2, Math.min(3.2, p[c + 1] + Math.max(-1.2, Math.min(1.2, A[c][4] / A[c][c])))); r = miss(p); if (r.every((v, j) => Math.abs(v - Z[j]) < .4)) break; } };
  loese();
  // Zusatzmasse einzeln nachziehen, danach die Grundmasse wieder genau stellen
  if (wunsch) { steht = null; miss(p); const ziel = zusatzMass(X, setze(p).G, B, T_, H); for (const z of ZUSATZ) if (k[z] > 0) ziel[z] = k[z]; p.push(...ZUSATZ.map(() => 0)); const nimm = () => { const { G } = setze(p); return zusatzMass(X, G, B, T_, H); };
    for (let lauf = 0; lauf < 6; lauf++) { let ab = 0; for (const z of ZUSATZ) { const c = 5 + ZUSATZ.indexOf(z); let a = nimm()[z]; ab = Math.max(ab, Math.abs(ziel[z] - a)); if (Math.abs(ziel[z] - a) < .15) continue; const alt = p[c]; p[c] += .4; const d = (nimm()[z] - a) / .4; p[c] = Math.max(-3.5, Math.min(3.5, alt + (Math.abs(d) > 1e-4 ? (ziel[z] - a) / d : 0))); } r = miss(p); loese(); if (ab < .3) break; } }
  const { G, s } = setze(p), zusatz = zusatzMass(X, G, B, T_, H); if (k.arm) heben(X, G, B, k.arm); const o = { X: X.slice(), G, s, H, m, p, mass: r, zusatz, B, T: T_ }; formen.set(key, o); if (formen.size > 7) formen.delete(formen.keys().next().value); return o;
}

