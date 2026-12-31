// Baut aus einem Kleidungsstück ein 3D-Modell: Vorlage + Stoff + Farbe + Muster oder Foto -> THREE.Group in Metern.
// modell(x, { lage: 'haengt' | 'liegt', fein: 0..2, ppm }) · umriss(x) · umrisse()
import * as T from '../lib/three.module.min.js';
import { VORLAGEN, vorlageVon } from './vorlagen.js';
import { STOFFE, STOFF_STANDARD } from './stoffe.js';
import { rahmen, lies, rechne } from './rechnen.js';
import { verfeinern, fertig, schlaufen, finder, huelle, flaeche, halsRing, ringFlaeche, zusammen, auf, geo } from './netz.js';
import { stoffMat, metall, plastik, bildTex } from './material.js';
import { buegelHaken, buegelHolz, buegelKlemmen, zubehoer, stapel } from './zubehoer.js';
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), hex = f => /^#[0-9a-f]{6}$/i.test(f || '') ? f : '#999999';
export const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const hell = f => [1, 3, 5].reduce((s, i, n) => s + parseInt(f.slice(i, i + 2), 16) * [.3, .59, .11][n], 0) / 255;
/** Fehlende Angaben ergänzen: Vorlage, Stoff, zweite Farbe. Alte Stücke mit Muster «strick» werden zu Grobstrick */
export function deutung(x) { const id = vorlageVon(x), V = VORLAGEN[id], f = hex(x.farbe), alt = x.muster === 'strick'; return { id, V, farbe: f, farbe2: hex(x.farbe2 || V.farbe2 || mix(f, hell(f) > .5 ? '#1c2030' : '#f4efe4', .82)), muster: alt ? 'uni' : x.muster || 'uni', stoff: STOFFE[x.stoff] ? x.stoff : alt ? 'grobstrick' : V.stoff || STOFF_STANDARD[V.typ] }; }

/* Netze laden oder rechnen */
const roh = new Map();
async function hol(id) { try { const r = await fetch(new URL(`../vorlagen/${VORLAGEN[id].netz || id}.bin`, import.meta.url)); if (!r.ok) throw 0; return lies(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); } catch (_) { return rechne(schnittVon(id).schnitt); } }
const bau = new Map(); export function schnittVon(id) { if (!bau.has(id)) { const V = VORLAGEN[id]; bau.set(id, V.bau(V.p || {})); } return bau.get(id); }

