// Die Person: echtes Körpernetz mit Gesicht, Händen und Füssen, geformt nach den eigenen Massen, dazu Haut, Augen und Haare.
// Netz, Formziele, Texturen und Frisuren stammen von MakeHuman und sind gemeinfrei (CC0), siehe koerper/LIZENZ.md. Der Code hier ist eigener.
import * as T from '../lib/three.module.min.js'; import { datei, einmal, form } from './koerper.js';
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), PFAD = n => new URL(`../koerper/${n}`, import.meta.url);
/** Auswahl in den Einstellungen */
import { AUGEN } from './daten.js';
/** Haarnetz je Frisur, Namen stehen in daten.js */
const FRISUREN = { kurz: 'short02', kurzseite: 'short04', kurzlocker: 'short03', kurzwild: 'short01', afro: 'afro01', bob: 'bob02', bobwellig: 'bob01', bobrund: 'toigo_curled_under_bob', bobpony: 'toigo_blunt_bob_with_bangs', bobschraeg: 'toigo_inverted_bob', lang: 'long01', zopf: 'ponytail01', geflochten: 'braid01', dutt: 'rehmanpolanski_hair_bun_brown', keine: '' };

const tex = (n, farbe = true) => einmal(n + farbe, async () => { const i = new Image(); i.src = PFAD(n + '.webp'); await i.decode(); const t = new T.Texture(i); t.colorSpace = farbe ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = 8; t.needsUpdate = true; t.bleibt = true; return t; });

/** Punkte eines Zusatznetzes (Augen, Haare) am Körper ausrichten */
function anheften(F, D, k) {
  const { X, s } = F, r = D.f[k + ':r'], w = D.f[k + ':w'], o = D.f[k + ':o'], von = D.f[k + ':von'], uv = D.f[k + ':uv'], sk = D.teile[k].skala.map(([a, b, d], c) => Math.abs(X[a * 3 + c] - X[b * 3 + c]) / d), n = r.length / 3, P = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { let v = 0; for (let j = 0; j < 3; j++) v += X[r[i * 3 + j] * 3 + c] * w[i * 3 + j] / 4000; P[i * 3 + c] = v + o[i * 3 + c] / 8000 * sk[c]; }
  return netz(P, von, uv, 30000, D.f[k + ':idx']);
}
/** Render-Netz: Punkte an UV-Nähten doppelt, Normalen aber gemeinsam */
function netz(P, von, uv, teiler, idx, mehr) {
  const g = new T.BufferGeometry(), m = von.length, p = new Float32Array(m * 3), u = new Float32Array(m * 2), N = new Float32Array(P.length), q = new Float32Array(m * 3); for (let t = 0; t < idx.length; t += 3) { const a = von[idx[t]] * 3, b = von[idx[t + 1]] * 3, c = von[idx[t + 2]] * 3, x1 = P[b] - P[a], y1 = P[b + 1] - P[a + 1], z1 = P[b + 2] - P[a + 2], x2 = P[c] - P[a], y2 = P[c + 1] - P[a + 1], z2 = P[c + 2] - P[a + 2], nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2; for (const v of [a, b, c]) { N[v] += nx; N[v + 1] += ny; N[v + 2] += nz; } }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } for (let i = 0; i < m; i++) { const v = von[i] * 3; for (let c = 0; c < 3; c++) { p[i * 3 + c] = P[v + c]; q[i * 3 + c] = N[v + c]; } u[i * 2] = uv[i * 2] / teiler; u[i * 2 + 1] = uv[i * 2 + 1] / teiler; }
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(q, 3)); g.setAttribute('uv', new T.BufferAttribute(u, 2)); g.setIndex(new T.BufferAttribute(idx, 1)); g.N = N; for (const [n, a, k] of mehr || []) { const o = new Float32Array(m * k); for (let i = 0; i < m; i++) for (let c = 0; c < k; c++) o[i * k + c] = a[von[i] * k + c]; g.setAttribute(n, new T.BufferAttribute(o, k)); } return g;
}

