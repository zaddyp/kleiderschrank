// «Wie neu»: Schatten und Falten herausrechnen, Fusseln entfernen, Farbe treu halten. Eigener Code.
// Idee (Retinex): Weiche Helligkeitswechsel ohne Farbwechsel sind Licht und Falten, harte oder farbige sind Muster und Nähte.
import { kasten, skaliere, mittel, helligkeit, flaechen, umrissVon, schraeglage, drehe } from './bildkern.js';

const hex = c => '#' + c.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
const median = a => { const s = Float32Array.from(a).sort(); return s[s.length >> 1] || 0; };

/** Hauptfarben im Stück: [{ f: [r, g, b], t: Anteil }], nach Anteil sortiert. Schatten derselben Farbe zählen zusammen. */
export function farben({ d }, m) {
  const P = []; const s = Math.max(1, m.length / 9000 | 0); for (let i = 0; i < m.length; i += s) if (m[i] > .95) { const k = i * 4, r = d[k], g = d[k + 1], b = d[k + 2]; P.push([r, g, b, .299 * r + .587 * g + .114 * b]); } if (!P.length) return [{ f: [153, 153, 153], t: 1 }];
  // Farbton stärker gewichten als Helligkeit
  const Q = P.map(([r, g, b, l]) => [l * .55, (r - l) * 1.6, (b - l) * 1.3]), ab = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2, C = [Q[Q.length >> 1]];
  while (C.length < 5) { let w = 0, bi = 0; for (let i = 0; i < Q.length; i += 7) { const e = Math.min(...C.map(c => ab(Q[i], c))); if (e > w) { w = e; bi = i; } } if (w < 300) break; C.push(Q[bi]); }
  let zu = []; for (let it = 0; it < 8; it++) { const S = C.map(() => [0, 0, 0, 0]); zu = Q.map(q => { let j = 0, e = 1e9; C.forEach((c, i) => { const v = ab(q, c); if (v < e) { e = v; j = i; } }); const z = S[j]; z[0] += q[0]; z[1] += q[1]; z[2] += q[2]; z[3]++; return j; }); S.forEach((z, i) => { if (z[3]) C[i] = [z[0] / z[3], z[1] / z[3], z[2] / z[3]]; }); }
  const ziel = C.map((_, i) => i), n = C.map((_, i) => zu.filter(j => j === i).length); for (const i of [...ziel].sort((a, b) => n[a] - n[b])) { let j = -1, e = 620; C.forEach((c, k) => { if (k !== i && n[k] >= n[i] && ziel[k] === k) { const v = ab(c, C[i]); if (v < e) { e = v; j = k; } } }); if (j >= 0) ziel[i] = j; }
  const wurzel = i => ziel[i] === i ? i : wurzel(ziel[i]), G = new Map(); zu.forEach((j, i) => { const k = wurzel(j); (G.get(k) || G.set(k, []).get(k)).push(P[i]); });
  // Farbe aus den gut beleuchteten Stellen (60. bis 85. Prozent), nicht aus Schatten oder Glanz
  return [...G.values()].map(a => { a.sort((p, q) => p[3] - q[3]); const t = a.slice(a.length * .6 | 0, Math.max(1, Math.ceil(a.length * .85))); return { f: [0, 1, 2].map(c => median(t.map(p => p[c]))), t: a.length / P.length }; }).sort((a, b) => b.t - a.t);
}
/** Licht und Falten als glatte Fläche (Logarithmus der Helligkeit). uni: strenger glätten, weil kein Muster zu schützen ist */
export function licht(bild, m, uni) {
  const { w, h, d } = bild, s = Math.min(1, 300 / Math.max(w, h)), W = Math.max(8, Math.round(w * s)), H = Math.max(8, Math.round(h * s)), n = W * H, k = c => { const a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + c]; return mittel(a, m, w, h, W, H); }, R = k(0), G = k(1), B = k(2), M = mittel(m, null, w, h, W, H), da = new Uint8Array(n), l = new Float32Array(n), c1 = new Float32Array(n), c2 = new Float32Array(n);
  for (let i = 0; i < n; i++) { da[i] = M[i] > .8 ? 1 : 0; const t = R[i] + G[i] + B[i] + 60; l[i] = Math.log((.299 * R[i] + .587 * G[i] + .114 * B[i]) + 10); c1[i] = (R[i] - G[i]) / t; c2[i] = (B[i] - G[i]) / t; }
  const gx = new Float32Array(n), gy = new Float32Array(n), hart = uni ? .34 : .075, bunt = uni ? .05 : .018, weich = (v, i, j) => { const f = Math.hypot(c1[i] - c1[j], c2[i] - c2[j]) / bunt, e = Math.abs(v) / hart, q = Math.max(f, e); return q < .7 ? v : q > 1.3 ? 0 : v * (1.3 - q) / .6; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!da[i]) continue; if (x < W - 1 && da[i + 1]) gx[i] = weich(l[i + 1] - l[i], i, i + 1); if (y < H - 1 && da[i + W]) gy[i] = weich(l[i + W] - l[i], i, i + W); }
  const S = new Float32Array(n), om = 1.94; for (let it = 0; it < 420; it++) { let mx = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!da[i]) continue; let a = 0, c = 2e-5; if (x && da[i - 1]) { a += S[i - 1] + gx[i - 1]; c++; } if (x < W - 1 && da[i + 1]) { a += S[i + 1] - gx[i]; c++; } if (y && da[i - W]) { a += S[i - W] + gy[i - W]; c++; } if (y < H - 1 && da[i + W]) { a += S[i + W] - gy[i]; c++; } const v = om * (a / c - S[i]); S[i] += v; if (v > mx) mx = v; } if (mx < 4e-4 && it > 30) break; }
  // Bezugshelligkeit: 65. Prozent, also gut beleuchteter Stoff. Aussen mit dem Rand auffüllen
  const v = []; for (let i = 0; i < n; i++) if (da[i]) v.push(S[i]); v.sort((a, b) => a - b); const nul = v[v.length * .65 | 0] || 0, g = new Float32Array(n), t = new Float32Array(n); for (let i = 0; i < n; i++) if (da[i]) { g[i] = 1; t[i] = S[i] = Math.max(-.9, Math.min(.5, S[i] - nul)); }
  const a = kasten(t, W, H, 5), b = kasten(g, W, H, 5), q = kasten(t, W, H, 1), p = kasten(g, W, H, 1); for (let i = 0; i < n; i++) S[i] = da[i] ? q[i] / p[i] : b[i] > .01 ? a[i] / b[i] : 0; return skaliere(S, W, H, w, h);
}
/** Weissabgleich aus dem Hintergrund, falls er hell und fast farblos ist */
export function weissVon({ d }, m) {
  const P = []; for (let i = 0; i < m.length; i += 13) if (m[i] < .02) P.push(i * 4); if (P.length < 200) return null; const L = P.map(k => d[k] + d[k + 1] + d[k + 2]).sort((a, b) => a - b), u = L[L.length * .6 | 0], c = [0, 1, 2].map(q => median(P.filter(k => d[k] + d[k + 1] + d[k + 2] >= u).map(k => d[k + q]))), M = Math.max(...c), n = Math.min(...c); return M > 135 && (M - n) / M < .2 ? c : null;
}
export function abgleich({ d }, c, k = 1) { const z = .299 * c[0] + .587 * c[1] + .114 * c[2], f = c.map(v => 1 + (Math.min(1.45, Math.max(.7, z / Math.max(20, v))) - 1) * k); for (let i = 0; i < d.length; i += 4) { d[i] *= f[0]; d[i + 1] *= f[1]; d[i + 2] *= f[2]; } }