/* Nahtbild: R Höhe, G Faden, B Waschung */
const nahtTex = new Map();
export function nahtBild(B, box, ppm) {
  const h = Math.round(box[3] * ppm), w = Math.round(box[2] * ppm), C = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = w * 2; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); return g; }), [r, f, b] = C; r.fillStyle = b.fillStyle = '#808080'; f.fillStyle = '#000'; for (const g of C) { g.fillRect(0, 0, w * 2, h); g.lineCap = 'round'; g.lineJoin = 'round'; }
  const P = (s, [x, y]) => [(x - box[0]) * ppm + s * w, (1 - (y - box[1]) / box[3]) * h], zug = (g, s, p, br, stil, dash = []) => { g.strokeStyle = stil; g.lineWidth = Math.max(.7, br * ppm); g.setLineDash(dash.map(d => Math.max(1, d * ppm))); g.beginPath(); p.forEach((q, i) => { const [x, y] = P(s, q); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.setLineDash([]); };
  const mal = s => { for (const g of C) { g.save(); g.beginPath(); g.rect(s * w, 0, w, h); g.clip(); } };
  let z = 11; const zu = () => (z = z * 16807 % 2147483647) / 2147483647;
  for (const s of [0, 1]) { mal(s);
    for (const q of B.wasch || []) { if ((q.seite || 0) !== s) continue; const [x, y] = P(s, q.p), R = q.r * ppm; b.save(); b.translate(x, y); b.rotate(q.w || 0); b.scale(q.sx || 1, 1); const l = b.createRadialGradient(0, 0, 0, 0, 0, R); l.addColorStop(0, `rgba(${q.t > 0 ? '255,255,255' : '0,0,0'},${Math.abs(q.t)})`); l.addColorStop(1, `rgba(${q.t > 0 ? '255,255,255' : '0,0,0'},0)`); b.fillStyle = l; b.beginPath(); b.arc(0, 0, R, 0, 7); b.fill(); b.restore(); }
    for (const t of B.teile || []) if ((t.seite || 0) === s && t.d > .0012 && t.p.length > 2) { const p = [...t.p, t.p[0]]; for (const k of [.012, .008, .0045]) zug(b, s, p, k, 'rgba(0,0,0,.075)'); zug(r, s, p, .004, 'rgba(0,0,0,.2)'); }
    for (const l of B.linien || []) { if (l.seite != null && l.seite !== s) continue; const p = l.p;
      if (l.t === 'naht' || l.t === 'saum') { for (let k = 5; k > 0; k--) zug(r, s, p, .0022 * k, `rgba(20,20,20,${.05 + .02 * (5 - k)})`); zug(r, s, p, .0012, '#262626'); zug(b, s, p, .005, 'rgba(0,0,0,.12)'); zug(b, s, p, .0014, 'rgba(0,0,0,.3)');
        // Kleine Zugfalten quer zur Naht
        if (l.zug !== 0) for (let i = 1; i < p.length; i++) { const n = Math.max(1, Math.round(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / .009)); for (let k = 0; k < n; k++) { const t = (k + zu()) / n, x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t, w = Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]) + Math.PI / 2 + (zu() - .5) * .6, e = (.005 + zu() * .012) * (l.zug || 1); zug(r, s, [[x - Math.cos(w) * e, y - Math.sin(w) * e], [x + Math.cos(w) * e, y + Math.sin(w) * e]], .003, zu() < .5 ? 'rgba(255,255,255,.09)' : 'rgba(0,0,0,.1)'); } } }
      if (l.t === 'stepp') { const v = l.v || 0, q = v ? parallel(p, v) : p; zug(r, s, q, .0026, 'rgba(0,0,0,.28)'); zug(r, s, q, .0011, '#d0d0d0', [.0026, .0018]); zug(f, s, q, .0009, `rgba(255,255,255,${l.a ?? 1})`, [.0026, .0018]); zug(b, s, q, .003, 'rgba(0,0,0,.1)'); }
      if (l.t === 'kerbe') { for (let k = 4; k > 0; k--) zug(r, s, p, (l.b || .004) * k / 2, 'rgba(0,0,0,.16)'); zug(b, s, p, l.b || .004, 'rgba(0,0,0,.2)'); }
      if (l.t === 'riss') { const [[x, y]] = p, H = l.b * .3; for (let k = 0; k < 26; k++) { const a = zu() * 2 - 1, w = l.b * Math.sqrt(1 - a * a) * (.75 + zu() * .35); zug(b, s, [[x - w, y + a * H], [x + (zu() - .5) * w, y + a * H + (zu() - .5) * .003], [x + w, y + a * H + (zu() - .5) * .002]], .0016, k % 4 ? `rgba(255,255,255,${.5 + zu() * .5})` : 'rgba(0,0,0,.55)'); zug(r, s, [[x - w, y + a * H], [x + w, y + a * H]], .0009, k % 4 ? '#d8d8d8' : '#303030'); } }
      if (l.t === 'loch') { const [x, y] = P(s, p[0]); b.fillStyle = '#000'; b.beginPath(); b.arc(x, y, l.r * ppm, 0, 7); b.fill(); r.fillStyle = '#000'; r.beginPath(); r.arc(x, y, l.r * ppm, 0, 7); r.fill(); }
    } C.forEach(g => g.restore()); }
  const im = r.getImageData(0, 0, w * 2, h), d = im.data, F = f.getImageData(0, 0, w * 2, h).data, W = b.getImageData(0, 0, w * 2, h).data; for (let i = 0; i < d.length; i += 4) { d[i + 1] = F[i]; d[i + 2] = W[i]; } r.putImageData(im, 0, 0); const t = new T.CanvasTexture(r.canvas); t.anisotropy = 8; t.bleibt = true; return t;
}
/** Linie seitlich versetzen */
export function parallel(p, v) { return p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (b[1] - a[1]) / l * v, q[1] + (b[0] - a[0]) / l * v]; }); }

