// Neutrale Figur aus Körpermassen, Kleider als Hüllen darüber. Komplett selbst gerechnet, kein fremdes Körpermodell.
import { T, raster, mat, entsorgen, buehne, textur } from './szene.js';
import { modell, deutung } from './modell.js'; import { istWeste, mitArm, platz } from './vorlagen.js';
import { stoffMat } from './material.js';
import { hex, mix } from './formen.js';
import { TYPEN } from './daten.js';

const weich = (P, y) => { let i = 0; while (i < P.length - 2 && y > P[i + 1][0]) i++; const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], t = Math.max(0, Math.min(1, (y - b[0]) / (c[0] - b[0]))); return [1, 2].map(k => { const m0 = (c[k] - a[k]) / (c[0] - a[0] || 1) * (c[0] - b[0]), m1 = (d[k] - b[k]) / (d[0] - b[0] || 1) * (c[0] - b[0]), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b[k] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c[k] + (t3 - t2) * m1; }); };
/** Körper aus Massen: Umfang in Ellipsen, Höhen als Anteil der Grösse */
export function koerper(k) {
  const H = k.groesse / 100, el = (u, v) => { const a = u / 100 / (2 * Math.PI) / Math.sqrt((1 + v * v) / 2); return [a, a * v]; }, br = el(k.brust, .7), ta = el(k.taille, .74), hu = el(k.huefte, .74), sh = k.schulter / 200, hals = .0295 * H;
  const P = [[.455, hu[0] * .86, hu[1] * .86], [.485, hu[0] * .97, hu[1] * .97], [.525, hu[0], hu[1]], [.575, (hu[0] + ta[0] * 1.3) / 2.28, (hu[1] + ta[1] * 1.2) / 2.2], [.625, ta[0], ta[1]], [.68, (ta[0] + br[0]) / 2, (ta[1] + br[1]) / 2], [.735, br[0], br[1]], [.775, Math.max(br[0] * .98, sh * .84), br[1] * .93], [.805, sh * .84, br[1] * .74], [.826, sh * .56, br[1] * .58], [.842, hals * 1.28, hals * 1.3], [.86, hals, hals], [.9, hals * .95, hals * .98]].map(p => [p[0] * H, p[1], p[2]]);
  const ob = hu[0] * .54, w = .19, sx = sh * .86, l = [.17 * H, .15 * H], arm = s => [[s * sx, .785 * H, 0], [s * (sx + Math.sin(w) * l[0]), .785 * H - Math.cos(w) * l[0], -.004], [s * (sx + Math.sin(w) * l[0] + Math.sin(w * .7) * l[1]), .785 * H - Math.cos(w) * l[0] - Math.cos(w * .7) * l[1], .03]];
  const f = .5 + .5 * k.brust / 96, armr = [.031 * H * f, .0275 * H * f, .023 * H * f, .021 * H * f, .0155 * H], bein = s => [[s * hu[0] * .5, .5 * H, 0], [s * hu[0] * .5, .28 * H, .004], [s * hu[0] * .5, .05 * H, -.012]], beinr = [ob, ob * .82, .034 * H, .0345 * H, .0215 * H];
  return { H, P, ring: y => weich(P, y), arm, armr, bein, beinr, sh, hu, ta, br };
}
/** Punkt und Radius entlang einer Gliedmasse, t 0..1 */
function glied(pts, rad, t) { const a = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), q = t * (rad.length - 1), i = Math.min(rad.length - 2, q | 0), f = q - i, e = f * f * (3 - 2 * f); return [a.getPoint(t), rad[i] * (1 - e) + rad[i + 1] * e]; }
function netz(ringe, m, uv, deckel, gruppen) { // ringe: [[Vector3 x M+1]]
  const M = ringe[0].length - 1, pos = [], u = [], vorn = [], hint = []; ringe.forEach((r, i) => r.forEach((p, j) => { pos.push(p.x, p.y, p.z); u.push(...(uv ? uv(p, j / M, i / (ringe.length - 1)) : [j / M, i / (ringe.length - 1)])); }));
  for (let i = 0; i < ringe.length - 1; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1, z = gruppen && j < M / 2 ? vorn : hint; z.push(a, b, a + 1, a + 1, b, b + 1); }
  if (deckel) for (const [i, d] of [[0, 1], [ringe.length - 1, 0]]) { const c = pos.length / 3, r = ringe[i], s = r.slice(0, M).reduce((a, p) => a.add(p), new T.Vector3()).divideScalar(M); pos.push(s.x, s.y, s.z); u.push(.5, .5); for (let j = 0; j < M; j++) { const a = i * (M + 1) + j; d ? hint.push(a, a + 1, c) : hint.push(a + 1, a, c); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex([...vorn, ...hint]);
  // Stoffmasse in Metern: rundum aus dem grössten Ring, längs aus der Mittellinie
  { const n = pos.length / 3, w = new Float32Array(n * 2), um = r => r.reduce((s, p, i) => i ? s + p.distanceTo(r[i - 1]) : 0, 0), gr = Math.max(...ringe.map(um)); let v = 0; ringe.forEach((r, i) => { if (i) v += r[M >> 2].distanceTo(ringe[i - 1][M >> 2]); r.forEach((_, j) => { const k = i * (M + 1) + j; w[k * 2] = j / M * gr; w[k * 2 + 1] = v; }); }); g.setAttribute('uv1', new T.BufferAttribute(w, 2)); g.setAttribute('uv2', new T.BufferAttribute(w, 2)); g.setAttribute('ao', new T.BufferAttribute(new Float32Array(n).fill(1), 1)); } if (gruppen) { g.addGroup(0, vorn.length, 0); g.addGroup(vorn.length, hint.length, 1); } g.computeVertexNormals();
  const n = g.attributes.normal; for (let i = 0; i < ringe.length; i++) { const a = i * (M + 1), b = a + M, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; for (const q of [a, b]) n.setXYZ(q, x / l, y / l, z / l); }
  const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; return q;
}
/** Stoffmasse für fertige Körper nachtragen */
const masse = (g, b, h) => { const u = g.attributes.uv, n = u.count, w = new Float32Array(n * 2); for (let i = 0; i < n; i++) { w[i * 2] = u.getX(i) * b; w[i * 2 + 1] = u.getY(i) * h; } g.setAttribute('uv1', new T.BufferAttribute(w, 2)); g.setAttribute('uv2', new T.BufferAttribute(w, 2)); g.setAttribute('ao', new T.BufferAttribute(new Float32Array(n).fill(1), 1)); return g; };
const M = 48, E = 2.35; // Winkel läuft von rechts über vorne (+z) nach links, dann hinten
const oval = (y, a, b, z = 0) => Array.from({ length: M + 1 }, (_, j) => { const w = j / M * Math.PI * 2, c = Math.cos(w), s = Math.sin(w); return new T.Vector3(Math.sign(c) * Math.pow(Math.abs(c), 2 / E) * a, y, Math.sign(s) * Math.pow(Math.abs(s), 2 / E) * b + z); });
const reihe = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
function schlauch(pts, rad, t0, t1, zu, n = 18, N = 24) {
  const R = []; for (const t of reihe(t0, t1, n)) { const [p, r] = glied(pts, rad, t), [q] = glied(pts, rad, Math.min(1, t + .02)), [o] = glied(pts, rad, Math.max(0, t - .02)), d = q.sub(o).normalize(), x = new T.Vector3(1, 0, 0).addScaledVector(d, -d.x).normalize(), z = new T.Vector3().crossVectors(x, d).normalize(), w = zu((t - t0) / (t1 - t0), r); R.push(Array.from({ length: N + 1 }, (_, j) => { const a = j / N * Math.PI * 2; return p.clone().addScaledVector(x, Math.cos(a) * w).addScaledVector(z, Math.sin(a) * w); })); } return R;
}
function figur(k, K) {
  const g = new T.Group(), haut = mat(k.haut, { roughness: .62 }), body = mat(mix(hex(k.haut), '#ffffff', .1), { roughness: .8 }), haar = mat(k.haar, { roughness: .7 }), H = K.H;
  g.add(netz(reihe(.455 * H, .9 * H, 46).map(y => oval(y, ...K.ring(y))), body, null, true));
  for (const s of [-1, 1]) {
    g.add(netz(schlauch(K.arm(s), K.armr, 0, 1, (_, r) => r), haut, null, true)); const sk = new T.Mesh(new T.SphereGeometry(K.armr[0] * 1.02, 20, 16), haut); sk.position.set(...K.arm(s)[0]); g.add(sk);
    const h = K.arm(s)[2], ha = new T.Mesh(new T.SphereGeometry(1, 18, 14), haut); ha.scale.set(.0115 * H, .046 * H, .022 * H); ha.position.set(h[0] + s * .004, h[1] - .034 * H, h[2] + .006); ha.rotation.set(-.12, 0, s * .1); g.add(ha);
    g.add(netz(schlauch(K.bein(s), K.beinr, 0, 1, (_, r) => r), haut, null, true)); const fu = new T.Mesh(new T.SphereGeometry(1, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), haut); fu.scale.set(.026 * H, .046 * H, .073 * H); fu.position.set(K.bein(s)[2][0], 0, .026 * H); fu.name = 'fuss'; g.add(fu);
  }
  const kopf = new T.SphereGeometry(1, 36, 28), p = kopf.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i), q = y < 0 ? 1 + y * .2 : 1; p.setX(i, p.getX(i) * q); p.setZ(i, z * (y < 0 ? 1 + y * .16 : 1) + (z > 0 && y < -.2 ? .06 : 0)); } kopf.computeVertexNormals(); const ko = new T.Mesh(kopf, haut); ko.scale.set(.0445 * H, .067 * H, .0545 * H); ko.position.set(0, .934 * H, .006 * H); g.add(ko);
  const na = new T.Mesh(new T.ConeGeometry(.0065 * H, .024 * H, 10), haut); na.position.set(0, .93 * H, .0605 * H); na.rotation.x = -.18; g.add(na); for (const s of [-1, 1]) { const o = new T.Mesh(new T.SphereGeometry(.0085 * H, 10, 8), haut); o.scale.set(.5, 1.4, 1); o.position.set(s * .0445 * H, .932 * H, 0); g.add(o); }
  if (k.frisur !== 'keine') { const c = new T.SphereGeometry(1, 32, 20, 0, Math.PI * 2, 0, Math.PI * .56); const h = new T.Mesh(c, haar); h.scale.set(.0485 * H, .0705 * H, .061 * H); h.position.set(0, .9385 * H, .003 * H); h.rotation.x = -.42; h.name = 'haar'; g.add(h);
    if (k.frisur === 'lang') { const l = netz(reihe(.8 * H, .955 * H, 10).map((y, i) => oval(y, (.034 + .0024 * i) * H, (.017 + .0024 * i) * H, -.032 * H)), haar, null, true); l.name = 'haarlang'; g.add(l); } if (k.frisur === 'dutt') { const d = new T.Mesh(new T.SphereGeometry(.026 * H, 18, 14), haar); d.position.set(0, 1.0 * H, -.036 * H); d.name = 'haar'; g.add(d); } }
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return g;
}
/** Vorderteil aus dem Bild schneiden: Rumpf ohne Ärmel, Ränder mit Stofffarbe aufgefüllt, Ausschnitt bleibt offen */
function vorne({ c, d }, art, f) {
  const w = c.width, h = c.height, voll = (x, y) => d[(y * w + x) * 4 + 3] > 120, lauf = y => { let m = w >> 1; if (!voll(m, y)) return null; let a = m, b = m; while (a > 0 && voll(a - 1, y)) a--; while (b < w - 1 && voll(b + 1, y)) b++; return [a, b]; }; let y0 = 0, y1 = h - 1; const leer = y => { for (let x = 0; x < w; x += 2) if (voll(x, y)) return false; return true; }; while (y0 < y1 && leer(y0)) y0++; while (y1 > y0 && leer(y1)) y1--;
  const o = document.createElement('canvas'); o.width = 512; o.height = 512; const g = o.getContext('2d'); g.fillStyle = f; 
  if (art === 'zeile') { let l = [w * .25, w * .75]; for (let i = 0; i < 512; i++) { const y = y0 + (y1 - y0) * i / 511 | 0, r = lauf(y); if (r) l = r; g.fillRect(0, i, 512, 1); g.drawImage(c, l[0] + 1, y, Math.max(1, l[1] - l[0] - 2), 1, 0, i, 512, 1); } return o; }
  const br = []; for (let y = y0 + (y1 - y0) * .55 | 0; y < y0 + (y1 - y0) * .88; y += 3) { let a = -1, b = -1, m = w >> 1; for (let k = 0; k < w * .1 && a < 0; k++) for (const x of [m - k, m + k]) if (voll(x, y)) { a = b = x; break; } if (a < 0) continue; while (a > 0 && voll(a - 1, y)) a--; while (b < w - 1 && voll(b + 1, y)) b++; if (a < m && b < m) b = w - a; if (a > m) a = w - b; br.push([a, b]); }
  const med = i => br.map(r => r[i]).sort((a, b) => a - b)[br.length >> 1], l0 = br.length ? med(0) : w * .25, r0 = br.length ? med(1) : w * .75, halb = Math.min(w / 2 - l0, r0 - w / 2) > w * .15 ? Math.min(w / 2 - l0, r0 - w / 2) : (r0 - l0) / 2, mi = halb === (r0 - l0) / 2 ? (l0 + r0) / 2 : w / 2, a = mi - halb, b = mi + halb; g.drawImage(c, a + 1, y0, b - a - 2, y1 - y0, 0, 0, 512, 512);
  // seitlich ausserhalb des Halsausschnitts auffüllen
  const im = g.getImageData(0, 0, 512, 512), q = im.data, [r, gg, bb] = [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16)); for (let y = 0; y < 512; y++) for (const [s, e, t] of [[0, 256, 1], [511, 255, -1]]) for (let x = s; x !== e; x += t) { const k = (y * 512 + x) * 4; if (q[k + 3] > 200) break; q[k] = r; q[k + 1] = gg; q[k + 2] = bb; q[k + 3] = 255; if (y < 120 && Math.abs(x - 256) < 110) break; }
  // Der hintere Kragen läge sonst vor dem Hals
  for (let x = 156; x < 356; x++) { let y = 0; while (y < 90 && q[(y * 512 + x) * 4 + 3] < 120) y++; const an = y; while (y < 110 && q[(y * 512 + x) * 4 + 3] >= 120) y++; let e = y; while (e < y + 8 && q[(e * 512 + x) * 4 + 3] < 120) e++; if (y < 110 && e === y + 8) for (let k = an; k < y; k++) q[(k * 512 + x) * 4 + 3] = 0; } g.putImageData(im, 0, 0); return o;
}
const PASS = { tshirt: { u: .47, w: .012, ar: .36, aw: .011 }, hemd: { u: .455, w: .016, ar: .97, aw: .01 }, pullover: { u: .485, w: .022, ar: .97, aw: .015 }, blazer: { u: .44, w: .034, ar: .97, aw: .021 }, jacke: { u: .5, w: .036, ar: .97, aw: .024 }, mantel: { u: .25, w: .042, ar: .98, aw: .027, weit: .05 }, kleid: { u: .27, w: .01, weit: .11 }, rock: { u: .27, w: .013, weit: .085, o: .635 }, hose: { u: .055, w: .013, saum: .062 }, jeans: { u: .055, w: .01, saum: .054 }, shorts: { u: .3, w: .017, saum: .09 } };
async function kleid(x, K, lage, unten) {
  const g = new T.Group(), H = K.H, weste = istWeste(x), p = weste ? { ...PASS.blazer, w: .021, u: .47 } : PASS[x.typ], f = hex(x.farbe), z = TYPEN[x.typ].zone; const rau = { roughness: .92, side: T.DoubleSide };
  const q = deutung(x), eins = x.foto ? stoffMat({ stoff: q.stoff, farbe: f }) : stoffMat(q), tuch = () => eins;
  if (z === 'schuhe') { const m = await modell(x, { lage: 'liegt' }), p = m.children[0], e = H / 1.76; m.position.z = .01; if (x.foto) { m.position.x = K.bein(1)[2][0]; g.add(m); return g; } p.children.forEach((c, i) => { c.scale.setScalar(e); c.position.set(K.bein(i ? 1 : -1)[2][0], 0, 0); }); g.add(m); return g; }
  if (z === 'acc') return zubehoer(x, K, tuch, g);
  if (!p) return g;
  const extra = p.w + (z === 'schicht' ? .008 : 0) + (z === 'oben' && unten ? .008 : 0);
  const bild = async (art, yo, yu, amax) => { const c = vorne(await raster(x), art, f), t = textur(c); return [new T.MeshStandardMaterial({ map: t, alphaTest: .5, ...rau }), (q, j) => [art === 'zeile' ? 1 - (j <= .5 ? (1 - Math.cos(j * 2 * Math.PI)) / 2 : (1 - Math.cos((1 - j) * 2 * Math.PI)) / 2) : .5 + q.x / amax / 2, (q.y - yu) / (yo - yu)]]; };
  const rumpf = async (yu, yo, art) => {
    const hu = .515 * H, ys = reihe(yu, yo, 60), mass = ys.map(y => { const [a, b] = K.ring(Math.max(y, .485 * H)), r = K.ring(.735 * H); let A = a + extra, B = b + extra; if (z !== 'unten' && x.typ !== 'kleid' && y < .72 * H) { A = Math.max(A, r[0] * .93 + extra); B = Math.max(B, r[1] * .9 + extra); } if (y < hu && p.weit) { const t = (hu - y) / (hu - yu); A = Math.max(A, K.hu[0] + extra) + p.weit * t; B = Math.max(B, K.hu[1] + extra) + p.weit * .9 * t; } else if (y < hu) { A = Math.max(A, K.hu[0] + extra); B = Math.max(B, K.hu[1] + extra); } return [y, A, B]; });
    const am = Math.max(...mass.filter(m => m[0] > .5 * H).map(m => m[1])), falten = x.typ === 'rock' ? .012 : x.typ === 'kleid' ? .009 : 0, [mv, uv] = await bild(art, yo, yu, am), mh = tuch(1, 1), R = mass.map(([y, a, b]) => { const r = oval(y, a, b); if (falten && y < hu) r.forEach((q, j) => { const s = 1 + Math.sin(j / M * Math.PI * 2 * 12) * falten * 4 * (hu - y) / (hu - yu) * .5; q.x *= s; q.z *= s; }); return r; });
    g.add(netz(R, [mv, mh], uv, false, true)); return am;
  };
  if (z === 'oben' || z === 'schicht') { await rumpf(p.u * H, (z === 'schicht' ? .838 : .834) * H, 'mitte'); if (x.foto || mitArm(x)) for (const s of [-1, 1]) { g.add(netz(schlauch(K.arm(s), K.armr, 0, p.ar, (t, r) => r + p.aw * Math.min(1, .55 + t * 2.5) + (x.typ === 'tshirt' ? .006 * t : 0)), tuch(.28, .55 * p.ar))); const k = new T.Mesh(masse(new T.SphereGeometry(K.armr[0] + p.aw * .57, 22, 16), .3, .15), tuch()); k.position.set(...K.arm(s)[0]); k.scale.y = .96; g.add(k); } }
  else if (x.typ === 'kleid') await rumpf(p.u * H, .815 * H, 'zeile'); else if (x.typ === 'rock') await rumpf(p.u * H, p.o * H, 'zeile');
  else { const yb = .64 * H, m = tuch(.5, .3); g.add(netz(reihe(.452 * H, yb, 20).map(y => { const [a, b] = K.ring(Math.max(y, .455 * H)); return oval(y, a + extra, b + extra); }), m)); const e = (0.5 * H - p.u * H) / (.45 * H); for (const s of [-1, 1]) g.add(netz(schlauch(K.bein(s), K.beinr, 0, e, (t, r) => Math.max(r + extra * (t < .1 ? .6 : 1), p.saum * H / 1.76)), tuch(.45, .9 * e)));
    const bund = netz(reihe(yb - .022 * H, yb + .001, 3).map(y => { const [a, b] = K.ring(y); return oval(y, a + extra + .002, b + extra + .002); }), mat(mix(f, '#000000', .16), rau)); g.add(bund); const kn = new T.Mesh(new T.CylinderGeometry(.007, .007, .004, 16), mat('#c9a25d', { metalness: .6, roughness: .4 })); kn.rotation.x = Math.PI / 2; kn.position.set(0, yb - .011 * H, K.ring(yb)[1] + extra + .003); g.add(kn); }
  return g;
}
/** Tiefe der Brust auf Höhe y */
const vorn = (K, y) => Math.max(K.ring(y)[1], y < .72 * K.H ? K.ring(.735 * K.H)[1] * .9 : 0);
async function zubehoer(x, K, tuch, g) {
  const H = K.H, f = hex(x.farbe);
  if (x.typ === 'waesche') return g; // Wäsche liegt unter den Kleidern
  const art = x.foto ? '' : platz(x, 'acc'); if (art === 'mknopf') return g; // zu klein für die Figur
  if (['tuch', 'klammer'].includes(art) || !x.foto && deutung(x).V.zubehoer === 'hosentraeger') { const m = await modell(x, { lage: 'liegt' }); g.add(m); if (art === 'tuch') { m.scale.set(.62, .4, .62); m.position.set(.052 * H, .722 * H, K.br[1] + .036); } else if (art === 'klammer') m.position.set(0, .7 * H, vorn(K, .7 * H) + .0305); else { m.scale.set(1, .23 * H / .73, (K.br[1] + .03) / .034); m.position.y = .612 * H; } return g; }
  if (!x.foto && ['muetze', 'brille', 'schmuck', 'krawatte', 'tasche'].includes(x.typ)) {
    const m = await modell(x, { lage: 'liegt', buegel: false }), v = deutung(x).V.zubehoer, h = K.arm(1)[2], e = H / 1.76; g.add(m); m.traverse(o => { if (o.name === 'buegel') o.visible = false; });
    if (x.typ === 'muetze') { m.scale.setScalar(1.06 * e); m.position.set(0, (v === 'baske' ? .972 : .952) * H, -.004); m.rotation.x = -.1; if (v === 'baske') m.scale.multiplyScalar(.86); }
    else if (x.typ === 'brille') { m.scale.setScalar(1.12 * e); m.position.set(0, .938 * H - .034, .0655 * H); }
    else if (v === 'uhr') { const [a] = glied(K.arm(1), K.armr, .93); m.rotation.set(0, 1.25, Math.PI / 2); m.scale.setScalar(.92 * e); m.position.set(a.x + .03, a.y, a.z); }
    else if (v === 'kette') { m.scale.setScalar(1.15 * e); m.position.set(0, .852 * H - .23, K.br[1] * .92 + .02); m.rotation.x = -.16; }
    else if (x.typ === 'krawatte') { if (deutung(x).V.s.fliege) m.position.set(0, .8 * H, K.br[1] + .03); else { // Krawatte folgt der Brust zwischen Hemd und Jacke
      g.remove(m); const o = deutung(x).V.s, L = .29 * H, k = new T.PlaneGeometry(1, 1, 6, 48), p = k.attributes.position; for (let i = 0; i < p.count; i++) { const t = .5 - p.getY(i), u = p.getX(i) * 2, b = (.013 + .025 * t) * (o.br || 1), y = .812 * H - L * t - (o.gerade ? 0 : .034 * (1 - Math.abs(u)) * Math.max(0, t * 9 - 8)); p.setXYZ(i, u * b, y, vorn(K, y) + .0268 + .0012 * (1 - u * u)); } k.computeVertexNormals(); g.add(new T.Mesh(masse(k, .08, L), tuch())); const kn = new T.Mesh(masse(new T.CylinderGeometry(.0185, .0125, .034, 24), .1, .034), tuch()); kn.scale.z = .5; kn.position.set(0, .812 * H, vorn(K, .812 * H) + .03); g.add(kn); } }
    else { const u = m.userData, k = new T.Box3().setFromObject(m), q = k.getSize(new T.Vector3()), s = Math.min(1, .62 / q.y); m.scale.setScalar(s); m.rotation.y = 1.35; m.position.set(h[0] + .05, h[1] - .045 * H - q.y * s * .96, h[2] + .015); }
    return g;
  }
  if (x.typ === 'muetze') { const m = new T.Mesh(new T.SphereGeometry(1, 32, 18, 0, Math.PI * 2, 0, Math.PI * .5), mat(f)); m.scale.set(.053 * H, .078 * H, .063 * H); m.position.set(0, .946 * H, -.002); m.rotation.x = -.16; g.add(m); }
  else if (x.typ === 'schal') { const t = tuch(.5, .1); for (const [y, r] of [[.852, .056], [.868, .05]]) { const q = new T.Mesh(masse(new T.TorusGeometry(r * H, .017 * H, 14, 40), .6, .18), t); q.rotation.x = Math.PI / 2 - .12; q.scale.z = 1.25; q.position.y = y * H; g.add(q); } const z = K.br[1] + .058; for (const [s, l] of [[-1, .25], [1, .19]]) { const q = new T.Mesh(masse(new T.BoxGeometry(.05 * H, l * H, .014, 1, 8), .09, l * H), t); q.position.set(s * .03 * H, (.845 - l / 2) * H, z); q.rotation.x = -.05; q.rotation.z = s * -.04; g.add(q); } }
  else if (x.typ === 'guertel') { const y = .632 * H, [a, b] = K.ring(y); g.add(netz(reihe(y - .017, y + .017, 2).map(v => oval(v, a + .034, b + .034)), tuch())); const s = new T.Mesh(new T.TorusGeometry(.021, .004, 8, 4), mat('#c9a25d', { metalness: .7, roughness: .3 })); s.rotation.z = Math.PI / 4; s.position.set(0, y, b + .037); g.add(s); }
  else { const h = K.arm(1)[2], q = await modell(x, { lage: 'liegt' }); q.scale.setScalar(.9); q.position.set(h[0] + .03, h[1] - .046 * H - .33, h[2] + .02); q.rotation.y = 1.0; g.add(q); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
export function avatar3d(el) {
  let H = 1.76; const B = buehne(el, { ziel: () => [0, H * .485, 0], ab: a => { const f = Math.tan(16 * Math.PI / 180), d = Math.max(H * 1.25 / 2 / f, .56 / f / a); return [-.42 * d * .5, H * .58, d]; }, min: 1, max: 7, nah: .7, fern: 1.65 }); if (!B) return null; let lauf = 0; Object.assign(B.l.shadow.camera, { left: -1.2, right: 1.2, top: 2.2, bottom: -1.2 }); B.l.shadow.camera.updateProjectionMatrix();
  async function bau(k, teile) {
    const ich = ++lauf, K = koerper(k), neu = new T.Group(), F = figur(k, K); neu.add(F); const zonen = teile.map(x => TYPEN[x.typ].zone), beine = zonen.includes('unten'), i = ['unten', 'ganz', 'oben', 'schicht', 'schuhe', 'acc'];
    for (const x of [...teile].sort((a, b) => i.indexOf(TYPEN[a.typ].zone) - i.indexOf(TYPEN[b.typ].zone) || istWeste(b) - istWeste(a))) neu.add(await kleid(x, K, 0, beine)); if (ich !== lauf) { entsorgen(neu); return; }
    F.traverse(o => { if (o.name === 'fuss' && zonen.includes('schuhe') || o.name === 'haar' && teile.some(x => x.typ === 'muetze')) o.visible = false; });
    const p = new T.Mesh(new T.CylinderGeometry(.42, .44, .035, 64), mat('#f0dcd8', { roughness: .8 })); p.position.y = -.018; p.receiveShadow = true; neu.add(p); const b = new T.Mesh(new T.PlaneGeometry(200, 200), new T.ShadowMaterial({ opacity: .18 })); b.rotation.x = -Math.PI / 2; b.position.y = -.036; b.receiveShadow = true; neu.add(b);
    const neuH = K.H !== H || !B.g.children.length; H = K.H; entsorgen(B.g); B.g.add(neu); if (neuH) B.blick(); B.zeichne();
  }
  return { bau, blick: B.blick, ende: () => { lauf++; B.ende(); }, B };
}
