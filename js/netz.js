// Aus dem simulierten Stoff wird ein feines Netz: verfeinern, Teile aufsetzen (Taschen, Kragen, Bündchen), Kanten mit Dicke.
import * as T from '../lib/three.module.min.js';
import { teilen, fuellen, normalen, abstand } from './stoffsim.js';
const V3 = (x, y, z) => new T.Vector3(x, y, z);

/** Eine Stufe Loop-Unterteilung. M = { n, xy, seite, D, nv, X, ao } */
export function verfeinern(M) {
  const { n, xy, seite, D, nv, X, ao } = M, K = new Map(), E = [], anz = D.length / 3;
  for (let t = 0; t < anz; t++) for (let k = 0; k < 3; k++) { const a = D[t * 3 + k], b = D[t * 3 + (k + 1) % 3], c = D[t * 3 + (k + 2) % 3], q = a < b ? a * 65536 + b : b * 65536 + a; let e = K.get(q); if (!e) { e = { a, b, c, d: -1, s: t < nv ? 0 : 1, i: n + E.length }; K.set(q, e); E.push(e); } else { e.d = c; if (e.s !== (t < nv ? 0 : 1)) e.s = 2; } }
  const m = n + E.length, X2 = new Float32Array(m * 3), xy2 = new Float32Array(m * 2), se = new Uint8Array(m), a2 = new Float32Array(m), sum = new Float32Array(n * 3), zahl = new Uint8Array(n), rs = new Float32Array(n * 3), rz = new Uint8Array(n); xy2.set(xy); se.set(seite); a2.set(ao);
  for (const e of E) { for (let k = 0; k < 3; k++) { const A = X[e.a * 3 + k], B = X[e.b * 3 + k]; X2[e.i * 3 + k] = e.d < 0 ? (A + B) / 2 : .375 * (A + B) + .125 * (X[e.c * 3 + k] + X[e.d * 3 + k]); sum[e.a * 3 + k] += B; sum[e.b * 3 + k] += A; if (e.d < 0) { rs[e.a * 3 + k] += B; rs[e.b * 3 + k] += A; } } zahl[e.a]++; zahl[e.b]++; if (e.d < 0) { rz[e.a]++; rz[e.b]++; } xy2[e.i * 2] = (xy[e.a * 2] + xy[e.b * 2]) / 2; xy2[e.i * 2 + 1] = (xy[e.a * 2 + 1] + xy[e.b * 2 + 1]) / 2; se[e.i] = e.s; a2[e.i] = (ao[e.a] + ao[e.b]) / 2; }
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const q = i * 3 + k; if (rz[i] === 2) X2[q] = .75 * X[q] + .125 * rs[q]; else if (rz[i] || !zahl[i]) X2[q] = X[q]; else { const z = zahl[i], b = z === 3 ? .1875 : .375 / z; X2[q] = X[q] * (1 - z * b) + sum[q] * b; } }
  const D2 = new Uint32Array(D.length * 4), id = (a, b) => K.get(a < b ? a * 65536 + b : b * 65536 + a).i; for (let t = 0; t < anz; t++) { const a = D[t * 3], b = D[t * 3 + 1], c = D[t * 3 + 2], p = id(a, b), q = id(b, c), r = id(c, a); D2.set([a, p, r, p, b, q, r, q, c, p, q, r], t * 12); }
  let weg; if (M.weg) { weg = new Uint8Array(m); weg.set(M.weg); for (const e of E) weg[e.i] = M.weg[e.a] & M.weg[e.b]; }
  return { n: m, xy: xy2, seite: se, D: D2, nv: nv * 4, X: X2, ao: a2, weg };
}
/** Offene Kanten als geordnete Schlaufen: Hals, Saum, Ärmel */
export function schlaufen(M) {
  const z = new Map(), { D } = M; for (let t = 0; t < D.length; t += 3) for (let k = 0; k < 3; k++) { const a = D[t + k], b = D[t + (k + 1) % 3], q = a < b ? a * 1048576 + b : b * 1048576 + a; z.has(q) ? z.set(q, null) : z.set(q, [a, b]); }
  const f = new Map(); for (const e of z.values()) if (e) f.set(e[0], e[1]); const o = []; while (f.size) { const s = f.keys().next().value, l = []; let i = s; while (f.has(i)) { l.push(i); const j = f.get(i); f.delete(i); i = j; } if (l.length > 6) { let x = 0, y = 0; for (const i of l) { x += M.xy[i * 2]; y += M.xy[i * 2 + 1]; } o.push({ l, x: x / l.length, y: y / l.length }); } } return o;
}
/** Punkte vom flachen Schnitt auf die gefallene Fläche legen */
export function finder(M) {
  const c = .02, G = [new Map(), new Map()], { xy, D, nv, X } = M, N = M.N, tri = D.length / 3; for (let t = 0; t < tri; t++) { const s = t < nv ? 0 : 1, a = D[t * 3] * 2, b = D[t * 3 + 1] * 2, d = D[t * 3 + 2] * 2, x0 = Math.floor(Math.min(xy[a], xy[b], xy[d]) / c), x1 = Math.floor(Math.max(xy[a], xy[b], xy[d]) / c), y0 = Math.floor(Math.min(xy[a + 1], xy[b + 1], xy[d + 1]) / c), y1 = Math.floor(Math.max(xy[a + 1], xy[b + 1], xy[d + 1]) / c); for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) { const k = (i + 500) * 2000 + j + 1000, l = G[s].get(k); l ? l.push(t) : G[s].set(k, [t]); } }
  return (s, x, y) => { const i = Math.floor(x / c), j = Math.floor(y / c); let bt = -1, bw = null, bd = -1e9; for (let r = 0; r < 4 && bd < -.001; r++) for (let u = -r; u <= r; u++) for (let v = -r; v <= r; v++) { if (Math.max(Math.abs(u), Math.abs(v)) !== r) continue; for (const t of G[s].get((i + u + 500) * 2000 + j + v + 1000) || []) { const A = D[t * 3] * 2, B = D[t * 3 + 1] * 2, C = D[t * 3 + 2] * 2, f = (xy[B] - xy[A]) * (xy[C + 1] - xy[A + 1]) - (xy[C] - xy[A]) * (xy[B + 1] - xy[A + 1]); if (!f) continue; const p = ((x - xy[A]) * (xy[C + 1] - xy[A + 1]) - (xy[C] - xy[A]) * (y - xy[A + 1])) / f, q = ((xy[B] - xy[A]) * (y - xy[A + 1]) - (x - xy[A]) * (xy[B + 1] - xy[A + 1])) / f, w = [1 - p - q, p, q], d = Math.min(...w) * Math.sqrt(Math.abs(f)); if (d > bd) { bd = d; bt = t; bw = w; } } }
    if (bt < 0) return null; if (bd < 0) { bw = bw.map(w => Math.max(0, w)); const q = bw[0] + bw[1] + bw[2]; bw = bw.map(w => w / q); } const p = V3(0, 0, 0), n = V3(0, 0, 0); let ao = 0; for (let k = 0; k < 3; k++) { const v = D[bt * 3 + k]; p.x += X[v * 3] * bw[k]; p.y += X[v * 3 + 1] * bw[k]; p.z += X[v * 3 + 2] * bw[k]; n.x += N[v * 3] * bw[k]; n.y += N[v * 3 + 1] * bw[k]; n.z += N[v * 3 + 2] * bw[k]; ao += M.ao[v] * bw[k]; } return { p, n: n.normalize(), ao }; };
}
/** Geometrie mit allen Feldern, die das Stoffmaterial braucht */
export function geo({ pos, idx, uv, uv1, uv2, ao, nor }) {
  const g = new T.BufferGeometry(), n = pos.length / 3, F = (a, k) => new T.BufferAttribute(a instanceof Float32Array ? a : Float32Array.from(a), k); g.setAttribute('position', F(pos, 3)); g.setAttribute('uv1', F(uv1, 2)); g.setAttribute('uv', F(uv || uv1, 2)); g.setAttribute('uv2', F(uv2 || uv1, 2)); g.setAttribute('ao', F(ao || new Float32Array(n).fill(1), 1)); g.setIndex(new T.BufferAttribute(idx instanceof Uint32Array ? idx : Uint32Array.from(idx), 1)); if (nor) g.setAttribute('normal', F(nor, 3)); else g.computeVertexNormals(); return g;
}
/** Vorder- und Rückenteil als getrennte Netze mit gemeinsamen Normalen an der Naht. Kante: umgeschlagener Saum mit Dicke */
export function huelle(M, box, dick = .002) {
  const { X, xy, D, nv, N, ao } = M, o = []; for (const s of [0, 1]) { const T0 = s ? nv * 3 : 0, T1 = s ? D.length : nv * 3, m = new Map(), pos = [], nor = [], u = [], u1 = [], a = [], idx = []; const v = i => { let k = m.get(i); if (k == null) { k = a.length; m.set(i, k); pos.push(X[i * 3], X[i * 3 + 1], X[i * 3 + 2]); nor.push(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); const x = xy[i * 2], y = xy[i * 2 + 1], q = (x - box[0]) / box[2]; u.push(s ? 1 - q : q, (y - box[1]) / box[3]); u1.push(x, y); a.push(ao[i]); } return k; };
    const R = new Map(); for (let t = T0; t < T1; t += 3) { idx.push(v(D[t]), v(D[t + 1]), v(D[t + 2])); for (let k = 0; k < 3; k++) { const p = D[t + k], q = D[t + (k + 1) % 3], w = p < q ? p * 1048576 + q : q * 1048576 + p; R.has(w) ? R.set(w, null) : R.set(w, [p, q, D[t + (k + 2) % 3]]); } }
    // Saumkante nur an echten Öffnungen: beide Punkte offen und nicht auf der Naht
    const naht = M.nahtKanten, neu = new Map(), rand = (i, c) => { let k = neu.get(i); if (k != null) return k; k = a.length; neu.set(i, k); const n = V3(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]), p = V3(X[i * 3], X[i * 3 + 1], X[i * 3 + 2]), h = V3(X[c * 3], X[c * 3 + 1], X[c * 3 + 2]).sub(p); h.addScaledVector(n, -h.dot(n)).normalize(); const q = v(i); for (const [d, l, r] of [[.5, -.0012, 0], [1, .0004, 1], [1, .011, 1]]) { const z = p.clone().addScaledVector(n, -dick * d).addScaledVector(h, l); pos.push(z.x, z.y, z.z); const w = r ? n.clone().negate() : h.clone().negate(); nor.push(w.x, w.y, w.z); u.push(u[q * 2], u[q * 2 + 1]); u1.push(u1[q * 2], u1[q * 2 + 1] + l); a.push(ao[i] * (r ? .6 : .95)); } return k; };
    for (const e of R.values()) if (e && !naht.has(e[0] < e[1] ? e[0] * 1048576 + e[1] : e[1] * 1048576 + e[0])) { const [p, q, c] = e, A = v(p), B = v(q), a0 = rand(p, c), b0 = rand(q, c); idx.push(A, a0, B, B, a0, b0); for (let k = 0; k < 2; k++) idx.push(a0 + k, a0 + k + 1, b0 + k, b0 + k, a0 + k + 1, b0 + k + 1); }
    o.push(geo({ pos, idx, uv: u, uv1: u1, ao: a, nor })); } return o;
}
/** Welche Kanten Vorder- und Rückenteil verbinden */
export function nahtKanten(M) { const v = new Set(), o = new Set(), { D, nv } = M; for (let t = 0; t < D.length; t += 3) for (let k = 0; k < 3; k++) { const a = D[t + k], b = D[t + (k + 1) % 3], q = a < b ? a * 1048576 + b : b * 1048576 + a; if (t < nv * 3) v.add(q); else if (v.has(q)) o.add(q); } return o; }
export function fertig(M) { M.N = normalen(M.X, M.D); M.nahtKanten = nahtKanten(M); return M; }

