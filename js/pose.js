// Haltungen der Figur: Gelenke aus Zielpunkten für Hände und Füsse rechnen, danach Körper, Kleider, Schuhe und Zubehör gemeinsam mitbewegen.
// Grundlage ist immer die ruhige Haltung, in der die Kleider angezogen wurden. Jede Drehung wirkt anteilig, so behalten Knie und Gesäss ihr Volumen.
import * as T from '../lib/three.module.min.js';
import { armGewicht } from './koerper.js'; import { armLage } from './getragen.js';

const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), GRAD = Math.PI / 180;
const stufe = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const euler = ([x = 0, y = 0, z = 0] = []) => Q().setFromEuler(new T.Euler(x * GRAD, y * GRAD, z * GRAD, 'YXZ'));

/**
 * Alle Masse in Metern für eine Person von 1.76 m, sie wachsen mit. Winkel in Grad: [vor/zurück, drehen, seitlich neigen].
 * becken: Verschiebung und Winkel. hand: Ziel des Handgelenks, pol: wohin der Ellbogen zeigt, dreh: Unterarm, hand: Handgelenk.
 * fuss: Ballen auf dem Boden [x, z], yaw nach aussen, hoch: Ferse (+) oder Spitze (−) angehoben.
 */
export const POSEN = {
  ruhig: { name: 'Ruhig' },
  laessig: { name: 'Lässig', becken: { p: [-.035, -.012, 0], w: [0, -5, 3.5] }, lende: [1, 3, -4], brust: [2, 4, -3], kopf: [2, -12, 3],
    l: { hand: 'tasche', fuss: { p: [.185, .17], yaw: 24 } }, r: { arm: [.03, -.005, .02], fuss: { p: [-.1, .085], yaw: 10 } } },
  business: { name: 'Business', becken: { p: [0, -.003, 0], w: [0, 0, 0] }, lende: [-1, 0, 0], brust: [-2, -3, 0], kopf: [1, 5, 0],
    l: { hand: [.045, 1.045, .2], pol: [1, -.35, -.35], dreh: 35, beuge: [0, 0, 0], fuss: { p: [.115, .1], yaw: 9 } }, r: { arm: [.01, 0, .02], fuss: { p: [-.115, .1], yaw: 9 } } },
  foermlich: { name: 'Förmlich', lende: [-1, 0, 0], brust: [-1, 0, 0], kopf: [3, 0, 0],
    l: { hand: [.04, .875, .15], pol: [.45, -.1, -1], dreh: 40, beuge: [0, 0, 0], fuss: { p: [.1, .1], yaw: 9 } }, r: { hand: [-.035, .86, .18], pol: [-.45, -.1, -1], dreh: 40, fuss: { p: [-.1, .1], yaw: 9 } } },
  haende: { name: 'Selbstbewusst', becken: { p: [.022, -.012, 0], w: [0, 6, -2.5] }, lende: [0, -3, 3], brust: [-3, -4, 2], kopf: [-1, 8, -2],
    l: { hand: 'huefte', fuss: { p: [.15, .09], yaw: 12 } }, r: { hand: 'huefte', fuss: { p: [-.17, .13], yaw: 20 } } },
  laufend: { name: 'Laufend', becken: { p: [0, -.035, 0], w: [3, -7, 0] }, lende: [1, 8, 0], brust: [1, 9, 0], kopf: [0, -6, 0],
    l: { arm: [-.015, .06, -.22], pol: [.35, 0, -1], fuss: { p: [.085, .43], yaw: 5, hoch: -14 } }, r: { arm: [.02, .085, .23], pol: [-.35, -.2, -1], fuss: { p: [-.085, -.19], yaw: 5, hoch: 42 } } },
  schlendern: { name: 'Schlendernd', becken: { p: [-.01, -.018, 0], w: [1, -4, 1.5] }, lende: [0, 4, -2], brust: [1, 4, -1], kopf: [3, 8, 1],
    l: { hand: 'tasche', fuss: { p: [.1, .25], yaw: 9, hoch: 0 } }, r: { arm: [.02, .035, .12], pol: [-.35, -.1, -1], fuss: { p: [-.095, -.06], yaw: 9, hoch: 22 } } },
  sitzend: { name: 'Sitzend', sitz: true, becken: { p: [0, -.405, -.24], w: [-4, 0, 0] }, lende: [6, 0, 0], brust: [6, 2, 0], kopf: [-4, -6, 0],
    l: { hand: [.14, .645, .13], pol: [1, -.3, -.8], dreh: 75, fuss: { p: [.17, .33], yaw: 12 } }, r: { hand: [-.14, .645, .11], pol: [-1, -.3, -.8], dreh: 75, fuss: { p: [-.15, .26], yaw: 10 } } },
  rueckblick: { name: 'Blick zurück', becken: { p: [.02, -.01, 0], w: [0, 155, -2] }, lende: [0, -8, 2], brust: [0, -14, 2], kopf: [1, -42, -2],
    l: { arm: [.02, 0, .02], fuss: { p: [.11, .09], yaw: 8 } }, r: { arm: [.02, .01, -.03], fuss: { p: [-.11, -.06], yaw: 14, hoch: 16 } } },
};

