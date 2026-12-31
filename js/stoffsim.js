// Stoffsimulation: flacher Schnitt -> Dreiecksnetz -> am Bügel fallen lassen. Reines Rechnen, läuft im Browser, im Worker und in Node.
// Schnitt: { kontur: [{ p: [[x,y],…], naht: 0|1 }], hinten: [ebenso], buegel, klemmen, steif, dicke } in Metern, y nach oben, Mitte x=0, Schulterlinie y=0.
export function zufall(z = 7) { return () => (z = z * 16807 % 2147483647) / 2147483647; }
const lang = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Linie in gleichmässige Schritte teilen, Ecken (Winkel) bleiben erhalten */
export function teilen(p, h) {
  const ecken = [0]; for (let i = 1; i < p.length - 1; i++) { const a = Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]), b = Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]); let d = Math.abs(a - b); if (d > Math.PI) d = 2 * Math.PI - d; if (d > .5) ecken.push(i); } ecken.push(p.length - 1);
  const o = [p[0]]; for (let e = 0; e < ecken.length - 1; e++) { const q = p.slice(ecken[e], ecken[e + 1] + 1), l = [0]; for (let i = 1; i < q.length; i++) l.push(l[i - 1] + lang(q[i], q[i - 1])); const g = l.at(-1), n = Math.max(1, Math.round(g / h)); let j = 1; for (let i = 1; i <= n; i++) { const s = g * i / n; while (j < q.length - 1 && l[j] < s) j++; const t = (s - l[j - 1]) / (l[j] - l[j - 1] || 1); o.push(i === n ? q.at(-1) : [q[j - 1][0] + (q[j][0] - q[j - 1][0]) * t, q[j - 1][1] + (q[j][1] - q[j - 1][1]) * t]); } }
  return o;
}
export function drin(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }
export function abstand(P, x, y, zu = true) { let m = 1e9; for (let i = 0, n = P.length; i < n - (zu ? 0 : 1); i++) { const a = P[i], b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t)); } return m; }

/** Delaunay nach Bourke: nach x sortiert, abgeschlossene Dreiecke fallen früh heraus */
function delaunay(P) {
  const n = P.length, r = zufall(3), Q = P.map(p => [p[0] + (r() - .5) * 1e-6, p[1] + (r() - .5) * 1e-6]), id = P.map((_, i) => i).sort((a, b) => Q[a][0] - Q[b][0]); Q.push([-50, -50], [50, -50], [0, 80]);
  const kreis = (a, b, c) => { const [ax, ay] = Q[a], [bx, by] = Q[b], [cx, cy] = Q[c], d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)), A = ax * ax + ay * ay, B = bx * bx + by * by, C = cx * cx + cy * cy, x = (A * (by - cy) + B * (cy - ay) + C * (ay - by)) / d, y = (A * (cx - bx) + B * (ax - cx) + C * (bx - ax)) / d; return [a, b, c, x, y, (ax - x) ** 2 + (ay - y) ** 2]; };
  let auf = [kreis(n, n + 1, n + 2)]; const fertig = [];
  for (const i of id) { const [x, y] = Q[i], k = new Map(), neu = [];
    for (const t of auf) { const dx = x - t[3]; if (dx > 0 && dx * dx > t[5]) { fertig.push(t); continue; } const dy = y - t[4]; if (dx * dx + dy * dy < t[5]) { for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]]) { const s = a < b ? a * 1e5 + b : b * 1e5 + a; k.has(s) ? k.set(s, null) : k.set(s, [a, b]); } } else neu.push(t); }
    for (const e of k.values()) if (e) neu.push(kreis(e[0], e[1], i)); auf = neu; }
  return [...fertig, ...auf].filter(t => t[0] < n && t[1] < n && t[2] < n).map(t => { const [a, b, c] = t, f = (Q[b][0] - Q[a][0]) * (Q[c][1] - Q[a][1]) - (Q[c][0] - Q[a][0]) * (Q[b][1] - Q[a][1]); return f > 0 ? [a, b, c] : [a, c, b]; });
}
/** Fläche füllen: Randpunkte plus versetztes Raster. Gibt { P, D } */
export function fuellen(rand, h) {
  const P = rand.map(p => [p[0], p[1]]); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of rand) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const v = h * Math.sqrt(3) / 2; for (let j = 0, y = y1 - v / 2; y > y0; y -= v, j++) for (let x = Math.floor(x0 / h) * h + (j % 2 ? h / 2 : 0); x < x1; x += h) if (drin(rand, x, y) && abstand(rand, x, y) > h * .55) P.push([x, y]);
  const D = delaunay(P).filter(([a, b, c]) => { const x = (P[a][0] + P[b][0] + P[c][0]) / 3, y = (P[a][1] + P[b][1] + P[c][1]) / 3; return drin(rand, x, y) && Math.abs((P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[c][0] - P[a][0]) * (P[b][1] - P[a][1])) > h * h * .01; });
  return { P, D };
}