/* Haut */
const HAUT = { 'hell-m': [.7833, .4353, .2773], 'hell-w': [.6935, .4404, .3065], 'mittel-m': [.6483, .3987, .2732], 'mittel-w': [.7180, .4458, .2926], 'dunkel-m': [.0959, .0381, .0198], 'dunkel-w': [.1426, .0479, .0245] };
export function hautBild(farbe, m) { const c = new T.Color(farbe), l = c.r * .3 + c.g * .59 + c.b * .11; return (l < .16 ? 'dunkel' : l < .34 ? 'mittel' : 'hell') + (m > .4 ? '-m' : '-w'); }
/** Grundwäsche als Abstand zum Saum in Anteilen der Grösse, positiv = bedeckt */
const WAESCHE = `vec2 waesche(vec4 r) { float x = abs(r.x), y = r.y; float hose = min(.602 - y, y - .432 + x * .08), v = smoothstep(-.02, .02, r.z), hals = mix(.815, .765, v) + pow(x / .06, 2.4) * .045 + pow(x / .061, 16.) * .06; float arm = .083 - x + max(0., .765 - y) * max(0., .765 - y) * 22.; float hemd = min(min(y - .59, hals - y), arm); if (r.w > .5) { hose = -1.; if (y < .74) hemd = min(hemd, .55 - r.w); } return vec2(hose, hemd); }`;
/** Haut mit weichem Licht (Streuung unter der Oberfläche), Poren und Grundwäsche */
async function hautMat(farbe, m) {
  const n = hautBild(farbe, m), t = await tex('haut-' + n), M = new T.MeshPhysicalMaterial({ map: t, bumpMap: t, bumpScale: 1.6, roughness: .56, specularIntensity: .62, sheen: .22, sheenRoughness: .5, sheenColor: new T.Color(farbe).lerp(new T.Color('#ffd9c4'), .4) }), h = new T.Color(farbe), z = HAUT[n];
  M.uni = { uTon: { value: V3(h.r / z[0], h.g / z[1], h.b / z[2]) }, uHemd: { value: 1 }, uHose: { value: 1 }, uHaut: { value: h }, uHand: { value: new T.Color() }, uFuss: { value: new T.Color() }, uAn: { value: V3() }, uBart: { value: 0 }, uHaar: { value: new T.Color() } };
  M.onBeforeCompile = s => {
    Object.assign(s.uniforms, M.uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 ruhe, zone; varying vec4 vZone; attribute vec3 zu; varying vec2 vHF; varying vec4 vR; varying vec3 vOrt; uniform float uHemd, uHose;\n' + WAESCHE).replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = ruhe; vZone = zone; vec2 vW = waesche(ruhe); vOrt = position; vHF = zu.yz; transformed -= normal * .017 * zu.x; transformed += normal * .0022 * clamp(max(vW.x * uHose, vW.y * uHemd) * 300., 0., 1.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vR; varying vec2 vHF; varying vec3 vOrt; varying vec4 vZone; uniform float uBart; uniform vec3 uHaar, uTon, uHaut, uHand, uFuss, uAn; uniform float uHemd, uHose; float gStoff, gPore;
float wuerfel(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float rausch(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0., 1.); return mix(mix(mix(wuerfel(i), wuerfel(i + e.yxx), f.x), mix(wuerfel(i + e.xyx), wuerfel(i + e.yyx), f.x), f.y), mix(mix(wuerfel(i + e.xxy), wuerfel(i + e.yxy), f.x), mix(wuerfel(i + e.xyy), wuerfel(i + e.yyy), f.x), f.y), f.z); }
${WAESCHE}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
{ vec2 vW = waesche(vR) * 1.7; float w = uHemd > .5 ? vW.y : -1.; if (w <= 0. && uHose > .5) w = max(vW.x, w); gStoff = smoothstep(-.0004, .0004, w); diffuseColor.rgb = uHaut * pow(max(diffuseColor.rgb * uTon / uHaut, vec3(.0)), vec3(.74));
  float nah = 1. - smoothstep(.0002, .0011, length(fwidth(vOrt))), fleck = rausch(vOrt * 70.) * .6 + rausch(vOrt * 190.) * .4; gPore = (rausch(vOrt * 900.) * .6 + rausch(vOrt * 1900.) * .4 - .5) * nah;
  diffuseColor.rgb *= 1. + (fleck - .5) * vec3(.05, .11, .12) + gPore * vec3(.07, .11, .11);
  diffuseColor.rgb = mix(diffuseColor.rgb, uHaut * vec3(.86, .6, .56), vZone.x * .45 * uBart); diffuseColor.rgb = mix(diffuseColor.rgb, uHaut * vec3(1.06, .93, .9), vZone.y * .5);
  float stoppel = mix(.5, wuerfel(floor(vOrt * 1500.)), nah); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.55, .56, .6), vZone.z * uBart * (.16 + .5 * stoppel * stoppel));
  diffuseColor.rgb = mix(diffuseColor.rgb, uHaar * .8, clamp(vZone.w * 1.25 - (1. - vZone.w) * stoppel * .8, 0., .86));
  float saum = smoothstep(.0012, .0, abs(w - .009)) * .22 + smoothstep(.004, .0, abs(w)) * .25, faden = sin(vOrt.y * 5200.) * .02;
  vec3 stoff = vW.y * step(.5, uHemd) > 0. ? vec3(.84, .83, .81) : vec3(.075, .08, .095); if (uAn.z > .5 && vHF.y > .5 && vHF.y > .5) discard; float hs = uAn.x * smoothstep(.5, .53, vHF.x), so = uAn.y > 0. ? smoothstep(uAn.y + .001, uAn.y, vR.y) * step(vR.w, .5) : 0.; if (hs + so > 0.) { gStoff = max(gStoff, max(hs, so)); stoff = hs > .5 ? uHand : uFuss; }
  diffuseColor.rgb = mix(diffuseColor.rgb, stoff * (1. - saum + faden), gStoff); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor += gPore * .3 - .24 * vZone.x - .3 * vZone.y + .2 * vZone.w + .08 * vZone.z * uBart; roughnessFactor = mix(roughnessFactor, .92, gStoff);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = perturbNormalArb(-vViewPosition, normal, vec2(dFdx(gPore), dFdy(gPore)) * .00035 * (1. - gStoff), faceDirection);')
      .replace('#include <lights_physical_pars_fragment>', T.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', `float roh = dot( geometryNormal, directLight.direction ); vec3 weich = vec3(.34, .13, .07) * (1. - gStoff); vec3 streu = clamp((vec3(roh) + weich) / (1. + weich), 0., 1.);
	reflectedLight.directDiffuse += streu * directLight.color * BRDF_Lambert( material.diffuseColor );`));
  }; M.customProgramCacheKey = () => 'haut'; return M;
}
/** Auge: Iris mit Tiefe, warmes Augenweiss, Schatten des oberen Lids */
function augenMat(map) { const M = new T.MeshPhysicalMaterial({ map, roughness: .55, specularIntensity: .5, clearcoat: .55, clearcoatRoughness: .02, envMapIntensity: .75, transparent: true, alphaTest: .02 });
  M.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  { vec2 q = vec2(vMapUv.x, 1. - vMapUv.y) * 768., a = q - vec2(541., 228.), b = q - vec2(222.5, 545.), d = (dot(a, a) < dot(b, b) ? a : b) / 88.; float r = length(d), iris = 1. - smoothstep(.93, 1.04, r); vec3 c = diffuseColor.rgb;
    vec3 weiss = mix(vec3(dot(c, vec3(.333))), c, .8) * vec3(1.42, 1.3, 1.24), innen = c * (1.9 + 1.5 * smoothstep(-.3, .9, d.y) * smoothstep(1., .6, r)) * smoothstep(1.06, .8, r);
    diffuseColor.rgb = mix(weiss * mix(.62, 1., smoothstep(1.02, 1.2, r)), innen, iris) * mix(.42, 1., smoothstep(-.95, -.15, d.y)); }`); }; M.customProgramCacheKey = () => 'auge'; return M; }