/* Skelett aus der Vermessung */
function skelett(F, hoch) {
  const e = F.H / 1.76, G = Object.fromEntries(Object.entries(F.G).map(([k, v]) => [k, V3(v[0], v[1] + hoch, v[2])])), hy = G['l-upper-leg'].y, sy = G['l-shoulder'].y, z = G['l-upper-leg'].z;
  const { X, B } = F, gew = B.f.gew; let zehe = -9, ferse = 9, hueft = 0, bauch = 0; for (let i = 0; i < B.nk; i++) { const x = X[i * 3], y = X[i * 3 + 1], w = X[i * 3 + 2]; if (x > 0 && gew[i * 5 + 3] > 200) { zehe = Math.max(zehe, w); ferse = Math.min(ferse, w); } if (gew[i * 5] < 20 && gew[i * 5 + 1] < 20) { const h = y / F.H; if (h > .5 && h < .56) hueft = Math.max(hueft, x); if (h > .58 && h < .62) bauch = Math.max(bauch, w); } }
  const fx = G['l-ankle'].x + .012 * e; return { e, hoch, G, H: F.H, schritt: F.zusatz.beinlaenge / 100 + hoch, becken: V3(0, hy, z), lende: V3(0, hy + (sy - hy) * .24, z), brust: V3(0, hy + (sy - hy) * .58, z + .005), kopf: G.neck.clone().lerp(G.head, .45), hueft, bauch, ballen: V3(fx, hoch * .0 + .012, ferse + (zehe - ferse) * .7), ferse: V3(fx, .01, ferse + .02) };
}
/** Drehung, die das Paar (Richtung a, Achse n) auf (b, m) legt */
function rahmen(a, n, b, m) { const f = (u, w) => { const x = u.clone().normalize(), z = w.clone().addScaledVector(x, -w.dot(x)).normalize(); return new T.Matrix4().makeBasis(x, V3().crossVectors(z, x), z); }; return Q().setFromRotationMatrix(f(b, m).multiply(f(a, n).transpose())); }
/** Zwei Glieder auf ein Ziel: [Drehung oben, Drehung unten], beide gegenüber der ruhigen Haltung. vor: Beugerichtung in Ruhe, pol: wohin Ellbogen oder Knie zeigen */
function glieder(A, M, E, ziel, vor, pol) {
  const a = M.clone().sub(A), b = E.clone().sub(M), la = a.length(), lb = b.length(), d = ziel.clone().sub(A), l = Math.max(Math.abs(la - lb) + .01, Math.min((la + lb) * .9985, d.length())); d.normalize(); const k = (la * la + l * l - lb * lb) / (2 * l), h = Math.sqrt(Math.max(0, la * la - k * k)), p = pol.clone().addScaledVector(d, -pol.dot(d)).normalize(), m = d.clone().multiplyScalar(k).addScaledVector(p, h), u = d.clone().multiplyScalar(l).sub(m);
  const n0 = V3().crossVectors(a, vor), n1 = V3().crossVectors(d, p.clone().negate()); return [rahmen(a, n0, m, n1), rahmen(b, n0, u, n1)];
}

