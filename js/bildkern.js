// Bildrechnen ohne Oberfläche: Masken, Weichzeichnen, Umriss. Läuft im Worker und in den Rechentests.
// Bilder sind { w, h, d } mit d = RGBA, Masken Float32Array 0..1 mit w*h Werten.

/** Mittelwert im Quadrat mit Radius r, am Rand nur über vorhandene Punkte */
export function kasten(a, w, h, r) {
  r = Math.max(1, r | 0); const z = new Float32Array(w * h), o = new Float32Array(w * h);
  for (let y = 0; y < h; y++) { let s = 0, n = 0; const i = y * w; for (let x = 0; x < Math.min(r, w); x++) { s += a[i + x]; n++; } for (let x = 0; x < w; x++) { if (x + r < w) { s += a[i + x + r]; n++; } if (x - r > 0) { s -= a[i + x - r - 1]; n--; } z[i + x] = s / n; } }
  const S = new Float64Array(w); let n = 0; for (let y = 0; y < Math.min(r, h); y++) { n++; for (let x = 0; x < w; x++) S[x] += z[y * w + x]; }
  for (let y = 0; y < h; y++) { if (y + r < h) { n++; const i = (y + r) * w; for (let x = 0; x < w; x++) S[x] += z[i + x]; } if (y - r > 0) { n--; const i = (y - r - 1) * w; for (let x = 0; x < w; x++) S[x] -= z[i + x]; } for (let x = 0; x < w; x++) o[y * w + x] = S[x] / n; }
  return o;
}
/** Bilineares Umrechnen einer Fläche auf eine andere Grösse */
export function skaliere(a, w, h, W, H) {
  const o = new Float32Array(W * H);
  for (let y = 0; y < H; y++) { const v = Math.min(h - 1, Math.max(0, (y + .5) * h / H - .5)), j = Math.min(h - 2, v | 0), f = v - j; for (let x = 0; x < W; x++) { const u = Math.min(w - 1, Math.max(0, (x + .5) * w / W - .5)), i = Math.min(w - 2, u | 0), e = u - i, k = j * w + i; o[y * W + x] = (a[k] * (1 - e) + a[k + 1] * e) * (1 - f) + (a[k + w] * (1 - e) + a[k + w + 1] * e) * f; } }
  return o;
}
/** Verkleinern als Flächenmittel, mit Gewichten: Punkte ausserhalb der Maske zählen nicht */
export function mittel(a, g, w, h, W, H) {
  const o = new Float32Array(W * H), n = new Float32Array(W * H);
  for (let y = 0; y < h; y++) { const Y = Math.min(H - 1, y * H / h | 0) * W; for (let x = 0; x < w; x++) { const k = Y + Math.min(W - 1, x * W / w | 0), i = y * w + x, q = g ? g[i] : 1; o[k] += a[i] * q; n[k] += q; } }
  for (let k = 0; k < o.length; k++) o[k] = n[k] ? o[k] / n[k] : 0; return o;
}
export function helligkeit({ w, h, d }) { const o = new Float32Array(w * h); for (let i = 0, k = 0; i < o.length; i++, k += 4) o[i] = (.299 * d[k] + .587 * d[k + 1] + .114 * d[k + 2]) / 255; return o; }
/** Geführter Filter: zieht die grobe Maske an die Kanten des Bildes heran */
export function anKanten(m, bild, r, eps = 4e-4) {
  const { w, h } = bild, I = helligkeit(bild), n = w * h, mal = (a, b) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = a[i] * b[i]; return o; };
  const mi = kasten(I, w, h, r), mp = kasten(m, w, h, r), ii = kasten(mal(I, I), w, h, r), ip = kasten(mal(I, m), w, h, r), a = new Float32Array(n), b = new Float32Array(n);
  for (let i = 0; i < n; i++) { a[i] = (ip[i] - mi[i] * mp[i]) / (ii[i] - mi[i] * mi[i] + eps); b[i] = mp[i] - a[i] * mi[i]; }
  const A = kasten(a, w, h, r), B = kasten(b, w, h, r), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = Math.min(1, Math.max(0, A[i] * I[i] + B[i])); return o;
}
/** Zusammenhängende Flächen: { marke: Int32Array (0 = nichts), teile: [{ n, x0, y0, x1, y1 }] } */
export function flaechen(b, w, h) {
  const marke = new Int32Array(w * h), teile = [], st = [];
  for (let s = 0; s < b.length; s++) { if (!b[s] || marke[s]) continue; const t = { n: 0, x0: w, y0: h, x1: 0, y1: 0 }, k = teile.push(t); marke[s] = k; st.push(s);
    while (st.length) { const i = st.pop(), x = i % w, y = i / w | 0; t.n++; if (x < t.x0) t.x0 = x; if (x > t.x1) t.x1 = x; if (y < t.y0) t.y0 = y; if (y > t.y1) t.y1 = y; if (x && b[i - 1] && !marke[i - 1]) { marke[i - 1] = k; st.push(i - 1); } if (x < w - 1 && b[i + 1] && !marke[i + 1]) { marke[i + 1] = k; st.push(i + 1); } if (y && b[i - w] && !marke[i - w]) { marke[i - w] = k; st.push(i - w); } if (y < h - 1 && b[i + w] && !marke[i + w]) { marke[i + w] = k; st.push(i + w); } } }
  return { marke, teile };
}
/** Abstand zum nächsten Punkt ausserhalb (Näherung 3-4) */
export function abstand(b, w, h) {
  const d = new Float32Array(w * h), W = 1.3333; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!b[i]) continue; d[i] = Math.min(x ? d[i - 1] + 1 : 1, y ? d[i - w] + 1 : 1, x && y ? d[i - w - 1] + W : W, x < w - 1 && y ? d[i - w + 1] + W : W); }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (!b[i]) continue; d[i] = Math.min(d[i], x < w - 1 ? d[i + 1] + 1 : 1, y < h - 1 ? d[i + w] + 1 : 1, x < w - 1 && y < h - 1 ? d[i + w + 1] + W : W, x && y < h - 1 ? d[i + w - 1] + W : W); }
  return d;
}
/** Dünne Anhängsel (Bügelhaken, Fugen im Boden, Schnüre) wegnehmen. Träger bleiben, weil sie an zwei Stellen festhängen. */
export function ohneAnhaengsel(b, w, h, r) {
  const d = abstand(b, w, h), kern = new Uint8Array(w * h); for (let i = 0; i < kern.length; i++) kern[i] = d[i] > r ? 1 : 0;
  const nk = new Uint8Array(w * h); for (let i = 0; i < nk.length; i++) nk[i] = kern[i] ? 0 : 1; const e = abstand(nk, w, h), offen = new Uint8Array(w * h); for (let i = 0; i < offen.length; i++) offen[i] = b[i] && e[i] <= r * 1.25 ? 1 : 0;
  const rest = new Uint8Array(w * h); for (let i = 0; i < rest.length; i++) rest[i] = b[i] && !offen[i] ? 1 : 0; const { marke, teile } = flaechen(rest, w, h), naht = new Uint8Array(w * h);
  for (let i = w; i < rest.length - w; i++) if (rest[i] && (offen[i - 1] || offen[i + 1] || offen[i - w] || offen[i + w])) naht[i] = 1; const nt = flaechen(naht, w, h), zahl = new Map(); for (let i = 0; i < naht.length; i++) if (naht[i]) { const k = marke[i]; (zahl.get(k) || zahl.set(k, new Set()).get(k)).add(nt.marke[i]); }
  const o = Uint8Array.from(b); for (let i = 0; i < o.length; i++) { const k = marke[i]; if (!k) continue; const t = teile[k - 1], lang = Math.max(t.x1 - t.x0, t.y1 - t.y0); if (lang > r * 2.2 && (zahl.get(k)?.size || 0) < 2) o[i] = 0; } return o;
}
/** Umriss der grössten Fläche im Uhrzeigersinn, gleichmässig auf n Punkte verteilt, 0..1 im Rechteck */
export function umrissVon(b, w, h, n = 120) {
  const { marke, teile } = flaechen(b, w, h); if (!teile.length) return null; const k = teile.reduce((a, t, i) => t.n > teile[a].n ? i : a, 0) + 1, t = teile[k - 1], an = (x, y) => x >= 0 && y >= 0 && x < w && y < h && marke[y * w + x] === k;
  let x = 0, y = t.y0; while (!an(x, y)) x++; const N = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], P = [], sx = x, sy = y; let r = 0;
  for (let s = 0; s < w * h; s++) { P.push([x, y]); let g = false; for (let q = 0; q < 8; q++) { const a = (r + 6 + q) % 8, u = x + N[a][0], v = y + N[a][1]; if (an(u, v)) { x = u; y = v; r = a; g = true; break; } } if (!g || x === sx && y === sy && s > 2) break; }
  if (P.length < 12) return null; const G = Math.max(1, P.length / n / 2 | 0), L = P.length, W = P.map((_, i) => { let a = 0, c = 0; for (let q = -G; q <= G; q++) { const z = P[(i + q + L) % L]; a += z[0]; c += z[1]; } return [a / (2 * G + 1), c / (2 * G + 1)]; });
  const l = [0]; for (let i = 1; i <= L; i++) l.push(l[i - 1] + Math.hypot(W[i % L][0] - W[i - 1][0], W[i % L][1] - W[i - 1][1])); const o = []; let j = 0; for (let i = 0; i < n; i++) { const z = l[L] * i / n; while (l[j + 1] < z) j++; const f = (z - l[j]) / (l[j + 1] - l[j] || 1), a = W[j], c = W[(j + 1) % L]; o.push([+((a[0] + (c[0] - a[0]) * f + .5) / w).toFixed(4), +((a[1] + (c[1] - a[1]) * f + .5) / h).toFixed(4)]); }
  return o;
}
/** Drehwinkel in Grad, bei dem das Stück am spiegelgleichsten steht. 0, wenn es ohnehin schief geschnitten ist. */
export function schraeglage(b, w, h, max = 16) {
  const s = 72 / Math.max(w, h), W = Math.max(8, w * s | 0), H = Math.max(8, h * s | 0), P = []; let mx = 0, my = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (b[((y + .5) / s | 0) * w + ((x + .5) / s | 0)]) { P.push([x, y]); mx += x; my += y; } if (P.length < 40) return 0; mx /= P.length; my /= P.length;
  const G = 144, gleich = g => { const c = Math.cos(g * Math.PI / 180), n = Math.sin(g * Math.PI / 180), F = new Uint8Array(G * G); const Q = P.map(([x, y]) => [(x - mx) * c - (y - my) * n, (x - mx) * n + (y - my) * c]); for (const [x, y] of Q) F[Math.round(y + 72) * G + Math.round(x + 72)] = 1; let best = 0; for (let v = -4; v <= 4; v++) { let t = 0; for (const [x, y] of Q) if (F[Math.round(y + 72) * G + Math.round(v - x + 72)]) t++; best = Math.max(best, t); } return best / P.length; };
  const null0 = gleich(0); let g0 = 0, b0 = null0; for (let g = -max; g <= max; g += 2) { const v = gleich(g); if (v > b0 + .002) { b0 = v; g0 = g; } } for (const g of [g0 - 1, g0 + 1]) { const v = gleich(g); if (v > b0 + .002) { b0 = v; g0 = g; } } return b0 > .82 && b0 - null0 > .012 ? g0 : 0;
}
export function drehe({ w, h, d }, m, grad) {
  const c = Math.cos(grad * Math.PI / 180), s = Math.sin(grad * Math.PI / 180), W = Math.ceil(Math.abs(w * c) + Math.abs(h * s)), H = Math.ceil(Math.abs(w * s) + Math.abs(h * c)), o = new Uint8ClampedArray(W * H * 4), M = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = x - W / 2, b = y - H / 2, u = a * c + b * s + w / 2, v = -a * s + b * c + h / 2, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= w - 1 || j >= h - 1) continue; const e = u - i, f = v - j, k = j * w + i, g = [(1 - e) * (1 - f), e * (1 - f), (1 - e) * f, e * f], K = [k, k + 1, k + w, k + w + 1], z = (y * W + x) * 4; for (let q = 0; q < 3; q++) o[z + q] = d[K[0] * 4 + q] * g[0] + d[K[1] * 4 + q] * g[1] + d[K[2] * 4 + q] * g[2] + d[K[3] * 4 + q] * g[3]; o[z + 3] = 255; M[y * W + x] = m[K[0]] * g[0] + m[K[1]] * g[1] + m[K[2]] * g[2] + m[K[3]] * g[3]; }
  return { bild: { w: W, h: H, d: o }, maske: M };
}
