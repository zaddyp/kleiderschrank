// Person im Bild finden: Umriss und Haltung aus dem Pose-Modell. Reine Rechnung, Bilder bleiben im Arbeitsspeicher.
import { skaliere, anKanten } from './bildkern.js'; import { groesstes, umriss } from './koerpermass.js';
export const N = 256;
/** Quadratischer Ausschnitt { x, y, s } als Eingabe 256 x 256 x 3, Werte 0 bis 1. Verkleinert wird als Flächenmittel */
export function eingabe({ w, h, d }, A) {
  const o = new Float32Array(N * N * 3), t = A.s / N, n = Math.max(1, Math.min(4, Math.round(t))); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let r = 0, g = 0, b = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = Math.floor(A.x + (x + (i + .5) / n) * t), v = Math.floor(A.y + (y + (j + .5) / n) * t); if (u < 0 || v < 0 || u >= w || v >= h) continue; const k = (v * w + u) * 4; r += d[k]; g += d[k + 1]; b += d[k + 2]; } const k = (y * N + x) * 3, q = 255 * n * n; o[k] = r / q; o[k + 1] = g / q; o[k + 2] = b / q; } return o;
}
export const ganz = ({ w, h }) => { const s = Math.max(w, h); return { x: (w - s) / 2, y: (h - s) / 2, s }; };
const G = v => 1 / (1 + Math.exp(-Math.max(-12, Math.min(12, v))));
/** Punkte des Skeletts in Bildkoordinaten: [x, y, sichtbar] */
export const punkte = (l, A) => Array.from({ length: 33 }, (_, i) => [A.x + l[i * 5] * A.s / N, A.y + l[i * 5 + 1] * A.s / N, G(l[i * 5 + 3])]);
/** Enger Ausschnitt um die erkannte Person, null wenn niemand da ist */
export function person(m, A) { let x0 = N, x1 = -1, y0 = N, y1 = -1; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (m[y * N + x] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; } if (y1 - y0 < N * .15) return null; const s = Math.max(y1 - y0, x1 - x0) * 1.16 * A.s / N; return { x: A.x + (x0 + x1 + 1) / 2 * A.s / N - s / 2, y: A.y + (y0 + y1 + 1) / 2 * A.s / N - s / 2, s }; }
/** Feiner Umriss: grobe Maske auf das Bild vergrössern und an die Kanten ziehen. Zurück kommt nur die Form, kein Bild */
export function feinerUmriss(m, A, bild) {
  const x0 = Math.max(0, Math.floor(A.x)), y0 = Math.max(0, Math.floor(A.y)), x1 = Math.min(bild.w, Math.ceil(A.x + A.s)), y1 = Math.min(bild.h, Math.ceil(A.y + A.s)), w = x1 - x0, h = y1 - y0, W = Math.round(A.s), gross = skaliere(m.map(G), N, N, W, W), ox = Math.round(x0 - A.x), oy = Math.round(y0 - A.y), M = new Float32Array(w * h), d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) { const v = Math.min(W - 1, y + oy) * W; for (let x = 0; x < w; x++) M[y * w + x] = gross[v + Math.min(W - 1, x + ox)]; d.set(bild.d.subarray(((y + y0) * bild.w + x0) * 4, ((y + y0) * bild.w + x1) * 4), y * w * 4); }
  const f = anKanten(M, { w, h, d }, Math.max(2, Math.round(A.s / N * 1.5)), 6e-4); d.fill(0); const b = new Uint8Array(w * h); for (let i = 0; i < b.length; i++) b[i] = Math.round(255 * Math.min(1, Math.max(0, (M[i] > .97 ? 1 : M[i] < .03 ? 0 : f[i])))); const U = umriss(groesstes({ w, h, d: b })); if (U) U.rand = { oben: U.oben + y0 < 3, unten: U.unten + y0 > bild.h - 4 }; return U && { ...U, y0 };
}
/** Was die Person noch ändern soll. Leer heisst bereit. P: Punkte, A: enger Ausschnitt, B: Bildgrösse */
export function haltung(P, A, B, seite) {
  if (!A) return 'da'; const h = A.s / 1.16, oben = A.y + (A.s - h) / 2, unten = oben + h, [ls, rs, lh, rh, lw, rw, lf, rf] = [11, 12, 23, 24, 15, 16, 27, 28].map(i => P[i]);
  if (oben < B.h * .012 || unten > B.h * .988) return 'weiter'; if (h < B.h * .5) return 'naeher'; const mx = (lh[0] + rh[0]) / 2; if (Math.abs(mx - B.w / 2) > B.w * .2) return 'mitte'; const breit = Math.abs(ls[0] - rs[0]) / h;
  if (seite === 'vorn') { if (breit < .13) return 'frontal'; for (const [s, w] of [[ls, lw], [rs, rw]]) { if (w[1] < s[1] + .1 * h) return 'runter'; if (Math.abs(w[0] - s[0]) / (w[1] - s[1]) < .2) return 'arme'; } if (Math.abs(lf[0] - rf[0]) / h < .06) return 'beine'; return ''; }
  if (breit > .075) return 'drehen'; if ([lw, rw].some(w => w[1] < (ls[1] + lh[1]) / 2)) return 'runter'; if ([lw, rw].some(w => w[2] > .5 && Math.abs(w[0] - mx) / h > .1)) return 'anliegen'; return '';
}
/** Abstand und Höhe der Kamera aus der Grösse der Person. Brennweite wie bei üblichen Handykameras, Handy senkrecht */
export function kamera(U, B, groesse) { const m = U.h / (groesse / 100); return { D: .75 * Math.max(B.w, B.h) / m, c: Math.max(0, Math.min(2, (U.unten + (U.y0 || 0) - B.h / 2) / m)) }; }