/** Gelenkdrehungen einer Haltung, jede gegenüber dem Glied darüber */
function gelenke(S, p, trag, rock) {
  const { G, e } = S, kehr = q => q.clone().invert(), w = p.becken?.w, o = V3(...(p.becken?.p || [0, 0, 0])).multiplyScalar(e), qB = euler(w), qL = euler(p.lende), qC = euler(p.brust), J = { qB, oB: o, qL, qC, qK: euler(p.kopf), sitz: !!p.sitz, seiten: [] };
  if (p.sitz) o.y = G['l-knee'].y - S.becken.y + .03 * e;
  const C = qB.clone().multiply(qL).multiply(qC), vom = (x, tief) => { const v = x.clone(); if (tief > 1) v.sub(S.brust).applyQuaternion(qC).add(S.brust); if (tief > 0) v.sub(S.lende).applyQuaternion(qL).add(S.lende); return v.sub(S.becken).applyQuaternion(qB).add(S.becken).add(o); };
  for (const [s, k] of [[1, 'l'], [-1, 'r']]) {
    const P = trag && s > 0 && !p.sitz ? { ...p[k], hand: null, arm: (p[k]?.arm || [.02, 0, .02]).map(v => v * .45), pol: null } : p[k] || {}, g = n => G[`${k}-${n}`], J1 = { s };
    // Arm: Ziel in der Welt, oder 'arm' als Verschiebung gegenüber dem hängenden Arm (bewegt sich mit dem Oberkörper)
    const S0 = g('shoulder'), E0 = g('elbow'), H0 = g('hand'); let ziel, pol = V3(...(P.pol || [s * .3, 0, -1])), dreh = P.dreh || 0, beuge = P.beuge;
    if (P.hand === 'huefte') { ziel = V3(s * (S.hueft + .005 * e), S.becken.y + .075 * e, S.becken.z - .012 * e); pol = V3(s, -.1, -.08); dreh = 0; beuge = [-8, 0, 52]; J1.lokal = 1; }
    else if (P.hand === 'tasche') { ziel = V3(s * (S.hueft + .012 * e), S.becken.y + .0 * e, S.becken.z + .02 * e); pol = V3(s * .55, 0, -1); dreh = 12; beuge = [6, 0, 10]; J1.lokal = 1; }
    else if (P.hand) { ziel = V3(...P.hand).multiplyScalar(e); if (p.sitz && rock) ziel.x *= .72; ziel.y += S.hoch; if (ziel.z > .15 && !p.sitz) ziel.z = Math.max(ziel.z, S.bauch + P.hand[2] * .375 * e); J1.welt = 1; }
    else if (P.arm) ziel = H0.clone().add(V3(P.arm[0] * s, P.arm[1], P.arm[2]).multiplyScalar(e));
    if (ziel) { if (J1.welt) { const v = ziel.sub(o).sub(S.becken).applyQuaternion(kehr(qB)).add(S.becken).sub(S.lende).applyQuaternion(kehr(qL)).add(S.lende).sub(S.brust).applyQuaternion(kehr(qC)).add(S.brust); ziel = v; } else if (J1.lokal) ziel.sub(S.lende).applyQuaternion(kehr(qL)).add(S.lende).sub(S.brust).applyQuaternion(kehr(qC)).add(S.brust);
      const [u, f] = glieder(S0, E0, H0, ziel, V3(0, 0, 1), pol); J1.qS = u; J1.qE = kehr(u).multiply(f); }
    else { J1.qS = Q(); J1.qE = Q(); }
    J1.achse = H0.clone().sub(E0).normalize(); J1.dreh = dreh * GRAD * s; const b = beuge || [0, 0, 0]; J1.qH = euler([b[0], b[1] * s, b[2] * s]);
    // Bein: Fuss am Boden, Knie nach vorne
    const f = P.fuss && p.sitz && rock ? { p: [s * .085, P.fuss.p[1] + .02], yaw: 2 } : P.fuss, A0 = g('ankle'), K0 = g('knee'), B0 = S.ballen.clone(), F0 = S.ferse.clone(); B0.x *= s; F0.x *= s;
    if (f) { const yaw = (f.yaw || 0) * s, qF = euler([f.hoch || 0, yaw, 0]), um = (f.hoch || 0) < 0 ? F0 : B0, boden = V3(f.p[0] * e, um.y, f.p[1] * e); if ((f.hoch || 0) < 0) boden.z -= (B0.z - F0.z); // gedreht wird mit dem Becken
      const dreh = Math.abs(w?.[1] || 0) > 90 ? euler([0, w[1], 0]) : Q(), ank = A0.clone().sub(um).applyQuaternion(qF).add(boden).applyQuaternion(dreh), qG = dreh.clone().multiply(qF), z = ank.sub(o).sub(S.becken).applyQuaternion(kehr(qB)).add(S.becken), knie = V3(Math.sin(yaw * GRAD * .8), 0, Math.cos(yaw * GRAD)).applyQuaternion(dreh).applyQuaternion(kehr(qB));
      const [u, t] = glieder(g('upper-leg'), K0, A0, z, V3(0, 0, -1), knie); J1.qO = u; J1.qU = kehr(u).multiply(t); J1.qF = kehr(qB.clone().multiply(t)).multiply(qG); J1.qZ = euler([(f.hoch || 0) > 0 ? -f.hoch * .92 : 0, 0, 0]); }
    else { J1.qO = Q(); J1.qU = Q(); J1.qF = Q(); J1.qZ = Q(); }
    const kn = K0.clone().sub(g('upper-leg')).applyQuaternion(J1.qO); J1.vor = kn.z; J1.ballen = B0; J.seiten.push(J1);
  }
  return J;
}

/** v und Normale n um q drehen, Anteil w, Drehpunkt p */
const dreh = (v, q, w, p) => { if (w <= 0) return; let x = q.x * w, y = q.y * w, z = q.z * w, c = 1 - w + (q.w < 0 ? -q.w : q.w) * w; if (q.w < 0) { x = -x; y = -y; z = -z; } const l = 1 / Math.sqrt(x * x + y * y + z * z + c * c); x *= l; y *= l; z *= l; c *= l;
  for (let i = 0; i < 2; i++) { const o = i * 3, a = v[o] - (i ? 0 : p.x), b = v[o + 1] - (i ? 0 : p.y), d = v[o + 2] - (i ? 0 : p.z), tx = 2 * (y * d - z * b), ty = 2 * (z * a - x * d), tz = 2 * (x * b - y * a); v[o] = a + c * tx + y * tz - z * ty + (i ? 0 : p.x); v[o + 1] = b + c * ty + z * tx - x * tz + (i ? 0 : p.y); v[o + 2] = d + c * tz + x * ty - y * tx + (i ? 0 : p.z); } };