/** Haar: feines Strähnenbild, Farbe aus der Auswahl, Glanz quer zur Strähne statt runder Glanzpunkt wie bei Plastik */
async function haarMat(n, farbe) {
  const t = await tex(n, false), c = new T.Color(farbe), l = c.r * .3 + c.g * .59 + c.b * .11, M = new T.MeshPhysicalMaterial({ map: t, color: c.clone().lerp(new T.Color(l, l, l), .12).multiplyScalar(l < .02 ? 1.5 : l > .25 ? .8 : 1), roughness: .82, specularIntensity: .3, side: T.DoubleSide, alphaTest: .5 });
  M.uHut = { value: 9 }; M.onBeforeCompile = s => { s.uniforms.uHut = M.uHut;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 tu, tv; varying vec3 vTu, vTv; varying float vHoch;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHoch = position.y; vTu = normalMatrix * tu; vTv = normalMatrix * tv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTu, vTv; varying float vHoch; uniform float uHut; vec3 gFaser; float gZug;')
      .replace('#include <map_fragment>', `vec4 hb = texture2D(map, vMapUv); if (vHoch > uHut) discard; diffuseColor.a *= hb.a; gZug = hb.r;
  { vec2 q = hb.gb * 2. - 1.; float w = atan(q.y, q.x) * .5; gFaser = vTu * cos(w) - vTv * sin(w); diffuseColor.rgb *= mix(.42, 1.3, smoothstep(.15, .95, hb.r)); if (!gl_FrontFacing) diffuseColor.rgb *= .5; }`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\ngFaser = normalize(gFaser - normal * dot(gFaser, normal) + 1e-6); normal = normalize(normal + cross(gFaser, normal) * (gZug - .55) * .9);')
      .replace('#include <lights_physical_pars_fragment>', T.ShaderChunk.lights_physical_pars_fragment
        .replace('reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );', `vec3 hv = normalize(directLight.direction + geometryViewDir); float schub = (gZug - .55) * .5, d1 = dot(normalize(gFaser + geometryNormal * (schub + .06)), hv), d2 = dot(normalize(gFaser + geometryNormal * (schub - .14)), hv), vorn = smoothstep(-.1, .55, dot(geometryNormal, directLight.direction));
	reflectedLight.directSpecular += directLight.color * vorn * (vec3(.02) * pow(max(0., 1. - d1 * d1), 90.) * (.4 + 1.2 * gZug) + material.diffuseColor * .34 * pow(max(0., 1. - d2 * d2), 16.));`)
        .replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', `float fl = dot(gFaser, directLight.direction), rund = clamp(dot(geometryNormal, directLight.direction) * .72 + .28, 0., 1.);
	reflectedLight.directDiffuse += directLight.color * rund * mix(1., sqrt(max(0., 1. - fl * fl)), .5) * BRDF_Lambert( material.diffuseColor );`)); }; M.customProgramCacheKey = () => 'haar';
  const W = M.clone(); W.uHut = M.uHut; W.onBeforeCompile = M.onBeforeCompile; W.customProgramCacheKey = M.customProgramCacheKey; Object.assign(W, { transparent: true, alphaTest: .02, depthWrite: false }); return [M, W]; }
/** Haarnetz: grobe Flächen runden, Normalen dem Kopf nach beruhigen, Richtung des Strähnenbilds je Punkt */
function haarNetz(g, F, flach, dicht) {
  const A = [...dicht]; let P = [...g.attributes.position.array], N = [...g.attributes.normal.array], U = [...g.attributes.uv.array], I = [...g.index.array];
  for (let lauf = 0; lauf < 2 && I.length < 30000; lauf++) { const mitte = new Map(), J = [], m = (a, b) => { const s = a < b ? a * 1e6 + b : b * 1e6 + a; let i = mitte.get(s); if (i !== undefined) return i; i = P.length / 3; mitte.set(s, i); A.push((A[a] + A[b]) / 2); const p = [0, 1, 2].map(c => (P[a * 3 + c] + P[b * 3 + c]) / 2), h = v => [0, 1, 2].reduce((q, c) => q + (p[c] - P[v * 3 + c]) * N[v * 3 + c], 0), ha = h(a), hb = h(b), n = [0, 1, 2].map(c => N[a * 3 + c] + N[b * 3 + c]), l = Math.hypot(...n) || 1, gut = l > 1 ? .4 : 0; for (let c = 0; c < 3; c++) { P.push(p[c] - (ha * N[a * 3 + c] + hb * N[b * 3 + c]) * gut); N.push(n[c] / l); } U.push((U[a * 2] + U[b * 2]) / 2, (U[a * 2 + 1] + U[b * 2 + 1]) / 2); return i; };
    for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t], I[t + 1], I[t + 2]], x = m(a, b), y = m(b, c), z = m(c, a); J.push(a, x, z, x, b, y, z, y, c, x, y, z); } I = J; }
  const n = P.length / 3, tu = new Float32Array(n * 3), tv = new Float32Array(n * 3), k = F.G.head, e = F.G['l-eye'], y0 = e[1], z0 = (k[2] + e[2]) / 2 - .02;
  for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t], I[t + 1], I[t + 2]], u1 = U[b * 2] - U[a * 2], v1 = U[b * 2 + 1] - U[a * 2 + 1], u2 = U[c * 2] - U[a * 2], v2 = U[c * 2 + 1] - U[a * 2 + 1], d = u1 * v2 - u2 * v1; if (Math.abs(d) < 1e-12) continue; const f = Math.sign(d); for (let q = 0; q < 3; q++) { const p1 = P[b * 3 + q] - P[a * 3 + q], p2 = P[c * 3 + q] - P[a * 3 + q], x = (p1 * v2 - p2 * v1) * f, w = (p2 * u1 - p1 * u2) * f; for (const i of [a, b, c]) { tu[i * 3 + q] += x; tv[i * 3 + q] += w; } } }
  // Zu bauschige Kurzhaarfrisur näher an die Kopfhaut legen
  if (flach) { const X = F.X, K = []; for (let i = 0; i < F.B.nk; i++) if (F.B.f.gew[i * 5 + 4] > 200 && F.B.f.zone[i * 4 + 3] < 40) K.push(i * 3); for (let i = 0; i < n; i++) { const j = i * 3; let d = 1; for (const q of K) d = Math.min(d, (X[q] - P[j]) ** 2 + (X[q + 1] - P[j + 1]) ** 2 + (X[q + 2] - P[j + 2]) ** 2); const r = [P[j], P[j + 1] - y0 - .01, P[j + 2] - z0], w = Math.max(0, Math.sqrt(d) - .006) * flach / Math.hypot(...r); for (let c = 0; c < 3; c++) P[j + c] -= r[c] * w; } }
  for (let i = 0; i < n; i++) { const j = i * 3, l = Math.hypot(tu[j], tu[j + 1], tu[j + 2]) || 1, l2 = Math.hypot(tv[j], tv[j + 1], tv[j + 2]) || 1; for (let c = 0; c < 3; c++) { tu[j + c] /= l; tv[j + c] /= l2; }
    const r = [P[j], Math.max(0, P[j + 1] - y0), P[j + 2] - z0], lr = Math.hypot(...r) || 1; let s = 0; for (let c = 0; c < 3; c++) s += r[c] / lr * N[j + c]; const w = .75 * (s < 0 ? -1 : 1) * Math.min(1, Math.abs(s) * 2); let q = 0; for (let c = 0; c < 3; c++) { N[j + c] = N[j + c] * .5 + r[c] / lr * w; q += N[j + c] ** 2; } q = Math.sqrt(q) || 1; for (let c = 0; c < 3; c++) N[j + c] /= q; }
  const o = new T.BufferGeometry(); for (const [k, a, z] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['tu', tu, 3], ['tv', tv, 3]]) o.setAttribute(k, new T.Float32BufferAttribute(a, z)); o.setIndex(I); o.dicht = A; return o;
}
/** Kopfhaut unter dem Haar einfärben: Nähe zum Haarnetz, nur auf Ober- und Hinterkopf. Macht den Haaransatz weich */
function haarboden(F, h, zone) {
  const { X, B } = F, r = .03, Z = new Map(), p = h.attributes.position.array, z = (a, b, c) => a * 4e6 + b * 2e3 + c, q = v => Math.floor(v / r) + 500; for (let i = 0; i < p.length; i += 3) { const k = z(q(p[i]), q(p[i + 1]), q(p[i + 2])); if (h.dicht[i / 3] > 150) (Z.get(k) || Z.set(k, []).get(k)).push(i); }
  const e = F.G['l-eye'], z0 = (F.G.head[2] + e[2]) / 2 - .02, glatt = (x, a, b) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  for (let i = 0; i < B.nk; i++) if (B.f.gew[i * 5 + 4] > 200) { const x = X[i * 3], y = X[i * 3 + 1], w = X[i * 3 + 2], dy = y - e[1], dz = w - z0, l = Math.hypot(x, dy, dz), s = glatt((dy * .75 - dz * .66) / l, -.12, .12) * (1 - B.f.zone[i * 4 + 3] / 255); if (!s) continue; let d = r * r; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) for (const j of Z.get(z(q(x) + a, q(y) + b, q(w) + c)) || []) d = Math.min(d, (p[j] - x) ** 2 + (p[j + 1] - y) ** 2 + (p[j + 2] - w) ** 2); zone[i * 4 + 3] = s * (1 - glatt(Math.sqrt(d), .001, .019)); }
}

/** Fertige Person: { gruppe, K } mit K als Vermessung für die Kleider */
export async function person(k) {
  const F = await form(k), B = F.B, g = new T.Group(), haarId = FRISUREN[k.frisur] ?? 'short02', wm = F.m > .4 ? ['eyebrow001', 'brauen', 'eyelashes01', 'wimpern'] : ['eyebrow010', 'brauen2', 'eyelashes01', 'wimpern'];
  const [haut, auge, braue, wimper, H] = await Promise.all([hautMat(k.haut, F.m), tex('auge-' + (AUGEN[k.augen] ? k.augen : 'braun')), tex(wm[0]), tex(wm[2]), haarId ? Promise.all([datei('haar_' + haarId), haarMat('haar_' + haarId, k.haar)]) : null]);
  const zone = new Float32Array(B.n * 4); for (let i = 0; i < B.n; i++) for (let c = 0; c < 3; c++) zone[i * 4 + c] = B.f.zone[i * 4 + c] / 255;
  const hn = H && haarNetz(anheften(F, H[0], 'haar_' + haarId), F, haarId === 'short02' ? .45 : 0, H[0].f['haar_' + haarId + ':a']); if (hn) haarboden(F, hn, zone); haut.uni.uBart.value = F.m > .7 ? 1 : 0; haut.uni.uHaar.value.set(k.haar);
  // Lage für die Grundwäsche: echte Form, auf feste Marken (Knöchel, Hüftgelenk, Schulter, Augen) gestreckt. So bleiben die Säume glatt
  const wz = new Float32Array(B.n * 4), ma = [[0, 0], ...['l-ankle', 'l-upper-leg', 'l-shoulder', 'l-eye'].map(q => [F.G[q][1], B.marken[q][1]]), [F.H, 1]], sx = B.marken['l-shoulder'][0] / F.G['l-shoulder'][0], hoch = y => { let j = 1; while (j < ma.length - 1 && y > ma[j][0]) j++; const [a, b] = [ma[j - 1], ma[j]]; return a[1] + (y - a[0]) / (b[0] - a[0]) * (b[1] - a[1]); };
  for (let i = 0; i < B.n; i++) { wz[i * 4] = F.X[i * 3] * sx; wz[i * 4 + 1] = hoch(F.X[i * 3 + 1]); wz[i * 4 + 2] = (F.X[i * 3 + 2] - F.G['l-shoulder'][2]) / F.H + B.marken['l-shoulder'][2]; wz[i * 4 + 3] = B.f.gew[i * 5] / 255; } const hf3 = new Float32Array(B.n * 3); for (let i = 0; i < B.n; i++) { hf3[i * 3 + 1] = B.f.gew[i * 5 + 1] / 255;  }
  const K = { H: F.H, G: F.G }; const dazu = (h, m, n) => { const o = new T.Mesh(h, m); o.name = n; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  K.koerper = dazu(netz(F.X, B.f.von, B.f.uv, 65535, B.f.idx, [['ruhe', wz, 4], ['zu', hf3, 3], ['zone', zone, 4]]), haut, 'koerper'); K.N = K.koerper.geometry.N; K.haut = haut;
  dazu(anheften(F, B, 'augen'), augenMat(auge), 'augen').castShadow = false;
  const hf = new T.Color(k.haar), dunkel = hf.clone().multiplyScalar(.55); dazu(anheften(F, B, wm[1]), new T.MeshStandardMaterial({ map: braue, color: dunkel, opacity: F.m > .4 ? .85 : .9, roughness: .8, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 'brauen').castShadow = false; const wg = anheften(F, B, wm[3]), wp = wg.attributes.position, wa = new Float32Array(wp.count * 4).fill(1); for (let i = 0; i < wp.count; i++) wa[i * 4 + 3] = wp.getY(i) < F.G['l-eye'][1] - .001 ? (F.m > .7 ? .3 : .5) : 1; wg.setAttribute('color', new T.BufferAttribute(wa, 4)); /* unten feiner als oben */
  dazu(wg, new T.MeshStandardMaterial({ map: wimper, vertexColors: true, color: '#1a1210', opacity: F.m > .7 ? .6 : .9, roughness: .8, transparent: true, side: T.DoubleSide, depthWrite: false }), 'wimpern').castShadow = false;
  const haar = []; if (H) { const h = hn; haar.push(dazu(h, H[1][0], 'haar')); const w = dazu(h, H[1][1], 'haarrand'); haar.push(w); w.castShadow = false; w.renderOrder = 3; } return { gruppe: g, K, F, haar };
}
/** Verdeckte Haut zurücknehmen, z je Körperpunkt 0 bis 1 */
export function verdecken(P, z) { const a = P.K.koerper.geometry.attributes.zu, { von } = P.F.B.f; for (let i = 0; i < von.length; i++) a.array[i * 3] = z[von[i]]; a.needsUpdate = true; }