/** Schnitt vernetzen. xy: flache Lage, seite: 0 vorn, 1 hinten, 2 Naht (gehört zu beiden) */
export function vernetzen(s, h) {
  const teil = K => { const r = [], naht = []; for (const g of K) { const q = teilen(g.p, h); for (let i = 0; i < q.length - 1; i++) { r.push(q[i]); naht.push(g.naht ? 1 : 0); } } const n = r.length; return { r, an: r.map((_, i) => naht[i] || naht[(i + n - 1) % n]) }; };
  const V = teil(s.kontur), H = teil(s.hinten || s.kontur), a = fuellen(V.r, h), b = fuellen(H.r, h), xy = [...a.P], seite = a.P.map((_, i) => i < V.r.length && V.an[i] ? 2 : 0), key = p => Math.round(p[0] * 1e4) + ',' + Math.round(p[1] * 1e4), m = new Map(); V.r.forEach((p, i) => V.an[i] && m.set(key(p), i));
  const um = b.P.map((p, i) => { if (i < H.r.length && H.an[i]) { const k = m.get(key(p)); if (k != null) return k; } xy.push(p); seite.push(1); return xy.length - 1; });
  const D = [...a.D.map(t => t.slice()), ...b.D.map(([p, q, r]) => [um[p], um[r], um[q]])];
  return { n: xy.length, xy: Float32Array.from(xy.flat()), seite: Uint8Array.from(seite), D: Uint32Array.from(D.flat()), nv: a.D.length };
}