/** Bewegt einen Punkt v = [Ort, Normale] aus der Ruhe in die Haltung. a: Anteil Arm, k: Anteil Kopf, art: wozu der Punkt gehört */
function beweger(S, J) {
  const { G, e } = S, hl = G['l-upper-leg'], qt = Q(), L = new Float64Array(6), R = new Float64Array(6), vorn = J.seiten[0].vor - J.seiten[1].vor, sig = vorn >= 0 ? 1 : -1, weit = Math.min(1, Math.abs(vorn) / (.15 * e));
  const bein = (v, j, hose, x0, y0, z0) => {
    const k = j.s > 0 ? 'l' : 'r', A = G[k + '-ankle'], K = G[k + '-knee'], U = G[k + '-upper-leg'], ny = A.y + (hose === 1 ? 0 : .012 * e);
    if (hose < 2) { let f = 1 - stufe(ny - .035 * e, ny + .035 * e, y0); if (hose === 1) f *= .35; if (f > 0) { if (hose !== 1) dreh(v, j.qZ, stufe(j.ballen.z - .012, j.ballen.z + .012, z0) * f, j.ballen); dreh(v, j.qF, f, A); } }
    dreh(v, j.qU, 1 - stufe(K.y - .055 * e, K.y + .055 * e, y0), K);
    const vo = stufe(-.05 * e, .05 * e, z0 - U.z), yl = U.y + (vo ? -.008 * e + Math.max(-.07, Math.min(.05, (Math.abs(x0) - hl.x) * .5)) * vo : 0) - .03 * e * (1 - vo), b = (.055 + .045 * (1 - vo)) * e; let w = 1 - stufe(yl - b, yl + b, y0);
    if (hose === 3 && J.sitz) w *= 1 - .55 * vo * (1 - stufe(.015 * e, .085 * e, Math.abs(x0))) * stufe(S.schritt - .2 * e, S.schritt - .05 * e, y0); // der Saum fällt zwischen die Beine
    dreh(v, j.qO, w, U);
  };
  return (v, a, k, art, hand = 0) => {
    const x0 = v[0], y0 = v[1], z0 = v[2], rumpf = 1 - a;
    if (a > 0) { const j = J.seiten[x0 > 0 ? 0 : 1], q = j.s > 0 ? 'l' : 'r', E = G[q + '-elbow'], H = G[q + '-hand'], u = (x0 - E.x) * j.achse.x + (y0 - E.y) * j.achse.y + (z0 - E.z) * j.achse.z, l = H.distanceTo(E); let b = a;
      if (!hand) { if (art !== 'stoff') dreh(v, j.qH, stufe(l - .03 * e, l + .03 * e, u) * a, H); qt.setFromAxisAngle(j.achse, j.dreh); dreh(v, qt, Math.max(0, Math.min(1, u / l)) * a, E); dreh(v, j.qE, stufe(-.05 * e, .05 * e, u) * a, E); }
      else { dreh(v, j.qH, hand > 1 ? 1 : 0, H); qt.setFromAxisAngle(j.achse, j.dreh); dreh(v, qt, 1, E); dreh(v, j.qE, 1, E); b = 1; }
      dreh(v, j.qS, b, G[q + '-shoulder']); }
    else if (k <= 0 && y0 < S.becken.y + .13 * e) {
      if (art === 'rock' || art === 'stoff') { // Stoff spannt sich zwischen den Beinen: vorne folgt er dem vorderen, hinten dem hinteren
        const r = .16 * e, m = stufe(-.07 * e, .07 * e, x0), t = stufe(-.05 * e, .05 * e, z0 - S.becken.z), x = x0 * sig, vo = stufe(-r, -.02 * e, x), hi = 1 - stufe(-r, -.02 * e, -x), f = (vo * t + hi * (1 - t)), g = m * (1 - weit) + (sig > 0 ? f : 1 - f) * weit;
        if (J.sitz && z0 < S.becken.z - .1 * e) v[2] += (S.becken.z - .1 * e - z0) * .8 * (1 - stufe(S.schritt - .05 * e, S.becken.y, y0)); // hinten liegt der Stoff an den Oberschenkeln an
        const h = art === 'stoff' ? 3 : 2; L.set(v); R.set(v); if (g > 0) bein(L, J.seiten[0], h, x0, y0, z0); if (g < 1) bein(R, J.seiten[1], h, x0, y0, z0); for (let i = 0; i < 6; i++) v[i] = L[i] * g + R[i] * (1 - g); }
      else { const b = .004 + .042 * e * stufe(S.schritt - .13 * e, S.schritt + .01, y0), g = stufe(-b, b, x0), h = art === 'hose' ? 1 : 0; L.set(v); R.set(v); if (g > 0) bein(L, J.seiten[0], h, x0, y0, z0); if (g < 1) bein(R, J.seiten[1], h, x0, y0, z0); for (let i = 0; i < 6; i++) v[i] = L[i] * g + R[i] * (1 - g); } }
    if (k > 0) dreh(v, J.qK, k, S.kopf);
    const hoch = (p, b) => { const w = stufe(p.y - b, p.y + b, y0); return w + (1 - w) * (1 - rumpf); }; dreh(v, J.qC, hoch(S.brust, .1 * e), S.brust); dreh(v, J.qL, hoch(S.lende, .075 * e), S.lende); dreh(v, J.qB, 1, S.becken); v[0] += J.oB.x; v[1] += J.oB.y; v[2] += J.oB.z;
  };
}

