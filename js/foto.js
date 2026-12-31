// Fotos auf dem Gerät verkleinern, freistellen und Farbe messen. Eigener Code, kein KI-Modell, keine Lizenz nötig.
const flaeche = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const blob = (c, t = 'image/png') => new Promise(r => c.toBlob(r, t, .9));
export async function klein(datei, max = 900) {
  const b = await createImageBitmap(datei), s = Math.min(1, max / Math.max(b.width, b.height)), c = flaeche(Math.round(b.width * s), Math.round(b.height * s)); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return c;
}
/** Entfernt einen ruhigen Hintergrund vom Rand her. nah = Toleranz. Gibt { blob, farbe, anteil } zurück. */
export async function frei(c, nah = 34) {
  const { width: w, height: h } = c, x = c.getContext('2d'), im = x.getImageData(0, 0, w, h), d = im.data, n = w * h, zu = new Uint8Array(n), st = [];
  const rein = (i, r, g, b) => { if (zu[i]) return; const k = i * 4, e = Math.hypot(d[k] - r, d[k + 1] - g, d[k + 2] - b); if (e < nah * .55) { zu[i] = 1; st.push(i); } };
  const rand = []; for (let i = 0; i < w; i++) rand.push(i, (h - 1) * w + i); for (let i = 0; i < h; i++) rand.push(i * w, i * w + w - 1);
  const med = o => rand.map(i => d[i * 4 + o]).sort((a, b) => a - b)[rand.length >> 1], M = [med(0), med(1), med(2)], fern = i => Math.hypot(d[i * 4] - M[0], d[i * 4 + 1] - M[1], d[i * 4 + 2] - M[2]);
  if (d[3] > 250) { for (const i of rand) if (!zu[i] && fern(i) < nah * 1.6) { zu[i] = 1; st.push(i); }
    while (st.length) { const i = st.pop(), k = i * 4, a = i % w, r = d[k], g = d[k + 1], b = d[k + 2]; for (const j of [a ? i - 1 : -1, a < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < n && !zu[j] && fern(j) < nah * 3) rein(j, r, g, b); } }
  let x0 = w, y0 = h, x1 = 0, y1 = 0, voll = 0;
  for (let i = 0; i < n; i++) { if (zu[i]) d[i * 4 + 3] = 0; else if (d[i * 4 + 3] > 128) { voll++; const a = i % w, b = i / w | 0; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; } }
  if (voll < n * .02) return null;
  for (let i = w + 1; i < n - w - 1; i++) if (!zu[i] && zu[i - 1] + zu[i + 1] + zu[i - w] + zu[i + w]) d[i * 4 + 3] = 150;
  const f = farbe(d); x.putImageData(im, 0, 0); const o = flaeche(x1 - x0 + 1, y1 - y0 + 1); o.getContext('2d').drawImage(c, -x0, -y0); return { blob: await blob(o), farbe: f, anteil: voll / n };
}
export function farbe(d) {
  const t = new Map(); for (let i = 0; i < d.length; i += 28) { if (d[i + 3] < 200) continue; const k = (d[i] >> 5) << 6 | (d[i + 1] >> 5) << 3 | d[i + 2] >> 5, e = t.get(k) || [0, 0, 0, 0]; e[0]++; e[1] += d[i]; e[2] += d[i + 1]; e[3] += d[i + 2]; t.set(k, e); }
  const b = [...t.values()].sort((a, c) => c[0] - a[0])[0]; return b ? '#' + [1, 2, 3].map(i => Math.round(b[i] / b[0]).toString(16).padStart(2, '0')).join('') : '#999999';
}
export const alsBlob = c => blob(c, 'image/jpeg');