/** Fallen lassen. Gibt Positionen als Float32Array zurück */
export function drapieren(s, N, { h = .017, bilder = 150, teil = 14, start = 5 } = {}) {
  const { n, xy, seite, D } = N, r = zufall(start), X = new Float32Array(n * 3), V = new Float32Array(n * 3), O = new Float32Array(n * 3), w = new Float32Array(n).fill(1), dick = s.dicke || .006, bu = s.buegel, nahtlinien = s.kontur.filter(g => g.naht).map(g => g.p), zurNaht = new Float32Array(n);
  let yb = 0; for (let i = 0; i < n; i++) yb = Math.min(yb, xy[i * 2 + 1]);
  const a1 = r() * 6, a2 = r() * 6, tief = bu ? bu.z + .006 : .008;
  for (let i = 0; i < n; i++) { const x = xy[i * 2], y = xy[i * 2 + 1], z = seite[i] === 0 ? 1 : seite[i] === 1 ? -1 : 0; let d = 1e9; for (const l of nahtlinien) d = Math.min(d, abstand(l, x, y, false)); zurNaht[i] = d; const q = Math.min(1, d / .05), f = Math.sqrt(q * (2 - q)); X[i * 3] = x; X[i * 3 + 1] = y; X[i * 3 + 2] = z * tief * f + (z * .012 * Math.sin(x * 34 + a1 + z) * f + .006 * Math.sin(y * 17 + a2 + x * 9) + .001 * (r() - .5)) * Math.min(1, -y * 5 + .1); }
  // Weite Teile starten in Wellen gelegt, damit aus der Stoffweite Falten werden: { ab: Höhe, bis: Saum, n: Wellen, eng: Breitenanteil am Saum }
  if (s.falten) { const { ab, bis, n: nw, eng } = s.falten; for (let i = 0; i < n; i++) { const x = xy[i * 2], t = Math.max(0, Math.min(1, (xy[i * 2 + 1] - ab) / (bis - ab))), e = 1 - (1 - eng) * t; if (!t) continue; let br = .3; for (const l of nahtlinien) for (const q of l) if (Math.abs(q[1] - xy[i * 2 + 1]) < .02) br = Math.abs(q[0]); const k = nw * Math.PI * 2 / br / 2, A = Math.sqrt(Math.max(0, 1 / e / e - 1)) * 1.3 / k * e, z = seite[i] === 1 ? -1 : 1; X[i * 3] = x * e; X[i * 3 + 2] += z * A * (Math.cos(k * x + a1 * (z < 0 ? 1 : .3)) + .6) * Math.min(1, zurNaht[i] / .03); } }
  // Kanten und Biegung
  const K = new Map(); for (let t = 0; t < D.length; t += 3) for (let k = 0; k < 3; k++) { const a = D[t + k], b = D[t + (k + 1) % 3], c = D[t + (k + 2) % 3], q = a < b ? a * n + b : b * n + a, e = K.get(q); e ? e.push(c) : K.set(q, [Math.min(a, b), Math.max(a, b), c]); }
  const E = [], L = [], S = [], fl = (a, b) => Math.hypot(xy[a * 2] - xy[b * 2], xy[a * 2 + 1] - xy[b * 2 + 1]), dehn = 1e-7, bieg = s.steif ?? 2e-5;
  for (const [a, b, c, d] of K.values()) { E.push(a, b); L.push(fl(a, b)); S.push(dehn); if (d != null && c !== d) { const naht = seite[a] === 2 && seite[b] === 2; if (!naht) { E.push(c, d); L.push(fl(c, d)); S.push(bieg); } } }
  const m = L.length, ord = Array.from({ length: m }, (_, i) => i); for (let i = m - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [ord[i], ord[j]] = [ord[j], ord[i]]; } const e1 = Uint32Array.from(ord, i => E[i * 2]), e2 = Uint32Array.from(ord, i => E[i * 2 + 1]), ll = Float32Array.from(ord, i => L[i]), cc = Float32Array.from(ord, i => S[i]);
  const fest = []; for (const [kx, ky, kz, kd, hub, frei] of s.klemmen || []) for (let i = 0; i < n; i++) if (Math.abs(xy[i * 2] - kx) < (bu ? .012 : .022) && xy[i * 2 + 1] > ky - .03 && !(bu && !frei && seite[i] !== 2)) { const z = (seite[i] === 0 ? 1 : seite[i] === 1 ? -1 : 0) * (kd || .004); fest.push([i, xy[i * 2] * (kz || 1), xy[i * 2 + 1] + (hub || 0), z]); w[i] = 0; }
  // Selbstkollision über ein Streuraster
  const kd = Math.min(h * .72, Math.max(dick, h * .55)), zelle = kd, H = 16384, kopf = new Int32Array(H), folg = new Int32Array(n), hash = (a, b, c) => ((a * 73856093) ^ (b * 19349663) ^ (c * 83492791)) & (H - 1);
  const stoss = () => { kopf.fill(-1); for (let i = 0; i < n; i++) { const q = hash(Math.floor(X[i * 3] / zelle), Math.floor(X[i * 3 + 1] / zelle), Math.floor(X[i * 3 + 2] / zelle)); folg[i] = kopf[q]; kopf[q] = i; }
    for (let i = 0; i < n; i++) { const a = Math.floor(X[i * 3] / zelle), b = Math.floor(X[i * 3 + 1] / zelle), c = Math.floor(X[i * 3 + 2] / zelle); for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (let t = -1; t < 2; t++) for (let j = kopf[hash(a + u, b + v, c + t)]; j >= 0; j = folg[j]) { if (j <= i) continue; const x = X[i * 3] - X[j * 3], y = X[i * 3 + 1] - X[j * 3 + 1], z = X[i * 3 + 2] - X[j * 3 + 2], d = x * x + y * y + z * z; if (d >= kd * kd || d < 1e-12) continue; const f = fl(i, j); if (f < h * 1.6 && (seite[i] === seite[j] || seite[i] === 2 || seite[j] === 2 || zurNaht[i] + zurNaht[j] < h * 2)) continue; const l = Math.sqrt(d), k = (kd - l) / l * .5; if (w[i]) { X[i * 3] += x * k; X[i * 3 + 1] += y * k; X[i * 3 + 2] += z * k; } if (w[j]) { X[j * 3] -= x * k; X[j * 3 + 1] -= y * k; X[j * 3 + 2] -= z * k; } } } };
  const G = bu ? bu.p : null, bz = bu ? bu.r / bu.z : 1;
  const buegel = i => { const x = Math.abs(X[i * 3]), y = X[i * 3 + 1], z = X[i * 3 + 2] * bz; let bd = 1e9, nx = 0, ny = 0; for (let k = 0; k < G.length - 1; k++) { const [ax, ay] = G[k], dx = G[k + 1][0] - ax, dy = G[k + 1][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))), u = x - ax - dx * t, v = y - ay - dy * t, d = u * u + v * v; if (d < bd) { bd = d; nx = u; ny = v; } } const d = Math.sqrt(bd + z * z); if (d >= bu.r || d < 1e-9) return false; const f = (bu.r - d) / d, sx = X[i * 3] < 0 ? -1 : 1; X[i * 3] += nx * f * sx; X[i * 3 + 1] += ny * f; X[i * 3 + 2] += z * f / bz; return true; };
  // Hosen: Vorderteil bleibt vor dem Rückteil, sonst drückt sich eine Lage durch die andere
  const paare = []; if (s.art === 'hose') for (let i = 0; i < n; i++) if (seite[i] === 0) { let j = -1, d = h * h; for (let k = 0; k < n; k++) if (seite[k] === 1) { const x = xy[i * 2] - xy[k * 2], y = xy[i * 2 + 1] - xy[k * 2 + 1], q = x * x + y * y; if (q < d) { d = q; j = k; } } if (j >= 0) paare.push([i, j, Math.min(.009, zurNaht[i] * .45)]); }
  const trennen = () => { for (const [i, j, d] of paare) { const f = d - X[i * 3 + 2] + X[j * 3 + 2], W = w[i] + w[j]; if (f > 0 && W) { X[i * 3 + 2] += f * w[i] / W; X[j * 3 + 2] -= f * w[j] / W; } } };
  const dt = 1 / 60 / teil, g = -9.81 * dt; const ruhig = bilder * .55;
  for (let b = 0; b < bilder; b++) { const daempf = Math.pow(b < ruhig ? .985 : .93, 1 / teil * 2);
    for (let q = 0; q < teil; q++) {
      for (let i = 0; i < n; i++) if (w[i]) { const k = i * 3; V[k + 1] += g; for (let c = 0; c < 3; c++) { O[k + c] = X[k + c]; X[k + c] += V[k + c] * dt; } }
      for (const [i, x, y, z] of fest) { X[i * 3] = x; X[i * 3 + 1] = y; X[i * 3 + 2] = z; O[i * 3] = x; O[i * 3 + 1] = y; O[i * 3 + 2] = z; }
      const id2 = 1 / dt / dt; for (let k = 0; k < m; k++) { const a = e1[k], c = e2[k], W = w[a] + w[c]; if (!W) continue; const A = a * 3, C = c * 3, x = X[A] - X[C], y = X[A + 1] - X[C + 1], z = X[A + 2] - X[C + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-9, f = (l - ll[k]) / l / (W + cc[k] * id2), fa = f * w[a], fc = f * w[c]; X[A] -= x * fa; X[A + 1] -= y * fa; X[A + 2] -= z * fa; X[C] += x * fc; X[C + 1] += y * fc; X[C + 2] += z * fc; }
      if (q % 3 === 0) { stoss(); trennen(); }
      for (let i = 0; i < n; i++) if (w[i]) { const k = i * 3, reib = G && buegel(i) ? .25 : 1; for (let c = 0; c < 3; c++) { let v = (X[k + c] - O[k + c]) / dt * daempf * reib; V[k + c] = v > 4 ? 4 : v < -4 ? -4 : v; } }
    } }
  trennen(); return X;
}