/** Anteil Arm je Stoffpunkt vom nächsten Körper, Ärmel und Rumpf getrennt */
function stoffArm(F, hoch) {
  const c = .03, { X, B } = F, wa = armGewicht(B), { gew } = B.f, N = [new Map(), new Map()], k = (a, b, d) => (a + 200) * 160000 + (b + 200) * 400 + d + 200; for (let i = 0; i < B.nk; i++) { if (gew[i * 5 + 1] > 60 || X[i * 3 + 1] > .88 * F.H || X[i * 3 + 1] < .35 * F.H) continue; const q = k(Math.floor(X[i * 3] / c), Math.floor(X[i * 3 + 1] / c), Math.floor(X[i * 3 + 2] / c)); for (const t of [0, 1]) if (t ? wa[i] > .02 : wa[i] < .8) { const g = N[t].get(q); g ? g.push(i) : N[t].set(q, [i]); } }
  return (x, y, z, lage) => { y -= hoch; const t = lage > 0 ? 1 : 0, r = Math.abs(lage) < .03 ? 2 : 1; let s = 0, m = 0; const a = Math.floor(x / c), b = Math.floor(y / c), d = Math.floor(z / c); for (let w = 1; w < 4 && !s; w++) for (let n = 0; n < r; n++) for (let i = -w; i <= w; i++) for (let j = -w; j <= w; j++) for (let l = -w; l <= w; l++) for (const p of N[n ? 1 - t : t].get(k(a + i, b + j, d + l)) || []) { const u = (X[p * 3] - x) ** 2 + (X[p * 3 + 1] - y) ** 2 + (X[p * 3 + 2] - z) ** 2, g = 1 / (u + 1e-5) ** 2 * (n ? 1 - Math.abs(lage) / .03 : 1); s += g; m += g * wa[p]; } return s ? m / s : t; };
}

/** Anteil Arm über zusammenhängenden Stoff ausgleichen, auch über Nähte hinweg, sonst reisst er unter der Achsel zackig auf. s: Reichweite in Metern */
function glatt(H, s) {
  const ort = new Map(), id = H.map(q => Int32Array.from({ length: q.a.length }, (_, i) => { const k = `${Math.round(q.X0[i * 3] * 2e3)},${Math.round(q.X0[i * 3 + 1] * 2e3)},${Math.round(q.X0[i * 3 + 2] * 2e3)}`; if (!ort.has(k)) ort.set(k, ort.size); return ort.get(k); })), n = ort.size, K = []; let W = new Float32Array(n), lang = 0; const X = new Float32Array(n * 3);
  H.forEach((q, h) => { const I = q.geo.index?.array || Uint32Array.from({ length: q.a.length }, (_, i) => i); q.a.forEach((w, i) => { const k = id[h][i]; W[k] = w; for (let c = 0; c < 3; c++) X[k * 3 + c] = q.X0[i * 3 + c]; }); for (let t = 0; t < I.length; t += 3) for (let c = 0; c < 3; c++) { const a = id[h][I[t + c]], b = id[h][I[t + (c + 1) % 3]]; if (a !== b) { K.push(a, b); lang += Math.hypot(X[a * 3] - X[b * 3], X[a * 3 + 1] - X[b * 3 + 1], X[a * 3 + 2] - X[b * 3 + 2]); } } });
  const mal = Math.min(60, Math.round(4 * (s / (lang / (K.length / 2 || 1))) ** 2)), Z = new Float32Array(n), m = new Float32Array(n); for (const k of K) m[k]++;
  for (let r = 0; r < mal; r++) { Z.fill(0); for (let i = 0; i < K.length; i += 2) { Z[K[i]] += W[K[i + 1]]; Z[K[i + 1]] += W[K[i]]; } for (let i = 0; i < n; i++) if (m[i]) W[i] = W[i] * .5 + Z[i] / m[i] * .5; } H.forEach((q, h) => { for (let i = 0; i < q.a.length; i++) q.a[i] = W[id[h][i]]; });
}
/** Was unter einer Weste liegt, bleibt beim Bewegen am Rumpf */
function ruhen(H, M, hoch) {
  const c = .02, N = new Map(), k = (x, y, z) => (Math.floor(x / c) + 200) * 160000 + (Math.floor(y / c) + 200) * 400 + Math.floor(z / c) + 200; for (let i = 0; i < M.n; i++) { const q = k(M.X[i * 3], M.X[i * 3 + 1] + hoch, M.X[i * 3 + 2]), g = N.get(q); g ? g.push(i) : N.set(q, [i]); }
  for (const q of H) for (let i = 0; i < q.a.length; i++) if (q.a[i]) { const x = q.X0[i * 3], y = q.X0[i * 3 + 1], z = q.X0[i * 3 + 2]; let s = 0, m = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) for (const p of N.get(k(x + a * c, y + b * c, z + d * c)) || []) { const g = 1 / ((M.X[p * 3] - x) ** 2 + (M.X[p * 3 + 1] + hoch - y) ** 2 + (M.X[p * 3 + 2] - z) ** 2 + 1e-5) ** 2; s += g; m += g * M.unter[p]; } if (s) q.a[i] *= 1 - m / s; }
}

