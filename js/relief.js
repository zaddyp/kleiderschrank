// Räumliches Modell direkt aus dem Scan: der Umriss wird gewölbt, Vorder- und Rückseite tragen die eigenen Fotos.
// Dient der Vorschau, bis (oder falls nicht) eine passende 3D-Vorlage bereitsteht.
import { T, buehne, textur } from './szene.js';
import { laden } from './formen.js';
import { abstand, kasten } from './bildkern.js';

const flaeche = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
async function bildVon(b) { const u = URL.createObjectURL(b); try { const i = await laden(u), c = flaeche(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); return c; } finally { URL.revokeObjectURL(u); } }
/** Farbe über den Rand hinausziehen, damit die Kante im 3D-Bild nicht ausfranst */
function rand(c) { const o = flaeche(c.width, c.height), g = o.getContext('2d'); for (const [x, y] of [[-2, 0], [2, 0], [0, -2], [0, 2], [0, 0]]) g.drawImage(c, x, y); return o; }
export async function relief(x, hoch = 1.5) {
  const v = await bildVon(x.foto), h = x.rueck ? await bildVon(x.rueck) : flaeche(v.width, v.height); if (!x.rueck) { const g = h.getContext('2d'); g.translate(v.width, 0); g.scale(-1, 1); g.drawImage(v, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = x.farbe; g.fillRect(0, 0, v.width, v.height); }
  const W = v.width >= v.height ? 132 : Math.max(24, Math.round(132 * v.width / v.height)), H = Math.max(24, Math.round(W * v.height / v.width)), k = flaeche(W, H), kg = k.getContext('2d', { willReadFrequently: true }); kg.drawImage(v, 0, 0, W, H); const a = kg.getImageData(0, 0, W, H).data, b = new Uint8Array(W * H); for (let i = 0; i < b.length; i++) b[i] = a[i * 4 + 3] > 110 ? 1 : 0;
  // Höhe aus dem Abstand zum Rand: schmale Teile wie Ärmel bleiben flach, der Rumpf wird voller
  const d = abstand(b, W, H), g0 = Math.max(W, H), z = new Float32Array(W * H); for (let i = 0; i < z.length; i++) { const t = Math.min(1, d[i] / (g0 * .17)); z[i] = b[i] ? Math.sqrt(t * (2 - t)) : 0; } const Z = kasten(kasten(z, W, H, 2), W, H, 2); for (let i = 0; i < Z.length; i++) Z[i] = Math.min(Z[i], Math.max(0, d[i] - 1.4) * .22);
  const s = Math.min(hoch / H, hoch / W), dick = Math.min(W, H) * s * .13, G = new T.Group(); for (const vorn of [true, false]) {
    const p = new T.PlaneGeometry(W * s, H * s, W - 1, H - 1), q = p.attributes.position, uv = p.attributes.uv; for (let i = 0; i < q.count; i++) { q.setZ(i, (vorn ? 1 : -1) * (Z[i] * dick + .0004)); if (!vorn) uv.setX(i, 1 - uv.getX(i)); } if (!vorn) { const n = p.index; for (let i = 0; i < n.count; i += 3) { const t = n.getX(i); n.setX(i, n.getX(i + 1)); n.setX(i + 1, t); } } p.computeVertexNormals();
    const m = new T.Mesh(p, new T.MeshStandardMaterial({ map: textur(rand(vorn ? v : h)), alphaTest: .5, alphaToCoverage: true, roughness: .92 })); m.castShadow = m.receiveShadow = true; G.add(m); }
  return G;
}
/** Drehbare Einzelansicht mit demselben Aufbau wie die anderen 3D-Ansichten */
export async function reliefAnsicht(el, x) {
  const G = await relief(x), f = Math.tan(16 * Math.PI / 180), B = buehne(el, { ziel: () => [0, 0, 0], ab: v => { const d = Math.max(1.72 / 2 / f, 1.62 / 2 / f / v); return [-.38 * d, .1 * d, .92 * d]; }, min: 1.5, max: 9, nah: .9, fern: 1.9 }); if (!B) return null; B.g.add(G); B.zeichne(); return { ende: () => B.ende(), B };
}