/* Kleinteile */
const kopf = (() => { let a; return () => a ??= new T.LatheGeometry([[0, .0012], [.0032, .0012], [.0042, .0019], [.0052, .0021], [.0057, .0014], [.0057, .0002]].map(p => new T.Vector2(...p)), 18).rotateX(Math.PI / 2); })();
const niete = (() => { let a; return () => a ??= new T.LatheGeometry([[0, .0022], [.003, .0021], [.0045, .0014], [.0052, .0016], [.0058, .0004]].map(p => new T.Vector2(...p)), 18).rotateX(Math.PI / 2); })();
const faden = (() => { let a; return () => { if (a) return a; const s = []; for (const w of [Math.PI / 4, -Math.PI / 4]) s.push([new T.BoxGeometry(.0038, .0006, .0006), new T.Matrix4().makeRotationZ(w).setPosition(0, 0, .0014)]); return a = zusammen(s); }; })();

/** Netz einer Vorlage in gewünschter Feinheit, mit Relief */
const fertige = new Map();
async function netzVon(id, x, fein, foto, an) {
  const eigen = foto && x.scan?.kontur?.length > 8 && (await import('./eigenschnitt.js')), k = (eigen ? eigen.kennung(x) + id : id) + '|' + fein + (an ? an.key : ''); if (fertige.has(k)) return fertige.get(k);
  const p = (async () => {
    let B = schnittVon(id), M; if (eigen) { const e = await eigen.netz(x, foto.image, B.schnitt.m.lang || rahmen(B.schnitt)[3]); if (!e) return null; B = e.B; M = e.M; } if (!M) { if (!roh.has(id)) roh.set(id, hol(id)); M = await roh.get(id); }
    if (an) M = an.M;
    for (let i = 0; i < fein; i++) M = verfeinern(M); fertig(M);
    if (B.relief && fein) { const X = M.X.slice(), ao = M.ao.slice(), sa = B.schatten || 0; for (let i = 0; i < M.n; i++) { const d = B.relief(M.xy[i * 2], M.xy[i * 2 + 1], M.seite[i]) * (an ? .6 : 1); for (let c = 0; c < 3; c++) X[i * 3 + c] += M.N[i * 3 + c] * d; if (sa) ao[i] = Math.max(.25, Math.min(1, ao[i] * (.86 + d * sa))); } M = fertig({ ...M, X, ao }); }
    const box = B.schnitt.foto || rahmen(B.schnitt), S = schlaufen(M).sort((a, b) => b.y - a.y), hals = S.filter(q => Math.abs(q.x) < .03)[0]; return { M, B, box, f: finder(M), ring: hals && B.schnitt.art === 'oberteil' ? halsRing(M, hals.l) : null };
  })(); fertige.set(k, p); if (fertige.size > 90) fertige.delete(fertige.keys().next().value); return p;
}

