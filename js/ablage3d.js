// Der Platz neben dem Schrank: Kleiderständer oder Stuhl für Getragenes, Wäschekorb oder Kleiderberg für die Wäsche
import { T, mat, textur, istSchuh } from './szene.js';
import { modell } from './modell.js';
import { TYPEN } from './daten.js';
import { zustand } from './logik.js';

/** Breite des Platzes samt Abstand zum Schrank, in Metern */
export const BREITE = 1.5;
const ZEIGT = { staender: 14, stuhl: 9, korb: 9, berg: 14 }; // mehr Stücke stehen nur in der Liste
const zufall = s => { let z = [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7) || 7; return () => (z = z * 16807 % 2147483647) / 2147483647; };
const kl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), V3 = (...a) => new T.Vector3(...a);
const haengt = x => TYPEN[x.typ].zone !== 'acc' && !istSchuh(x);

/* Möbel */
const teil = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const stab = (g, m, a, b, r) => { const d = b.clone().sub(a), o = teil(g, new T.CylinderGeometry(r, r, d.length(), 16), m); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); return o; };
function staender(h) {
  const g = new T.Group(), m = mat('#2b2829', { metalness: .55, roughness: .42 }), b = .46, H = 1.66, t = .19, holz = mat(h.f, { roughness: .6 });
  for (const s of [-1, 1]) { stab(g, m, V3(s * b, .05, 0), V3(s * b, H, 0), .012); stab(g, m, V3(s * b, .035, -t), V3(s * b, .035, t), .012); for (const z of [-t, t]) teil(g, new T.SphereGeometry(.018, 14, 10), m, s * b, .018, z); }
  stab(g, m, V3(-b - .05, H, 0), V3(b + .05, H, 0), .012); for (const s of [-1, 1]) teil(g, new T.SphereGeometry(.016, 14, 10), m, s * (b + .05), H, 0); teil(g, new T.BoxGeometry(b * 2 - .02, .018, t * 1.7), holz, 0, .1, 0); g.userData = { stange: H, b: b * 2, brett: .109 }; return g;
}
function stuhl(h) {
  const g = new T.Group(), m = mat(h.f, { roughness: .55 }), sitz = .46, b = .21, t = .2, o = new T.Shape(), r = .05; o.moveTo(-b + r, -t); o.lineTo(b - r, -t); o.quadraticCurveTo(b, -t, b, -t + r); o.lineTo(b + .01, t - r); o.quadraticCurveTo(b + .01, t, b - r, t); o.lineTo(-b + r, t); o.quadraticCurveTo(-b - .01, t, -b - .01, t - r); o.lineTo(-b, -t + r); o.quadraticCurveTo(-b, -t, -b + r, -t);
  const s = teil(g, new T.ExtrudeGeometry(o, { depth: .022, bevelSize: .006, bevelThickness: .006, bevelSegments: 3 }), m, 0, sitz - .006, 0); s.rotation.x = Math.PI / 2;
  for (const x of [-1, 1]) { stab(g, m, V3(x * .2, 0, .2), V3(x * .175, sitz - .03, .165), .015); stab(g, m, V3(x * .2, 0, -.23), V3(x * .17, sitz, -.2), .016); stab(g, m, V3(x * .165, sitz - .01, -.205), V3(x * .135, .9, -.24), .013); stab(g, m, V3(x * .19, .2, .18), V3(x * .19, .2, -.2), .009); }
  for (const y of [.62, .76, .88]) { const k = new T.CatmullRomCurve3([-1, -.5, 0, .5, 1].map(x => V3(x * .135, y, -.205 - (y - .46) * .08 - .014 * (1 - x * x)))), q = teil(g, new T.TubeGeometry(k, 24, .012, 10), m); } g.userData = { sitz: sitz + .004, lehne: .9 }; return g;
}
/** Geflecht als Bild: helle und dunkle Halme, die abwechselnd oben liegen */
function geflecht() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'), z = zufall('korb'); g.fillStyle = '#6b4c2c'; g.fillRect(0, 0, 128, 64);
  for (let j = 0; j < 4; j++) for (let i = -1; i < 4; i++) { const x = i * 32 + (j % 2) * 16, y = j * 16, l = g.createLinearGradient(0, y, 0, y + 16); l.addColorStop(0, '#8f6b41'); l.addColorStop(.4, ['#d9b98a', '#cfae7e', '#e0c297'][z() * 3 | 0]); l.addColorStop(1, '#7d5b35'); g.fillStyle = l; g.beginPath(); g.ellipse(x + 16, y + 8, 17, 7, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(80,52,26,.25)'; g.lineWidth = 1; for (const d of [-3, 0, 3]) { g.beginPath(); g.moveTo(x + 2, y + 8 + d); g.quadraticCurveTo(x + 16, y + 7 + d, x + 30, y + 8 + d); g.stroke(); } }
  const t = textur(c, true); t.repeat.set(13, 8); return t;
}
const KORB = { h: .5, r: .24 };
function korb() {
  const g = new T.Group(), t = geflecht(), m = new T.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 2.5, roughness: .9, side: T.DoubleSide }), { h, r } = KORB, P = []; for (let i = 0; i <= 16; i++) { const u = i / 16; P.push(new T.Vector2(r * (.8 + .2 * Math.sin(u * 1.7)), u * h)); } teil(g, new T.LatheGeometry(P, 56), m);
  teil(g, new T.CircleGeometry(r * .8, 40).rotateX(-Math.PI / 2), mat('#5a4026'), 0, .006, 0); const rand = mat('#c29f6c', { roughness: .85 }); teil(g, new T.TorusGeometry(P.at(-1).x, .012, 10, 64).rotateX(Math.PI / 2), rand, 0, h, 0); for (const s of [-1, 1]) { const q = teil(g, new T.TorusGeometry(.055, .009, 8, 24, Math.PI), rand, s * (r + .003), h - .005, 0); q.rotation.y = Math.PI / 2; } return g;
}