/** Nahtlinien und offene Kanten glätten: das Raster hinterlässt dort sonst kleine Zacken */
export function kantenGlatt(X, N, mal = 6) {
  const K = new Map(), { D, nv, n } = N; for (let t = 0; t < D.length; t += 3) for (let k = 0; k < 3; k++) { const a = D[t + k], b = D[t + (k + 1) % 3], q = a < b ? a * n + b : b * n + a, s = t < nv * 3 ? 1 : 2; K.set(q, K.has(q) ? (K.get(q) === s ? 0 : 3) : s); }
  const V = new Map(), dazu = (a, b) => V.has(a) ? V.get(a).push(b) : V.set(a, [b]); for (const [q, s] of K) if (s) { const b = q % n, a = (q - b) / n; dazu(a, b); dazu(b, a); }
  for (let r = 0; r < mal; r++) { const Y = X.slice(); for (const [a, l] of V) if (l.length === 2) for (let k = 0; k < 3; k++) X[a * 3 + k] = Y[a * 3 + k] * .5 + (Y[l[0] * 3 + k] + Y[l[1] * 3 + k]) * .25; } return X;
}

/** Umgebungsverdeckung je Punkt (0 dunkel bis 1 frei) über ein grobes Belegungsraster, damit Falten und Innenseiten dunkler werden */
export function verdeckung(X, D, { zelle = .011, strahlen = 40, weit = .16 } = {}) {
  const n = X.length / 3, N = normalen(X, D), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < n * 3; i++) { lo[i % 3] = Math.min(lo[i % 3], X[i]); hi[i % 3] = Math.max(hi[i % 3], X[i]); } const d = lo.map((l, k) => Math.ceil((hi[k] - l) / zelle) + 3), B = new Uint8Array(d[0] * d[1] * d[2]), ix = (x, y, z) => { const a = Math.floor((x - lo[0]) / zelle) + 1, b = Math.floor((y - lo[1]) / zelle) + 1, c = Math.floor((z - lo[2]) / zelle) + 1; return a < 0 || b < 0 || c < 0 || a >= d[0] || b >= d[1] || c >= d[2] ? -1 : (c * d[1] + b) * d[0] + a; };
  for (let t = 0; t < D.length; t += 3) { const [a, b, c] = [D[t] * 3, D[t + 1] * 3, D[t + 2] * 3]; for (let u = 0; u <= 4; u++) for (let v = 0; v <= 4 - u; v++) { const p = u / 4, q = v / 4, s = 1 - p - q, k = ix(X[a] * s + X[b] * p + X[c] * q, X[a + 1] * s + X[b + 1] * p + X[c + 1] * q, X[a + 2] * s + X[b + 2] * p + X[c + 2] * q); if (k >= 0) B[k] = 1; } }
  const R = Array.from({ length: strahlen }, (_, i) => { const z = 1 - (i + .5) / strahlen * 2, w = i * 2.39996, r = Math.sqrt(1 - z * z); return [r * Math.cos(w), r * Math.sin(w), z]; }), o = new Float32Array(n);
  for (let i = 0; i < n; i++) { const k = i * 3; let frei = 0, sum = 0; for (const [x, y, z] of R) { const c = x * N[k] + y * N[k + 1] + z * N[k + 2]; if (c < .12) continue; sum += c; let hit = 0; const s0 = zelle * 2.1; for (let s = s0; s < weit; s += zelle * .9) { const q = ix(X[k] + N[k] * zelle * .9 + x * s, X[k + 1] + N[k + 1] * zelle * .9 + y * s, X[k + 2] + N[k + 2] * zelle * .9 + z * s); if (q < 0) break; if (B[q]) { hit = 1 - s / weit * .75; break; } } frei += c * (1 - hit); } o[i] = sum ? frei / sum : 1; }
  // Einmal glätten
  const g = new Float32Array(n), c = new Uint16Array(n); for (let t = 0; t < D.length; t += 3) for (let k = 0; k < 3; k++) { g[D[t + k]] += o[D[t + (k + 1) % 3]] + o[D[t + (k + 2) % 3]]; c[D[t + k]] += 2; } for (let i = 0; i < n; i++) if (c[i]) o[i] = o[i] * .5 + g[i] / c[i] * .5; return o;
}
export function normalen(X, D) { const N = new Float32Array(X.length); for (let t = 0; t < D.length; t += 3) { const a = D[t] * 3, b = D[t + 1] * 3, c = D[t + 2] * 3, ux = X[b] - X[a], uy = X[b + 1] - X[a + 1], uz = X[b + 2] - X[a + 2], vx = X[c] - X[a], vy = X[c + 1] - X[a + 1], vz = X[c + 2] - X[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const q of [a, b, c]) { N[q] += x; N[q + 1] += y; N[q + 2] += z; } } for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } return N; }