const ROCK = ['rock', 'kleid'], HOSE = ['hose', 'jeans', 'shorts'];
/** Angezogene Figur vorbereiten: jede Form in die gleichen Koordinaten bringen und je Punkt merken, woran er hängt. A aus ankleiden() */
export function gelenkig({ g, P, L, hoch = 0 }) {
  const S = skelett(P.F, hoch), { F } = P, { gew, von } = F.B.f, wa = armGewicht(F.B), arm = stoffArm(F, hoch), O = [], stueck = new Map(L.map(l => [l.g, l])), v = V3(); g.updateMatrixWorld(true); const weg = g.matrixWorld.clone().invert(), liste = []; g.traverse(o => { if (o.isMesh) liste.push(o); });
  const geteilt = new Map(), kn = S.G.neck.y, kopfW = y => stufe(kn - .13 * S.e, kn + .03 * S.e, y);
  for (const o of liste) {
    let l = null, teil = ''; for (let q = o; q && q !== g; q = q.parent) { if (stueck.has(q)) l = stueck.get(q); if (q.userData.knochen) teil = q.userData.knochen; }
    const M = weg.clone().multiply(o.matrixWorld), art = l ? HOSE.includes(l.x.typ) ? 'hose' : ROCK.includes(l.x.typ) ? 'rock' : 'stoff' : 'haut'; o.userData.an = { l, teil, art };
    if (o.isInstancedMesh) { const m = new T.Matrix4(), I = []; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); I.push(M.clone().multiply(m)); } O.push({ o, I, art, teil, l }); o.userData.M = new T.Matrix4(); continue; }
    if (geteilt.has(o.geometry)) { o.geometry = geteilt.get(o.geometry); o.userData.M = new T.Matrix4(); continue; }
    const geo = o.geometry; geo.applyMatrix4(M); o.userData.M = new T.Matrix4(); geteilt.set(geo, geo); if (!geo.attributes.normal) geo.computeVertexNormals(); const X0 = geo.attributes.position.array.slice(), N0 = geo.attributes.normal.array.slice(), n = X0.length / 3, a = new Float32Array(n), k = new Float32Array(n); let hand = 0;
    if (o.name === 'koerper') for (let i = 0; i < n; i++) { a[i] = wa[von[i]]; k[i] = a[i] ? 0 : gew[von[i] * 5 + 4] / 255; }
    else if (/^(augen|brauen|wimpern)$/.test(o.name) || teil === 'kopf') k.fill(1); else if (/^haar/.test(o.name)) for (let i = 0; i < n; i++) k[i] = kopfW(X0[i * 3 + 1]);
    else if (teil === 'hand') { a.fill(1); hand = 2; } else if (teil === 'handgelenk') { a.fill(1); hand = 1; }
    const tan = ['tu', 'tv'].filter(q => geo.attributes[q]).map(q => [geo.attributes[q], geo.attributes[q].array.slice()]); O.push({ o, geo, X0, N0, a, k, art, hand, tan, l, teil });
  }
  // Kleider mit Ärmeln: Hauptteile über das Schnittmuster zuordnen, Knöpfe, Taschen und Kragen folgen dem nächsten Punkt
  for (const l of L) { if (HOSE.includes(l.x.typ) || l.x.typ === 'rock') continue; const V = l.M && l.R?.V; if (!V) continue; const H = O.filter(q => q.l === l && q.geo), haupt = ['vorn', 'hinten'].map(n => H.find(q => q.o.name === n && q.geo.attributes.uv1)).filter(Boolean), c = .02, N = new Map(), key = (x, y, z) => (Math.floor(x / c) + 200) * 160000 + (Math.floor(y / c) + 200) * 400 + Math.floor(z / c) + 200;
    const ma = armLage(l.M, V, .12), drueber = L.slice(L.indexOf(l) + 1).some(k => k.M?.arm); if (!ma && !drueber) continue; /* Eine Weste unter dem Sakko geht an der Schulter mit */ const rein = (x, y, z, w, s) => { const k = key(x, y, z), e = N.get(k); e ? e.push(x, y, z, w, s) : N.set(k, [x, y, z, w, s]); }, oben = .88 * F.H + hoch, wie = (x, y, z, s) => y > oben ? 0 : arm(x, y, z, s);
    for (const q of haupt) { const n = q.a.length; q.al = armLage({ n, xy: q.geo.attributes.uv1.array }, V, .12) || new Float32Array(n).fill(-.1); const X = q.X0; for (let i = 0; i < n; i++) { const j = i * 3; q.a[i] = wie(X[j], X[j + 1], X[j + 2], q.al[i]); } }
    glatt(haupt, .018 * S.e); if (l.M.unter) ruhen(haupt, l.M, hoch);
    for (const q of haupt) { const X = q.X0; for (let i = 0; i < q.a.length; i++) rein(X[i * 3], X[i * 3 + 1], X[i * 3 + 2], q.a[i], q.al[i]); }
    // nah: [Anteil Arm, Abstand zum Ärmel, Abstand zum Rumpf]
    const nah = (x, y, z) => { let m = 0, s = 0, d1 = .05, d0 = .05; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) { const e = N.get(key(x + i * c, y + j * c, z + k * c)); if (e) for (let t = 0; t < e.length; t += 5) { const u = (e[t] - x) ** 2 + (e[t + 1] - y) ** 2 + (e[t + 2] - z) ** 2, g = 1 / (u + 4e-6) ** 2, d = Math.sqrt(u); s += g; m += g * e[t + 3]; if (e[t + 4] > 0) d1 = Math.min(d1, d); else d0 = Math.min(d0, d); } } return [s ? m / s : 0, d1, d0]; }, achsel = .7 * F.H + hoch;
    for (const q of H) if (!haupt.includes(q)) { // unterhalb der Achsel gehört ein Teil ganz zum Ärmel oder ganz zum Rumpf
      const n = q.a.length, K = Int32Array.from({ length: n }, (_, i) => i), w = i => { while (K[i] !== i) i = K[i] = K[K[i]]; return i; }, I = q.geo.index?.array; if (I) for (let t = 0; t < I.length; t += 3) { const a = w(I[t]); K[w(I[t + 1])] = a; K[w(I[t + 2])] = a; } const ort = new Map(); for (let i = 0; i < n; i++) { const k = `${Math.round(q.X0[i * 3] * 2e3)},${Math.round(q.X0[i * 3 + 1] * 2e3)},${Math.round(q.X0[i * 3 + 2] * 2e3)}`; ort.has(k) ? K[w(i)] = w(ort.get(k)) : ort.set(k, i); }
      const G = new Map(); for (let i = 0; i < n; i++) { const r = nah(q.X0[i * 3], q.X0[i * 3 + 1], q.X0[i * 3 + 2]), k = w(i), e = G.get(k) || G.set(k, [0, -9]).get(k); q.a[i] = r[0]; e[0] += r[2] - r[1]; e[1] = Math.max(e[1], q.X0[i * 3 + 1]); } for (let i = 0; i < n; i++) { const e = G.get(w(i)); if (e[1] < achsel) q.a[i] = +(e[0] > 0); } }
    for (const q of O) if (q.l === l && q.I) q.w = q.I.map(m => { v.setFromMatrixPosition(m); const r = nah(v.x, v.y, v.z); return v.y < achsel ? +(r[1] < r[2]) : r[0]; }); }
  // Unter einer Jacke mit Ärmeln sind Armloch, Oberarm und Flanken der inneren Lage nie zu sehen und würden beim Bewegen durchdrücken
  const ell = S.G['l-elbow'].y; L.forEach((l, i) => { const aussen = L.slice(i + 1).filter(k => k.r !== 3 && k.M?.arm); if (l.r >= 8 || !aussen.length) return; let saum = 9, kurz = 9; for (const k of aussen) for (let j = 0; j < k.M.n; j++) { const y = k.M.X[j * 3 + 1] + hoch; if (k.M.arm[j] > .02) kurz = Math.min(kurz, y); else if (Math.abs(k.M.X[j * 3]) > .1) saum = Math.min(saum, y); }
    for (const q of O) if (q.l === l && q.geo?.index) { const I = q.geo.index.array, D = [], X = q.X0, unten = kurz < ell ? ell : 9, tief = j => { const x = X[j * 3], y = X[j * 3 + 1], z = X[j * 3 + 2]; return q.a[j] > .03 && q.a[j] < .985 && (kurz < ell || y > kurz + .02) || q.a[j] > .03 && y > unten || q.a[j] < .03 && y > saum + .04 && y < S.brust.y + .04 * S.e && Math.abs(x) > .09 * S.e && Math.abs(x) > Math.abs(z - S.brust.z) * .9; }; for (let t = 0; t < I.length; t += 3) if (!tief(I[t]) || !tief(I[t + 1]) || !tief(I[t + 2])) D.push(I[t], I[t + 1], I[t + 2]); q.geo.setIndex(D); } });
  // Haut, die ganz unter Stoff liegt, wird nicht gezeichnet
  { const q = O.find(q => q.o.name === 'koerper'), z = q.geo.attributes.zu, I = q.geo.index.array, D = []; for (let t = 0; t < I.length; t += 3) if (!(z.getX(I[t]) >= 1 && z.getX(I[t + 1]) >= 1 && z.getX(I[t + 2]) >= 1)) D.push(I[t], I[t + 1], I[t + 2]); q.geo.setIndex(D); }
  // Alles hängt danach direkt an der Figur, ohne eigene Verschiebung
  for (const o of liste) { g.add(o); o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1); o.frustumCulled = false; } for (const c of [...g.children]) if (!c.isMesh) g.remove(c);
  return { g, S, O, P, L };
}

