// Maske eines Kleidungsstücks aus der groben Vorhersage des Modells, dazu die Merkmale für die Kleidungsart
import { skaliere, anKanten, flaechen, ohneAnhaengsel } from './bildkern.js';

export const N = 320;
/** Eingabe für U²-Netp: 320 x 320, Kanäle getrennt, normiert */
export function eingabe({ w, h, d }) {
  const o = new Float32Array(3 * N * N), n = N * N; let hoch = 1;
  // Flächenmittel statt Einzelpunkte, sonst flimmern feine Muster
  for (let y = 0; y < N; y++) { const a = y * h / N | 0, b = Math.max(a + 1, (y + 1) * h / N | 0), sy = Math.max(1, (b - a) >> 1); for (let x = 0; x < N; x++) { const c = x * w / N | 0, e = Math.max(c + 1, (x + 1) * w / N | 0), sx = Math.max(1, (e - c) >> 1); let r = 0, g = 0, q = 0, z = 0; for (let j = a; j < b; j += sy) for (let i = c; i < e; i += sx) { const k = (j * w + i) * 4; r += d[k]; g += d[k + 1]; q += d[k + 2]; z++; } const i = y * N + x; o[i] = r / z; o[n + i] = g / z; o[2 * n + i] = q / z; hoch = Math.max(hoch, r / z, g / z, q / z); } }
  const M = [.485, .456, .406], S = [.229, .224, .225]; for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) o[c * n + i] = (o[c * n + i] / hoch - M[c]) / S[c]; return o;
}
export function normiert(p) { let a = 1, b = 0; for (const v of p) { if (v < a) a = v; if (v > b) b = v; } const o = new Float32Array(p.length), s = Math.max(1e-6, b - a); for (let i = 0; i < p.length; i++) o[i] = (p[i] - a) / s; return o; }
/** Hängt das Stück an einem Bügel (schmaler Haken ganz oben), dann oben alles weg, was farblich nicht zum Stoff gehört */
export function ohneBuegel(b, bild, f = 1) {
  const { w, h, d } = bild; let y0 = -1, y1 = 0, x0 = w, x1 = 0; const br = new Int32Array(h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (b[y * w + x]) { br[y]++; if (y0 < 0) y0 = y; y1 = y; if (x < x0) x0 = x; if (x > x1) x1 = x; } if (y0 < 0) return false;
  const B = x1 - x0 + 1, H = y1 - y0 + 1; let q = y0; while (q < y1 && br[q] < B * .1) q++; if (q - y0 < H * .02) return false;
  // Ein Haken sitzt in der Mitte. Eine schräge Bundecke ist auch schmal, liegt aber aussen
  { let s = 0, c = 0; for (let y = y0; y < q; y++) for (let x = x0; x <= x1; x++) if (b[y * w + x]) { s += x; c++; } if (Math.abs(s / c - (x0 + x1) / 2) > B * .2) return false; }
  const T = new Map(), y2 = y0 + H * .34 | 0; let n = 0; const wert = k => { const r = d[k], g = d[k + 1], c = d[k + 2], l = .299 * r + .587 * g + .114 * c; return [l * .8, (r - l) * 1.7, (c - l) * 1.4]; };
  for (let y = y2; y <= y1; y += 2) for (let x = x0; x <= x1; x += 2) if (b[y * w + x]) { const v = wert((y * w + x) * 4), s = v.map(e => Math.round(e / 14)).join(); const t = T.get(s) || [0, 0, 0, 0]; t[0]++; t[1] += v[0]; t[2] += v[1]; t[3] += v[2]; T.set(s, t); n++; }
  const P = [...T.values()].filter(t => t[0] > n * .006).map(t => [t[1] / t[0], t[2] / t[0], t[3] / t[0]]); if (!P.length) return false; const bunt = new Set(P.map(p => Math.round(p[1] / 18) + ',' + Math.round(p[2] / 18))).size > 6, weg = new Uint8Array(w * h);
  for (let y = y0; y < y0 + H * .3; y++) for (let x = x0; x <= x1; x++) { const i = y * w + x; if (!b[i]) continue; if (y < q) { weg[i] = 1; continue; } if (bunt) continue; const v = wert(i * 4); let e = 1e9; for (const p of P) e = Math.min(e, (p[0] - v[0]) ** 2 + (p[1] - v[1]) ** 2 + (p[2] - v[2]) ** 2); if (e > 26 * 26 * f) weg[i] = 1; }
  // Nur Zusammenhängendes, das am Haken beginnt oder gross genug ist; Knöpfe und Etiketten bleiben
  const { marke, teile } = flaechen(weg, w, h), raus = teile.map(t => t.y0 <= q + 2 || t.n > B * H * .004), voll = b.reduce((a, v) => a + v, 0), zuViel = teile.reduce((a, t, i) => a + (raus[i] ? t.n : 0), 0) > voll * .25;
  for (let i = 0; i < b.length; i++) if (marke[i] && (zuViel ? i < q * w : raus[marke[i] - 1])) b[i] = 0; return true;
}
/** Feine Maske in Bildgrösse. sicher: Anteil eindeutiger Punkte, klein heisst unruhiger Hintergrund */
export function maske(p, bild) {
  const { w, h } = bild, n = w * h, g = Math.max(w, h); let m = skaliere(p, N, N, w, h); m = anKanten(m, bild, Math.max(3, Math.round(g * .007)));
  let unklar = 0, voll = 0; for (let i = 0; i < p.length; i++) { if (p[i] > .5) voll++; if (p[i] > .15 && p[i] < .85) unklar++; }
  let b = new Uint8Array(n); for (let i = 0; i < n; i++) b[i] = m[i] > .5 ? 1 : 0; const buegel = ohneBuegel(b, bild); b = ohneAnhaengsel(b, w, h, Math.max(2, g * .0085));
  const { marke, teile } = flaechen(b, w, h), max = Math.max(0, ...teile.map(t => t.n)), ok = teile.map(t => t.n > max * .12 && t.n > n * .004);
  let rand = 0; for (let i = 0; i < n; i++) { const an = b[i] && ok[marke[i] - 1]; m[i] = an ? Math.min(1, Math.max(0, (m[i] - .3) / .5)) : 0; }
  // Weicher Saum direkt neben der Fläche bleibt erhalten
  for (let y = 0; y < h; y++) rand += (m[y * w] > .5) + (m[y * w + w - 1] > .5); for (let x = 0; x < w; x++) rand += (m[x] > .5) + (m[(h - 1) * w + x] > .5);
  return { maske: m, buegel, anteil: voll / p.length, sicher: voll ? 1 - unklar / voll : 0, rand: rand / (2 * (w + h)) };
}
/** Merkmale wie beim Anlernen: gemittelte Zwischenstufen des Netzes, dazu 12 x 12 Punkte der Silhouette */
export function merkmale(p, stufen) {
  const v = []; for (const [f, k] of stufen) { const n = N / k, g = new Float32Array(k * k); let s = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) g[(y / n | 0) * k + (x / n | 0)] += p[y * N + x]; for (let i = 0; i < g.length; i++) { g[i] /= n * n; s += g[i]; } const C = f.length / (k * k), a = [], b = []; for (let c = 0; c < C; c++) { let t = 0, m = -1e9; for (let i = 0; i < k * k; i++) { const e = f[c * k * k + i]; t += e * g[i]; if (e > m) m = e; } a.push(t / Math.max(s, 1e-3)); b.push(m); } v.push(...a); if (k <= 20) v.push(...b); }
  let x0 = N, y0 = N, x1 = -1, y1 = -1, z = 0; for (let i = 0; i < p.length; i++) if (p[i] > .5) { z++; const x = i % N, y = i / N | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } const w = x1 - x0 + 1, h = y1 - y0 + 1; if (w < 8 || h < 8) return null;
  const G = 12, r = (i, l) => Math.round(i * l / G); for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) { let s = 0, c = 0; for (let y = r(i, h); y < r(i + 1, h); y++) for (let x = r(j, w); x < r(j + 1, w); x++) { s += p[(y + y0) * N + x + x0] > .5 ? 1 : 0; c++; } v.push(s / Math.max(1, c)); }
  v.push(Math.log(h / w), z / p.length); return Float32Array.from(v);
}
/** Lineare Zuordnung aus lib/modell/art.json: Wahrscheinlichkeit je Klasse */
export function klassen(v, K) { const z = K.klassen.map((_, c) => { let s = K.b[c]; const W = K.w[c]; for (let i = 0; i < v.length; i++) s += W[i] * Math.max(-6, Math.min(6, (v[i] - K.m[i]) / K.s[i])); return s; }), M = Math.max(...z), e = z.map(a => Math.exp(a - M)), S = e.reduce((a, b) => a + b); return Object.fromEntries(K.klassen.map((k, i) => [k, e[i] / S])); }
/** Klassen des Modells auf die Arten der App übertragen. hoch: Höhe durch Breite, f: [r, g, b] */
export function arten(k, hoch, [r, g, b]) {
  const blau = b > r * 1.12 && b - r > 10 && Math.max(r, g, b) - Math.min(r, g, b) < 110, o = {}, plus = (t, v) => { o[t] = (o[t] || 0) + v; };
  plus('tshirt', k['t-shirt']); plus('pullover', k.longsleeve); plus('hemd', k.shirt); plus('kleid', k.dress); plus('rock', k.skirt); plus('shorts', k.shorts); plus('muetze', k.hat);
  plus(blau ? 'jeans' : 'hose', k.pants * .7); plus(blau ? 'hose' : 'jeans', k.pants * .3); const lang = hoch > 1.35 ? .6 : hoch > 1.1 ? .35 : .15; plus('mantel', k.outwear * lang); plus('jacke', k.outwear * (1 - lang) * .75); plus('blazer', k.outwear * (1 - lang) * .25); plus('sneaker', k.shoes * .6); plus('boots', k.shoes * .4);
  return Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([typ, p]) => ({ typ, p }));
}