/* Hingeworfene Kleider: ein Tuch fällt auf das, was schon da liegt, und verformt das ganze Modell samt Kragen und Knöpfen */
const Z = .02, N = 81, R = (N - 1) / 2 * Z;
const feld = f => { const H = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = f(i * Z - R, j * Z - R); return H; };
const hoehe = (H, x, z) => { const u = kl((x + R) / Z, 0, N - 1.001), v = kl((z + R) / Z, 0, N - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i; return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + N] * (1 - a) + H[k + N + 1] * a) * b; };
function glatt(H, mal) { for (let m = 0; m < mal; m++) { const Q = H.slice(); for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; H[k] = (Q[k] * 4 + Q[k - 1] + Q[k + 1] + Q[k - N] + Q[k + N]) / 8; } } return H; }
/** Lässt ein Tuch b × h zerknüllt fallen. eng: wie stark zusammengeschoben, grenze: Radius, in dem es bleibt */
function fallen(H, b, h, z, { eng, grenze, mitte, rest = 1 }) {
  const s = .034, nx = Math.max(5, Math.round(b / s)), ny = Math.max(5, Math.round(h / s)), n = (nx + 1) * (ny + 1), P = new Float32Array(n * 3), Q = new Float32Array(n * 3), dx = b / nx, dy = h / ny, w = z() * 6.28, c = Math.cos(w), si = Math.sin(w), W = [0, 1, 2, 3, 4].map(() => [z() * 6.28, 9 + z() * 17, z() * 6.28, .5 + z() * .6]), C = [], id = (i, j) => j * (nx + 1) + i;
  let top = 0; for (const v of H) if (v > top) top = v;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const k = id(i, j) * 3; let u = (i * dx - b / 2), v = (j * dy - h / 2), q = 0; for (const [a, f, p, m] of W) q += Math.sin((u * Math.cos(a) + v * Math.sin(a)) * f + p) * m; u *= eng; v *= eng; const x = mitte[0] + u * c - v * si + .012 * (z() - .5), y = mitte[1] + u * si + v * c + .012 * (z() - .5); P[k] = x; P[k + 2] = y; P[k + 1] = hoehe(H, x, y) + .05 + .022 * q; }
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = id(i, j), v = (o, p, l, f) => { if (o <= nx && o >= 0 && p <= ny) C.push([a, id(o, p), l, f]); }; v(i + 1, j, dx, .5); v(i, j + 1, dy, .5); v(i + 1, j + 1, Math.hypot(dx, dy), .3); v(i - 1, j + 1, Math.hypot(dx, dy), .3); v(i + 2, j, dx * 2, .12); v(i, j + 2, dy * 2, .12); }
  for (const q of C) q[2] *= rest; Q.set(P);
  for (let t = 0; t < 46; t++) {
    for (let k = 0; k < n * 3; k += 3) for (let a = 0; a < 3; a++) { const v = (P[k + a] - Q[k + a]) * .86; Q[k + a] = P[k + a]; P[k + a] += kl(v, -.02, .02) - (a === 1 ? .0011 : 0); }
    for (let r = 0; r < 5; r++) { for (const [a, e, l, f] of C) { const i = a * 3, j = e * 3, x = P[j] - P[i], y = P[j + 1] - P[i + 1], q = P[j + 2] - P[i + 2], d = Math.sqrt(x * x + y * y + q * q) || 1e-6, m = (d - l) / d * f; P[i] += x * m; P[i + 1] += y * m; P[i + 2] += q * m; P[j] -= x * m; P[j + 1] -= y * m; P[j + 2] -= q * m; }
      for (let k = 0; k < n * 3; k += 3) { if (grenze) { const x = P[k], y = P[k + 2], d = Math.hypot(x, y); if (d > grenze) { P[k] = x / d * grenze; P[k + 2] = y / d * grenze; } } const u = hoehe(H, P[k], P[k + 2]) + .012; if (P[k + 1] < u) { P[k + 1] = u; Q[k] = P[k]; Q[k + 2] = P[k + 2]; } } }
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (let a = 0; a < 1; a += .34) for (let e = 0; e < 1; e += .34) { const g = m => (P[id(i, j) * 3 + m] * (1 - a) + P[id(i + 1, j) * 3 + m] * a) * (1 - e) + (P[id(i, j + 1) * 3 + m] * (1 - a) + P[id(i + 1, j + 1) * 3 + m] * a) * e, x = Math.round((g(0) + R) / Z), y = Math.round((g(2) + R) / Z); if (x >= 0 && y >= 0 && x < N && y < N) { const k = y * N + x; H[k] = Math.max(H[k], g(1) + .008); } }
  glatt(H, 2); return { P, nx, ny };
}
/** Biegt alle Teile eines flachen Modells auf das gefallene Tuch */
function biegen(m, box, { P, nx, ny }) {
  const g = box.getSize(V3()), mi = box.getCenter(V3()), v = V3(), flach = Math.min(.22, .03 / Math.max(.001, g.z)), pos = (i, j, k) => P[(j * (nx + 1) + i) * 3 + k], weg = []; m.updateMatrixWorld(true);
  m.traverse(o => { if (!o.isMesh) return; if (o.isInstancedMesh) { weg.push(o); return; } const geo = o.geometry = o.geometry.clone(), A = geo.attributes.position, M = o.matrixWorld;
    for (let q = 0; q < A.count; q++) { v.fromBufferAttribute(A, q).applyMatrix4(M); const s = kl((v.x - box.min.x) / g.x) * nx, t = kl((v.y - box.min.y) / g.y) * ny, i = Math.min(nx - 1, s | 0), j = Math.min(ny - 1, t | 0), a = s - i, b = t - j, d = (v.z - mi.z) * flach, O = [], X = [], Y = []; for (let k = 0; k < 3; k++) { const p = pos(i, j, k), r = pos(i + 1, j, k), u = pos(i, j + 1, k), w = pos(i + 1, j + 1, k); O[k] = (p * (1 - a) + r * a) * (1 - b) + (u * (1 - a) + w * a) * b; X[k] = (r - p) * (1 - b) + (w - u) * b; Y[k] = (u - p) * (1 - a) + (w - r) * a; } const n = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]], l = Math.hypot(...n) || 1; A.setXYZ(q, O[0] + n[0] / l * d, O[1] + n[1] / l * d, O[2] + n[2] / l * d); }
    o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); A.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); geo.computeBoundingBox(); });
  for (const o of weg) o.removeFromParent(); m.traverse(o => { if (!o.isMesh) { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); } }); return m;
}
async function haufen(liste, art, o, da, dazu) {
  const k = art === 'korb', L = liste.slice(0, ZEIGT[art]).reverse(), voll = k ? kl(.5 - L.length * .06, .05, .43) : 0, H = feld((x, z) => { if (!k) return 0; const d = Math.hypot(x, z); return d < KORB.r - .02 ? voll : d < KORB.r + .1 ? KORB.h + .016 : 0; });
  for (const [i, x] of L.entries()) {
    if (!da()) return; const z = zufall(x.id + i), w = i * 2.4 + z(), weit = k ? .05 : Math.min(.2, .05 + i * .02), mitte = [Math.cos(w) * weit, Math.sin(w) * weit * (k ? 1 : .8)], G = new T.Group(); G.userData = { id: x.id, art: 'haufen', ablage: 'w' };
    if (istSchuh(x) || TYPEN[x.typ].zone === 'acc' && x.typ !== 'waesche') { const m = await modell(x, { ...o, lage: 'liegt' }); m.rotation.y = z() * 6; G.add(m); m.position.set(mitte[0], hoehe(H, ...mitte) + .005, mitte[1]); }
    else { const m = await modell(x, { ...o, fein: 1, buegel: false }); m.updateMatrixWorld(true); const b = new T.Box3().setFromObject(m), g = b.getSize(V3()); biegen(m, b, fallen(H, g.x, g.y, z, { eng: k ? .46 : .5, grenze: k ? KORB.r + (i > L.length - 3 ? -.005 : -.035) : 0, mitte })); G.add(m); }
    await dazu(G);
  }
}