/** Unverarbeitetes Netz eines Stücks, bei eigenem Umriss dazu das der Vorlage. Zum Anziehen an der Person */
export async function rohNetz(x) { const { id, V } = deutung(x); let vorlage = null, M = null; if (x.foto && x.scan?.kontur?.length > 8) { const e = await (await import('./eigenschnitt.js')).netz(x, bildTex(await rand(x.foto)).image, schnittVon(id).schnitt.m.lang || .8); if (e) M = e.M; } if (!roh.has(id)) roh.set(id, hol(id)); const G = await roh.get(id); if (M) vorlage = G; return { id, V, M: M || G, vorlage }; }
/** Das Modell. Ursprung: hängend die Stangenachse, sonst Mitte unten. Vorne ist +z */
/** Ganzer Anzug am Bügel: Sakko vorne, Weste darin, Hose oder Rock dahinter */
async function garnitur(x, o) { const g = new T.Group(); for (const t of x.teile) { const m = await modell(t, { ...o, buegel: o.buegel !== false && t.typ === 'blazer' && !/weste|gilet/.test(t.vorlage) }), unten = ['hose', 'rock'].includes(t.typ), weste = /weste|gilet/.test(t.vorlage); if (unten) m.position.set(0, -.36, -.012); if (weste) { m.scale.set(.96, 1, .74); m.position.z = -.002; } g.add(m); } g.userData = { b: .6, h: 1.4, oben: .078 }; return g; }
export async function modell(x, { lage = 'haengt', fein = 1, ppm = 700, buegel = true, an = null } = {}) {
  if (x.teile) return garnitur(x, { lage, fein, ppm, buegel });
  const q = deutung(x), { V, id } = q, g = new T.Group(); let foto = null, rueck = null; if (x.foto) { foto = bildTex(await rand(x.foto)); rueck = x.rueck ? bildTex(await rand(x.rueck)) : null; }
  if (V.zubehoer) { g.add(await zubehoer(V, { ...q, foto, lage, fein })); return schatten(g); }
  if (lage === 'liegt') { g.add(stapel(V, { ...q, foto })); return schatten(g); }
  const N = await netzVon(id, x, fein, foto, an); if (!N) return schatten(await wieFoto(x, V, id, buegel)); const { M, B, box, f, ring } = N, nk = id + ppm; if (!foto && !nahtTex.has(nk)) { nahtTex.set(nk, nahtBild(B, box, ppm)); if (nahtTex.size > 60) { const [a, t] = nahtTex.entries().next().value; nahtTex.delete(a); t.dispose(); } } const naht = foto ? null : nahtTex.get(nk);
  const dn = /denim/.test(q.stoff), fad = B.faden || V.faden || (dn ? '#c98a3f' : mix(q.farbe, hell(q.farbe) < .3 ? '#ffffff' : '#000000', .22)), ganz = { stoff: q.stoff, farbe: q.farbe, farbe2: q.farbe2, muster: q.muster, naht, box, faden: fad }, dick = (STOFFE[q.stoff].dicke || .006) * .42;
  huelle(an?.rein || an?.M?.weg ? (await import('./getragen.js')).ohneSaum(M, V, an.rein || 0) : M, box, dick).forEach((h, s) => { const m = new T.Mesh(h, stoffMat({ ...ganz, seite: s, foto: s && rueck ? rueck : s ? null : foto })); m.name = s ? 'hinten' : 'vorn'; g.add(m); });
  // Aufgesetzte Teile nur ohne Foto: Auf dem Foto sind Kragen und Taschen schon drauf
  const mats = new Map(), mat = (o = {}) => { const t = o.ton, fb = !t || t === 'haupt' ? q.farbe : t === 'dunkel' ? mix(q.farbe, '#000000', .18) : t === 'hell' ? mix(q.farbe, '#ffffff', .2) : t === 'kontrast' ? q.farbe2 : t, st = o.stoff || q.stoff, mu = t && t !== 'haupt' || o.uni || STOFFE[st].art !== STOFFE[q.stoff].art ? 'uni' : q.muster, k = [fb, st, mu, o.seite || 0, !!o.naht].join(); if (!mats.has(k)) mats.set(k, stoffMat({ stoff: st, farbe: fb, farbe2: q.farbe2, muster: mu, naht: o.naht === false ? null : naht, box, seite: o.seite || 0, faden: fad, knit: .45 })); return mats.get(k); }, dazu = (h, m, n) => { const o = new T.Mesh(h, m); if (n) o.name = n; g.add(o); return o; };
  if (!foto) {
    for (const t of B.teile || []) dazu(flaeche(f, t), t.metall ? metall(t.metall) : mat({ ...t, naht: t.naht ?? true }), t.seite ? 'hinten' : '');
    const kl = new Map(), leg = (k, h, m, mm) => { let e = kl.get(k); if (!e) kl.set(k, e = { l: [], mm }); e.l.push([h, m]); };
    for (const k of B.knoepfe || []) { const p = f(k.seite || 0, ...k.p); if (!p) continue; const r = (k.r || .0056) / .0056, m = auf(p, k.w || .3, k.h ?? .0026).multiply(new T.Matrix4().makeScale(r, r, r)); if (k.metall) leg('m' + k.metall, niete(), m, () => metall(k.metall, .34)); else { const fb = k.farbe === 'dunkel' ? mix(q.farbe, '#0c0a0a', .6) : k.farbe || (hell(q.farbe) > .3 && hell(q.farbe) < .8 ? '#f1ece2' : hell(q.farbe) <= .3 ? mix(q.farbe, '#000000', .45) : '#f3efe6'); leg('k' + fb, kopf(), m, () => plastik(fb, .3)); leg('f' + fb, faden(), m, () => new T.MeshStandardMaterial({ color: mix(fb, '#3a3030', .45), roughness: .9 })); } }
    for (const z of B.zips || []) reissverschluss(z, f, leg, dazu, mat, mix(q.farbe, '#000000', .3));
    if (ring) for (const k of B.kragen || []) for (const r of ring) r.neig = an ? { hemd: .42, steh: .42, rolle: .42, revers: .35 }[k.t] || 0 : 0;
    if (ring) for (const k of B.kragen || []) KRAGEN[k.t](k, ring, dazu, mat, { f, M, B, q });
    for (const k of B.kordeln || []) dazu(schnur(k, f, ring), k.farbe === 'haupt' ? mat({ naht: false, uni: 1 }) : new T.MeshStandardMaterial({ color: k.farbe || mix(q.farbe, '#ffffff', .3), roughness: .9 }));
    for (const { l, mm } of kl.values()) dazu(zusammen(l), mm());
  }
  const oben = B.schnitt.art === 'oberteil' ? .078 : .098; if (an) { if (an.rein && B.schnitt.art === 'oberteil') kappen(g, an.rein - .008); g.userData = { M, B, f }; return schatten(g); } if (buegel) g.add(B.schnitt.art === 'oberteil' ? buegelHolz(B.schnitt, V.typ) : buegelKlemmen(B.schnitt)); g.children.forEach(c => { c.position.y -= oben; }); { const q = rahmen(B.schnitt); g.userData = { b: q[2], h: q[3], oben }; } return schatten(g);
}
/** Lässt sich der Umriss nicht als Stoff rechnen, hängt die gewölbte Form aus dem Foto am Bügel */
async function wieFoto(x, V, id, buegel) { const { relief } = await import('./relief.js'), r = await relief(x), b = new T.Box3().setFromObject(r), q = b.getSize(new T.Vector3()), h = schnittVon(id).schnitt.m.lang || .8, s = x.scan?.b ? x.scan.b / q.x : h / q.y, g = new T.Group(), oben = .06; r.scale.setScalar(s); r.position.set(0, -oben - b.max.y * s, 0); g.add(r); if (buegel) { const k = buegelHaken(); k.position.y = -.0; g.add(k); } g.userData = { b: q.x * s, h: q.y * s, oben }; return g; }
const schatten = g => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
/** Foto auf höchstens 1200 Punkte bringen und die Farbe über den Rand hinausziehen, damit an der Naht nichts durchscheint */
async function rand(f) { const i = await bildVon(f), s = Math.min(1, 1200 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.max(2, i.width * s | 0); c.height = Math.max(2, i.height * s | 0); const g = c.getContext('2d'); for (const r of [9, 5, 2, 0]) for (const [x, y] of r ? [[-r, 0], [r, 0], [0, -r], [0, r]] : [[0, 0]]) g.drawImage(i, x, y, c.width, c.height); return c; }
/** Leiste, Knöpfe und Nähte eines eingesteckten Hemds enden am Bund, die Manschetten daneben bleiben */
function kappen(g, y) { const m4 = new T.Matrix4(), v = new T.Vector3(); for (const o of g.children) { if (!o.isMesh || o.name) continue; const tief = v => v.y < y && Math.abs(v.x) < .16; if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); if (tief(v.setFromMatrixPosition(m4))) o.setMatrixAt(i, m4.makeScale(0, 0, 0)); } o.instanceMatrix.needsUpdate = true; } else if (o.geometry.index) { const a = o.geometry.attributes.position, x = o.geometry.index.array, n = []; for (let t = 0; t < x.length; t += 3) if (![0, 1, 2].every(k => tief(v.fromBufferAttribute(a, x[t + k])))) n.push(x[t], x[t + 1], x[t + 2]); o.geometry.setIndex(n); } } }
async function bildVon(f) { if (f instanceof HTMLCanvasElement || f instanceof HTMLImageElement || f instanceof ImageBitmap) return f; const u = f instanceof Blob ? URL.createObjectURL(f) : f, i = new Image(); await new Promise((ok, no) => { i.onload = ok; i.onerror = no; i.src = u; }); if (f instanceof Blob) URL.revokeObjectURL(u); return i; }