/** Eine Tasche bleibt senkrecht: sie folgt der Hand und der Drehung der Figur. Beim Sitzen steht sie neben dem Hocker */
function haengt({ S, O }, f, p, J) {
  const h = S.G['l-finger-3-1'], M = new T.Matrix4().makeRotationY((p.becken?.w?.[1] || 0) * GRAD), v = new Float64Array([h.x, h.y, h.z, 0, 1, 0]); f(v, 1, 0, 'haut', 1); let u = 9, x0 = 9, zm = 0, n = 0; for (const q of O) if (q.teil === 'hand' && q.X0) for (let i = 0; i < q.X0.length; i += 3) { u = Math.min(u, q.X0[i + 1]); x0 = Math.min(x0, q.X0[i]); zm += q.X0[i + 2]; n++; }
  if (p.sitz) return M.identity().setPosition(.36 - x0, .002 - u, S.becken.z + J.oB.z + .12 - zm / n); const o = h.clone().applyMatrix4(M); return M.setPosition(v[0] - o.x, v[1] - o.y, v[2] - o.z);
}
/** Haltung einnehmen. Gibt { sitz: Höhe der Sitzfläche oder 0 } zurück */
export function einnehmen(A, id) {
  const p = POSEN[id] || POSEN.ruhig, { S, O } = A, trag = O.some(q => q.teil === 'hand'), J = gelenke(S, p, trag, A.L.some(l => ROCK.includes(l.x.typ))), f = beweger(S, J), v = new Float64Array(6), ruhig = p === POSEN.ruhig, m4 = new T.Matrix4(), t4 = new T.Matrix4(), e = S.e; let tief = 1e9, sitz = 1e9; const last = ruhig || !trag ? null : haengt(A, f, p, J);
  for (const q of O) {
    if (last && q.teil === 'hand') { if (q.I) { q.I.forEach((m, i) => q.o.setMatrixAt(i, m4.multiplyMatrices(last, m))); q.o.instanceMatrix.needsUpdate = true; } else { q.geo.attributes.position.array.set(q.X0); q.geo.attributes.normal.array.set(q.N0); q.geo.applyMatrix4(last); } continue; }
    if (q.I) { const m = q.I; for (let i = 0; i < m.length; i++) { const M = m[i].elements; if (ruhig) { q.o.setMatrixAt(i, m[i]); continue; } const a = q.w?.[i] || (q.teil === 'hand' || q.teil === 'handgelenk' ? 1 : 0), k = q.teil === 'kopf' ? 1 : 0, h = q.teil === 'hand' ? 2 : q.teil === 'handgelenk' ? 1 : 0, o = [M[12], M[13], M[14]], ax = []; let P0;
          for (const n of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) { v.set([...o, ...n]); f(v, a, k, q.art, h); P0 = [v[0], v[1], v[2]]; ax.push(V3(v[3], v[4], v[5])); } m4.makeBasis(...ax).setPosition(...P0); t4.copy(m[i]).setPosition(0, 0, 0); q.o.setMatrixAt(i, m4.multiply(t4)); } q.o.instanceMatrix.needsUpdate = true; continue; }
    const X = q.geo.attributes.position, N = q.geo.attributes.normal, n = q.a.length, koerper = q.o.name === 'koerper'; if (ruhig) { X.array.set(q.X0); N.array.set(q.N0); for (const [a, b] of q.tan) { a.array.set(b); a.needsUpdate = true; } }
    else for (let i = 0; i < n; i++) { const j = i * 3; for (let c = 0; c < 3; c++) { v[c] = q.X0[j + c]; v[3 + c] = q.N0[j + c]; } f(v, q.a[i], q.k[i], q.art, q.hand); X.array[j] = v[0]; X.array[j + 1] = v[1]; X.array[j + 2] = v[2]; const l = Math.hypot(v[3], v[4], v[5]) || 1; N.array[j] = v[3] / l; N.array[j + 1] = v[4] / l; N.array[j + 2] = v[5] / l;
      for (const [a, b] of q.tan) { for (let c = 0; c < 3; c++) { v[c] = q.X0[j + c]; v[3 + c] = b[j + c]; } f(v, q.a[i], q.k[i], q.art, q.hand); a.array[j] = v[3]; a.array[j + 1] = v[4]; a.array[j + 2] = v[5]; }
      if (koerper && p.sitz && q.X0[j + 1] > S.schritt - .2 * e && q.X0[j + 1] < S.becken.y && !q.a[i] && X.array[j + 2] < S.becken.z + J.oB.z + .1 * e) sitz = Math.min(sitz, X.array[j + 1]); }
    for (const [a] of q.tan) a.needsUpdate = true; X.needsUpdate = N.needsUpdate = true; if (q.X0 && q.art === 'haut') for (let i = 1; i < X.array.length; i += 3) if (X.array[i] < tief) tief = X.array[i];
  }
  const ab = ruhig ? 0 : -tief; // Sohlen auf den Boden stellen
  if (p.sitz) { const y = sitz + .012 * e, r = .25, zs = S.becken.z + J.oB.z + .02; for (const q of O) if (q.geo) { const a = q.geo.attributes.position.array, d = q.l ? .002 + .0015 * Math.min(6, q.l.r || 0) : 0; for (let i = 0; i < a.length; i += 3) if (a[i + 1] < y - d && a[i + 1] > y - .3 && Math.abs(a[i]) < r && Math.abs(a[i + 2] - zs) < r - .03 && (q.l && q.art !== 'hose' || q.X0[i + 1] > S.G['l-knee'].y + .05)) a[i + 1] = y - d + (q.l ? 0 : .003); } sitz = y + ab; }
  A.g.children.forEach(o => { o.position.y = p.sitz && o.userData.an.teil === 'hand' ? 0 : ab; }); return { sitz: p.sitz ? sitz : 0, z: S.becken.z + J.oB.z };
}