/** Baut den Platz in die Gruppe. Gibt die Ziele für die Kamera zurück: [Mitte, Breite, Höhe] */
export async function ablage(kleider, { x0, tief, holz, was = {}, o, da, dazu }) {
  const g = kleider.filter(x => zustand(x) === 'getragen').sort((a, b) => (b.zuletzt || 0) - (a.zuletzt || 0)), w = kleider.filter(x => zustand(x) === 'wasch'), A = was.g === 'stuhl' ? 'stuhl' : 'staender', B = was.w === 'berg' ? 'berg' : 'korb', gx = x0 + (A === 'stuhl' ? .5 : .68), wx = x0 + (B === 'korb' ? 1.2 : 1.13), gz = -tief / 2 + (A === 'stuhl' ? .45 : .3), wz = -tief / 2 + .72; // Abstand zur Wand hinter dem Schrank
  const M = (A === 'stuhl' ? stuhl : staender)(holz); M.position.set(gx, 0, gz); if (A === 'stuhl') M.rotation.y = -.3; const U = M.userData; M.userData = { ablage: 'g' }; await dazu(M);
  const K = B === 'korb' ? korb() : new T.Group(); K.position.set(wx, 0, wz); K.userData = { ablage: 'w' }; await dazu(K);
  const zeig = g.slice(0, ZEIGT[A]), ins = async (G, ...p) => { G.position.set(...p); M.add(G); await dazu(null); };
  const stapeln = async (L, y, x1, b, t) => { let x = -b / 2, hh = 0, sp = 0; const mittig = b < .5; for (const it of L) { if (!da()) return; const m = await modell(it, { ...o, lage: 'liegt' }), G = new T.Group(); G.userData = { id: it.id, art: 'liegt', ablage: 'g' }; if (['waesche', 'krawatte'].includes(it.typ)) m.rotation.x = -Math.PI / 2; G.add(m); m.updateMatrixWorld(true); const q = new T.Box3().setFromObject(m), s = q.getSize(V3()), f = Math.min(1, t / s.z, b / s.x); m.scale.setScalar(f); const c = q.getCenter(V3()); m.position.set(-c.x * f, -q.min.y * f, -c.z * f); const bb = s.x * f; if ((mittig || x + bb > b / 2 + .02) && x > -b / 2) { x = -b / 2; hh = sp; } sp = Math.max(sp, hh + s.y * f); G.rotation.y = .12 * Math.sin(hh * 70 + x * 9); await ins(G, mittig ? x1 : x1 + x + bb / 2, y + hh, 0); x += bb + .02; } };
  if (A === 'staender') {
    const L = zeig.filter(haengt), n = L.length, ab = Math.min(.15, (U.b - .2) / Math.max(1, n)); for (const [j, it] of L.entries()) { if (!da()) return; const m = await modell(it, o), h = m.userData.h + (m.userData.oben || .05), G = new T.Group(); if (h > U.stange - .16) m.scale.setScalar((U.stange - .16) / h); G.add(m); G.rotation.y = .98 + .07 * Math.sin(j * 2.3); G.userData = { id: it.id, ruhe: G.rotation.y, art: 'haenger', ablage: 'g' }; await ins(G, (j - (n - 1) / 2) * ab, U.stange, 0); }
    await stapeln(zeig.filter(x => !haengt(x)), U.brett, 0, U.b - .08, .3);
  } else {
    const i = zeig.findIndex(x => ['blazer', 'jacke', 'mantel', 'hemd', 'pullover'].includes(x.typ)), j = zeig[i]; if (j) { const m = await modell(j, { ...o, buegel: false }), G = new T.Group(), h = m.userData.h; if (h > U.lehne - .06) m.scale.y = (U.lehne - .06) / h; G.add(m); G.userData = { id: j.id, art: 'liegt', ablage: 'g' }; await ins(G, 0, U.lehne + .095, -.212); }
    await stapeln(zeig.filter((_, k) => k !== i), U.sitz, 0, .36, .34);
  }
  if (da()) await haufen(w, B, o, da, G => { K.add(G); return dazu(null); });
  return { g: [gx, 1.15, A === 'stuhl' ? 1.25 : 1.8], w: [wx, .95, B === 'korb' ? 1 : .8] };
}