/* Kragen und Ausschnitte */
const winkel = r => r.s * Math.PI * 2, vorn = r => (1 + Math.cos(winkel(r))) / 2; // 1 vorne Mitte, 0 hinten Mitte
const KRAGEN = {
  // Bündchen: gerippter Streifen, der dem Ausschnitt folgt
  buendchen: (k, R, dazu, mat, { f }) => { const b = k.b || .018, st = k.stoff || 'rippstrick', zug = R.map(r => { const v = vorn(r), o = -(.35 + .55 * (1 - v)) * 1, u = .55 + .4 * v; const l = Math.hypot(o, u); return [o / l, u / l]; }); dazu(ringFlaeche(R, r => { const [o, u] = zug[Math.round(r.s * (R.length - 1))], n = [u, -o], P = [[-.004, .001], [-.002, .0042], [b * .3, .0046], [b * .75, .0042], [b, .0026], [b * 1.02, 0], [b * .8, -.0014], [-.002, -.001]]; return P.map(([l, h]) => [o * l + n[0] * h, u * l + n[1] * h]); }, { zu: true, ao: t => t > .75 ? .55 : t < .1 ? .7 : 1 }), mat({ stoff: st, ton: k.ton, naht: false, uni: 1 }), 'kragen'); },
  // Hemdkragen mit Steg und Spitzen
  hemd: (k, R, dazu, mat) => { const st = k.steg ?? .03, fall = k.fall || .044, sp = k.spitze ?? .03, offen = k.offen ?? .012, n = R.length - 1, L = R.L, A = R.filter(r => r.l > offen && r.l < L - offen); if (st) dazu(ringFlaeche(A, r => { const v = vorn(r); return [[.001, -.004], [.0015, .004], [-.001, st * .5], [-.003 - .003 * (1 - v), st]]; }, { ao: t => .75 + .25 * t }), mat({ naht: false, stoff: k.stoff, ton: k.ton }));
    dazu(ringFlaeche(A, r => { const e = Math.min(r.l - offen, L - offen - r.l), v = Math.exp(-e / .034), l = fall + sp * v, w = k.weit || .3, a = [.0018, st + .0015]; return [[-.004, st - .002], a, [.0065, st - .001], [.0095 + .006 * v, st - l * .35], [.012 + w * l * .22, st - l * .7], [.0125 + w * l * .42, st - l], [.0105 + w * l * .42, st - l + .0002], [.009, st - l * .5]].map(([o, h], i) => [o, h, (r.s < .5 ? 1 : -1) * v * (i > 2 ? (l * .12 * (i > 5 ? 1 : i - 2) / 3) : 0)]); }, { ao: t => t > .85 ? .6 : 1 }), mat({ naht: false, stoff: k.stoff, ton: k.ton }), 'kragen'); },
  steh: (k, R, dazu, mat) => { const h = k.h || .04, off = k.offen || 0, L = R.L, A = off ? R.filter(r => r.l > off && r.l < L - off) : R; dazu(ringFlaeche(A, r => [[.001, -.005], [.004, .004], [.0025, h * .5], [-.001, h * .96], [-.0035, h], [-.0055, h * .94], [-.0035, h * .5], [-.0025, 0]].map(([o, u]) => [o - (1 - vorn(r)) * .002, u * (1 - (k.tief || 0) * vorn(r))]), { zu: !off, ao: t => t > .7 ? .6 : 1 }), mat({ stoff: k.stoff, ton: k.ton, naht: false }), 'kragen'); },
  rolle: (k, R, dazu, mat) => { const h = k.h || .085, d = .007; dazu(ringFlaeche(R, r => { const v = vorn(r), n = .003 * Math.sin(r.s * 40) + .003 * Math.sin(r.s * 17 + 2); return [[.0, -.006], [-.004, h * .3], [-.008, h * .7], [-.007 + n * .5, h * .95], [0, h + .004], [d, h * .97 + n], [d + .007 + n, h * .7], [d + .01 + n, h * .4], [d + .011 + n, h * .16 + .004 * v], [d + .006 + n, h * .13], [d + .001, h * .3]].map(([o, u], i) => [o + (r.neig && i > 4 ? .008 * v : 0), u * (1 - .1 * v) - (r.neig ? (i > 4 ? .034 : .02) * v : 0)]); }, { zu: true, ao: t => t < .35 ? .55 : t > .88 ? .5 : 1 }), mat({ stoff: k.stoff, naht: false }), 'kragen'); },
  schal: (k, R, dazu, mat) => { const h = k.h || .09; dazu(ringFlaeche(R, r => { const v = vorn(r), n = .008 * Math.sin(r.s * 21) + .006 * Math.sin(r.s * 11 + 1); return [[0, -.005], [.004, .02], [.018 + n, .04], [.03 + n, .03 - v * .02], [.036 + n, .0 - v * .035], [.022 + n, -.022 - v * .05], [.006, -.012 - v * .03]]; }, { zu: true, ao: t => .55 + .45 * Math.sin(t * 3.1) }), mat({ stoff: k.stoff, naht: false }), 'kragen'); },
  // Reverskragen hinten herum, die Revers selbst sind aufgesetzte Flächen
  revers: (k, R, dazu, mat, { B }) => { const y = k.ab, xs = B.schnitt.m.hals, a = R.filter(r => r.hinten || r.p.y > y), fall = k.fall || .05; dazu(ringFlaeche(a, r => { const i = a.indexOf(r) / (a.length - 1), e = Math.min(1, Math.min(i, 1 - i) * 9), h = .026 * Math.sqrt(e); return [[.0, -.003], [-.003 * e, h], [.002, h + .003], [.009, h], [.015, h - fall * .4], [.019, h - fall * .8 * (.5 + .5 * e)], [.0175, h - fall * .82 * (.5 + .5 * e)], [.01, h - fall * .4]]; }, { ao: t => t > .88 ? .55 : 1 }), mat({ stoff: k.stoff, ton: k.ton, naht: false }), 'kragen'); },
  // Kapuze: liegt hinten auf dem Rücken, vorne kreuzen die Kanten
  kapuze: (k, R, dazu, mat) => { const gr = k.gr || 1; dazu(ringFlaeche(R, r => { const v = vorn(r), h = 1 - v, b = Math.pow(h, 1.3), n = .006 * Math.sin(r.s * 26) + .005 * Math.sin(r.s * 15 + 1), st = .018 + .04 * Math.sin(Math.PI * Math.min(1, h * 1.15)) + .02 * h; return [[.001, -.004], [.006, .008], [.012 + .006 * h + n * .5, st * .7], [.02 + .012 * h + n, st], [.03 + .022 * h + n, st * .82], [.03 + .05 * b + n, .015 - .07 * b * gr], [.026 + .062 * b + n, -.004 - .19 * b * gr], [.02 + .034 * b, -.008 - .245 * b * gr], [.008 + .004 * b, -.006 - .2 * b * gr], [.004, -.004 - .06 * b * gr]]; }, { zu: true, ao: (t, r) => t > .8 ? .5 : t < .2 ? .7 : 1 }), mat({ naht: false }), 'kragen');
    dazu(ringFlaeche(R, r => { const h = 1 - vorn(r), st = .016 + .036 * Math.sin(Math.PI * Math.min(1, h * 1.15)) + .016 * h; return [[.0, -.006], [-.004, st * .4], [-.002, st * .85], [.008 + .01 * h, st * 1.02], [.02 + .012 * h, st + .001]]; }, { zu: true, ao: t => .4 + .5 * t }), mat({ naht: false, ton: k.innen }), 'kragen'); },
  // Schmaler Einfassstreifen
  paspel: (k, R, dazu, mat) => { const b = k.b || .004; dazu(ringFlaeche(R, () => [[.0024, -b], [.004, -b * .3], [.002, b * .6], [-.001, b * .5], [-.002, -b * .4]], { zu: true }), mat({ ton: k.ton, naht: false, uni: 1 }), 'kragen'); },
  // Bogenkragen, flach aufliegend
  bubi: (k, R, dazu, mat) => { const L = R.L, off = .006, A = R.filter(r => r.l > off && r.l < L - off), b = k.b || .06; dazu(ringFlaeche(A, r => { const e = Math.min(r.l, L - r.l) - off, w = b * Math.sqrt(Math.min(1, Math.max(.04, e / .045)) * (2 - Math.min(1, Math.max(.04, e / .045)))), v = vorn(r); return [[-.003, .001], [.0, .006], [.005, .005], [.006 + w * (.75 - .55 * v), .004 - w * (.45 + .5 * v)], [.005 + w * (.95 - .72 * v), .002 - w * (.62 + .38 * v)], [.003 + w * (.9 - .7 * v), .0 - w * (.62 + .36 * v)]]; }, { ao: t => t > .9 ? .6 : 1 }), mat({ ton: k.ton, naht: false }), 'kragen'); },
};
function reissverschluss(z, f, leg, dazu, mat, dunkel) {
  const p = z.p, b = z.b || .007, l = parallel(p, b / 2), r = parallel(p, -b / 2).reverse(); if (z.band !== false) dazu(flaeche(f, { seite: z.seite || 0, p: [...parallel(p, b * 1.5), ...parallel(p, -b * 1.5).reverse()], d: .0012, h: .012 }), mat({ stoff: 'canvas', ton: z.ton || dunkel, naht: false, uni: 1 })); let rest = 0; const zahn = zz(), s = .0034, far = z.farbe || '#c7c2b8';
  for (let i = 1; i < p.length; i++) { const a = p[i - 1], c = p[i], L = Math.hypot(c[0] - a[0], c[1] - a[1]), w = Math.atan2(c[1] - a[1], c[0] - a[0]) - Math.PI / 2; for (let t = rest; t < L; t += s) { const q = f(z.seite || 0, a[0] + (c[0] - a[0]) * t / L, a[1] + (c[1] - a[1]) * t / L); if (q) leg('z' + far, zahn, auf(q, w, .0022), () => metall(far, .35)); rest = t + s - L; } }
  if (z.schieber !== false) { const e = z.oben === false ? p.at(-1) : p[0], q = f(z.seite || 0, e[0], e[1] - (z.senk ?? .004)); if (q) leg('z' + far, schieber(), auf(q, z.w || 0, .003), () => metall(far, .3)); }
}
const zz = (() => { let a; return () => a ??= new T.BoxGeometry(.0058, .0019, .002); })();
const schieber = (() => { let a; return () => { if (a) return a; const r = new T.TorusGeometry(.0032, .0008, 6, 12); return a = zusammen([[new T.BoxGeometry(.0095, .012, .0045), new T.Matrix4().setPosition(0, 0, 0)], [new T.BoxGeometry(.0055, .021, .0016), new T.Matrix4().setPosition(0, -.0165, .003)], [r, new T.Matrix4().setPosition(0, -.006, .003)]]); }; })();
/** Kordel: von einem Punkt am Stoff frei nach unten */
function schnur(k, f, ring) { const q = f(k.seite || 0, ...k.p), P = []; const L = k.l || .2, n = 9; for (let i = 0; i <= n; i++) { const t = i / n, u = f(k.seite || 0, k.p[0] + (k.dx || 0) * t, k.p[1] - L * t), b = u || q; P.push(b.p.clone().addScaledVector(b.n, (k.d || .005) + .0025 * Math.sin(t * 7 + k.p[0] * 50))); } const r = k.r || .0028, g = new T.TubeGeometry(new T.CatmullRomCurve3(P), 40, r, 8), e = new T.CapsuleGeometry(r * 1.35, .012, 4, 8); return zusammen([[g, new T.Matrix4()], [e, new T.Matrix4().setPosition(P.at(-1))]]); }

/* Umrisse für die Erkennung und das Einpassen von Fotos */
export function umrissVorlage(id) { const V = VORLAGEN[id]; if (V.zubehoer) return { punkte: V.umriss || [[0, 0], [1, 0], [1, 1], [0, 1]], b: V.b || .3, h: V.h || .3 }; const s = schnittVon(id).schnitt, [x, y, b, h] = rahmen(s); return { punkte: s.kontur.flatMap(g => g.p.slice(0, -1)).map(([a, c]) => [(a - x) / b, 1 - (c - y) / h]), b, h }; }
export const umriss = x => ({ id: vorlageVon(x), ...umrissVorlage(vorlageVon(x)) });
export const umrisse = () => Object.entries(VORLAGEN).filter(([, V]) => !V.netz).map(([id, V]) => ({ id, typ: V.typ, name: V.name, ...umrissVorlage(id) }));