const netze = new Map();
/** Aufgesetztes Stoffteil: Fläche in Schnittkoordinaten, d = Abstand zum Grundstoff */
export function flaeche(f, { seite = 0, p, d = .0022, h = .011, dreh = 0, versatz = 0, wulst = 0 }) {
  const k = JSON.stringify([p, h]); let N = netze.get(k); if (!N) { const r = teilen([...p, p[0]], h).slice(0, -1); N = fuellen(r, h); N.r = r.length; N.ab = N.P.map(q => abstand(r, q[0], q[1])); N.um = r.reduce((s, q, i) => s + q[0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * q[1], 0) > 0; if (netze.size > 500) netze.clear(); netze.set(k, N); }
  const pos = [], uv1 = [], uv2 = [], ao = [], idx = [], c = Math.cos(dreh), s = Math.sin(dreh), unten = [];
  N.P.forEach(([x, y], i) => { const q = f(seite, x, y) || { p: V3(x, y, 0), n: V3(0, 0, 1), ao: 1 }, e = d + wulst * Math.sqrt(Math.min(1, N.ab[i] / .03)); pos.push(q.p.x + q.n.x * e, q.p.y + q.n.y * e, q.p.z + q.n.z * e); uv1.push(x * c - y * s + versatz, x * s + y * c); uv2.push(x, y); ao.push(q.ao); if (i < N.r) unten.push(q); });
  for (const [a, b, q] of N.D) seite ? idx.push(a, q, b) : idx.push(a, b, q); const n = ao.length;
  for (let i = 0; i < N.r; i++) for (const e of [d, -.0008]) { const q = unten[i]; pos.push(q.p.x + q.n.x * e, q.p.y + q.n.y * e, q.p.z + q.n.z * e); uv1.push(uv1[i * 2], uv1[i * 2 + 1] + (e < 0 ? d : 0)); uv2.push(uv2[i * 2], uv2[i * 2 + 1]); ao.push(q.ao * (e < 0 ? .55 : .9)); }
  for (let i = 0; i < N.r; i++) { const j = (i + 1) % N.r, a = n + i * 2, b = n + j * 2, dir = N.um !== !!seite; dir ? idx.push(a, a + 1, b, b, a + 1, b + 1) : idx.push(a, b, a + 1, b, b + 1, a + 1); }
  return geo({ pos, idx, uv1, uv2, ao });
}
/** Schlaufe gleichmässig abtasten, Start vorne Mitte, über rechts (x>0) nach hinten. Gibt Punkte mit Aussenrichtung und Lage s 0..1 */
export function halsRing(M, l, n = 96) {
  const P = l.map(i => V3(M.X[i * 3], M.X[i * 3 + 1], M.X[i * 3 + 2])), xy = l.map(i => [M.xy[i * 2], M.xy[i * 2 + 1]]), se = l.map(i => M.seite[i]); let s = 0, b = 1e9; l.forEach((_, i) => { if (se[i] === 0 && Math.abs(xy[i][0]) < b) { b = Math.abs(xy[i][0]); s = i; } }); const q = l.length, dir = xy[(s + 2) % q][0] > xy[(s + q - 2) % q][0] ? 1 : -1, O = Array.from({ length: q + 1 }, (_, k) => (s + dir * k + q * 2) % q);
  let g = [0]; for (let k = 1; k <= q; k++) g.push(g[k - 1] + P[O[k]].distanceTo(P[O[k - 1]])); const L = g[q], R = []; let j = 1; const m = P.reduce((a, p) => a.add(p), V3(0, 0, 0)).divideScalar(q);
  for (let i = 0; i <= n; i++) { const t = L * i / n; while (j < q && g[j] < t) j++; const f = (t - g[j - 1]) / (g[j] - g[j - 1] || 1), p = P[O[j - 1]].clone().lerp(P[O[j]], f); R.push({ p, s: i / n, l: t, x: xy[O[j]][0], hinten: se[O[j]] === 1 }); }
  // Glätten, dann Aussenrichtung aus dem Verlauf
  for (let k = 0; k < 9; k++) { const c = R.map(r => r.p.clone()); for (let i = 0; i < n; i++) R[i].p.copy(c[i]).multiplyScalar(.5).addScaledVector(c[(i + 1) % n], .25).addScaledVector(c[(i + n - 1) % n], .25); R[n].p.copy(R[0].p); }
  for (let i = 0; i <= n; i++) { const a = R[(i + n - 2) % n].p, c = R[(i + 2) % n].p, t = c.clone().sub(a).setY(0); let o = V3(t.z, 0, -t.x); if (o.lengthSq() < 1e-10) o = R[i].p.clone().sub(m).setY(0); o.normalize(); if (o.dot(V3(R[i].p.x - m.x, 0, (R[i].p.z - m.z) * 3)) < 0) o.negate(); R[i].o = o; R[i].t = c.clone().sub(a).normalize(); }
  for (let k = 0; k < 4; k++) { const c = R.map(r => r.o.clone()); for (let i = 0; i < n; i++) R[i].o.copy(c[i]).add(c[(i + 1) % n]).add(c[(i + n - 1) % n]).normalize(); R[n].o.copy(R[0].o); } R.L = L; return R;
}
/** Fläche entlang eines Rings: schnitt(r) gibt [[aussen, hoch, (entlang)], …] */
export function ringFlaeche(R, schnitt, { ao = () => 1, zu = false } = {}) {
  const pos = [], uv1 = [], a = [], idx = []; let m = 0; for (const r of R) { const q = schnitt(r); m = q.length; let l = 0; q.forEach(([o, h, e = 0], k) => { if (k) l += Math.hypot(o - q[k - 1][0], h - q[k - 1][1]); const p = r.p.clone().addScaledVector(r.o, o - (r.neig || 0) * Math.max(0, h)).addScaledVector(r.t, e); p.y += h; pos.push(p.x, p.y, p.z); uv1.push(r.l, l); a.push(ao(k / (m - 1), r)); }); }
  for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < m - 1; k++) { const p = i * m + k, q = p + m; idx.push(p, p + 1, q, q, p + 1, q + 1); } const g = geo({ pos, idx, uv1, ao: a }); if (zu) { const n = g.attributes.normal, e = (R.length - 1) * m; for (let k = 0; k < m; k++) { const x = n.getX(k) + n.getX(e + k), y = n.getY(k) + n.getY(e + k), z = n.getZ(k) + n.getZ(e + k), l = Math.hypot(x, y, z) || 1; n.setXYZ(k, x / l, y / l, z / l); n.setXYZ(e + k, x / l, y / l, z / l); } } return g;
}
/** Mehrere Geometrien mit Lage zu einer verschmelzen */
export function zusammen(L) { const pos = [], nor = [], uv1 = [], idx = []; for (const [g, m] of L) { const q = g.index ? g : g, n = pos.length / 3, p = q.attributes.position, r = q.attributes.normal, nm = new T.Matrix3().getNormalMatrix(m), v = V3(0, 0, 0); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(r, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); uv1.push(q.attributes.uv?.getX(i) || 0, q.attributes.uv?.getY(i) || 0); } if (q.index) for (let i = 0; i < q.index.count; i++) idx.push(q.index.getX(i) + n); else for (let i = 0; i < p.count; i++) idx.push(i + n); } return geo({ pos, idx, uv1, nor }); }
export function auf(q, dreh = 0, h = 0) { const m = new T.Matrix4(), z = q.n, x = V3(1, 0, 0).addScaledVector(z, -z.x).normalize(), y = V3(0, 0, 0).crossVectors(z, x); m.makeBasis(x, y, z); m.multiply(new T.Matrix4().makeRotationZ(dreh)); m.setPosition(q.p.x + z.x * h, q.p.y + z.y * h, q.p.z + z.z * h); return m; }