/** Hauptfunktion. o: { glatt 0..1, weiss: [r,g,b] | 'auto' | null, gerade, ziel: Farbe der Vorderseite } */
export function auffrischen(roh, maske, o = {}) {
  let bild = { w: roh.w, h: roh.h, d: Uint8ClampedArray.from(roh.d) }, m = maske; const glatt = o.glatt ?? .8;
  const c = o.weiss === 'auto' ? weissVon(bild, m) : o.weiss; if (c) abgleich(bild, c, o.weiss === 'auto' ? .7 : 1);
  if (o.gerade !== false) { const b = new Uint8Array(m.length); for (let i = 0; i < b.length; i++) b[i] = m[i] > .5 ? 1 : 0; const g = schraeglage(b, bild.w, bild.h); if (g) ({ bild, maske: m } = drehe(bild, m, g)); }
  // Kante glätten, damit der Rand wie gebügelt läuft
  { const r = Math.max(1, Math.round(Math.max(bild.w, bild.h) * .0028)), k = kasten(kasten(m, bild.w, bild.h, r), bild.w, bild.h, r), a = new Float32Array(m.length); for (let i = 0; i < a.length; i++) a[i] = Math.min(1, Math.max(0, (k[i] - .5) * 2.6 + .32)); m = a; }
  const { w, h, d } = bild, F0 = farben(bild, m), uni = F0[0].t > .86;
  if (glatt > 0) {
    const S = licht(bild, m, uni); for (let i = 0; i < m.length; i++) if (m[i] > 0) { const f = Math.exp(-S[i] * glatt), k = i * 4; d[k] *= f; d[k + 1] *= f; d[k + 2] *= f; }
    if (uni) { // Fusseln und Reste feiner Knitter: Ausreisser gegenüber der Umgebung zurücknehmen
      const L = helligkeit(bild), g = new Float32Array(m.length), q = new Float32Array(m.length); for (let i = 0; i < m.length; i++) { g[i] = m[i] > .9 ? 1 : 0; q[i] = L[i] * g[i]; } const r = Math.max(2, Math.max(w, h) * .009 | 0), a = kasten(q, w, h, r), b = kasten(g, w, h, r), D = new Float32Array(m.length); let s = 0, n = 0; for (let i = 0; i < m.length; i++) if (g[i]) { D[i] = L[i] - a[i] / b[i]; s += Math.abs(D[i]); n++; } const gr = Math.max(.012, s / (n || 1) * 2.2);
      for (let i = 0; i < m.length; i++) if (g[i]) { const e = Math.abs(D[i]); if (e > gr && e < .16) { const v = Math.sign(D[i]) * (gr + (e - gr) * (1 - glatt * .8)), f = Math.max(.3, (L[i] - D[i] + v) / Math.max(.02, L[i])), k = i * 4; d[k] *= f; d[k + 1] *= f; d[k + 2] *= f; } } }
  }
  // Randfarbe von innen nach aussen ziehen, sonst bleibt ein Saum vom Hintergrund
  { const r = Math.max(2, Math.round(Math.max(w, h) * .006)), g = new Float32Array(m.length); for (let i = 0; i < g.length; i++) g[i] = m[i] >= 1 ? 1 : 0; const t = kasten(g, w, h, Math.max(1, r >> 1)); for (let i = 0; i < g.length; i++) g[i] = t[i] > .97 ? 1 : 0; const b = kasten(g, w, h, r), C = [0, 1, 2].map(q => { const a = new Float32Array(m.length); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + q] * g[i]; return kasten(a, w, h, r); }); for (let i = 0; i < g.length; i++) if (m[i] > 0 && !g[i] && b[i] > .01) { const e = Math.min(1, b[i] * 4) * (m[i] >= 1 ? .5 : 1), k = i * 4; for (let q = 0; q < 3; q++) d[k + q] = d[k + q] * (1 - e) + C[q][i] / b[i] * e; } }
  let x0 = w, y0 = h, x1 = -1, y1 = -1; const b = new Uint8Array(m.length); for (let i = 0; i < m.length; i++) { d[i * 4 + 3] = m[i] * 255; if (m[i] > .5) { b[i] = 1; const x = i % w, y = i / w | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } } if (x1 < x0) return null;
  const W = x1 - x0 + 1, H = y1 - y0 + 1, z = new Uint8ClampedArray(W * H * 4), zm = new Float32Array(W * H), zb = new Uint8Array(W * H); for (let y = 0; y < H; y++) { const i = (y + y0) * w + x0; z.set(d.subarray(i * 4, (i + W) * 4), y * W * 4); zm.set(m.subarray(i, i + W), y * W); zb.set(b.subarray(i, i + W), y * W); }
  const raus = { w: W, h: H, d: z }; let F = farben(raus, zm);
  // Rückseite an die Vorderseite angleichen: gleicher Stoff, nur anderes Licht
  if (uni && /^#[0-9a-f]{6}$/i.test(o.ziel || '')) { const f = [1, 3, 5].map((q, i) => Math.min(1.35, Math.max(.74, (parseInt(o.ziel.slice(q, q + 2), 16) + 8) / (F[0].f[i] + 8)))); for (let i = 0; i < z.length; i += 4) { z[i] *= f[0]; z[i + 1] *= f[1]; z[i + 2] *= f[2]; } F = farben(raus, zm); }
  return { bild: raus, farbe: hex(F[0].f), farbe2: F[1] && F[1].t > .06 ? hex(F[1].f) : null, uni, kontur: umrissVon(zb, W, H), weiss: c ? c.map(Math.round) : null };
}
