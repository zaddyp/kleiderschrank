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
const HAUT = { 'hell-m': [.7821, .4328, .2751], 'hell-w': [.6952, .4409, .3068], 'mittel-m': [.6465, .3963, .2709], 'mittel-w': [.7189, .4452, .2918], 'dunkel-m': [.0952, .0381, .02], 'dunkel-w': [.1421, .048, .0246] };
export function hautBild(farbe, m) { const c = new T.Color(farbe), l = c.r * .3 + c.g * .59 + c.b * .11; return (l < .16 ? 'dunkel' : l < .34 ? 'mittel' : 'hell') + (m > .4 ? '-m' : '-w'); }
/** Grundwäsche als Abstand zum Saum in Anteilen der Grösse, positiv = bedeckt */
const WAESCHE = `vec2 waesche(vec4 r) { float x = abs(r.x), y = r.y; float hose = min(.602 - y, y - .432 + x * .08), v = smoothstep(-.02, .02, r.z), hals = mix(.815, .765, v) + pow(max(0., x - .012) / .05, 2.) * .05; if (x > .062) hals = 1.2; float arm = .083 - x + max(0., .765 - y) * max(0., .765 - y) * 22.; float hemd = min(min(y - .59, hals - y), arm); if (r.w > .5) { hose = -1.; if (y < .74) hemd = min(hemd, .55 - r.w); } return vec2(hose, hemd); }`;
/** Haut mit weichem Licht (Streuung unter der Oberfläche), Poren und Grundwäsche */
async function hautMat(farbe, m) {
  const n = hautBild(farbe, m), t = await tex('haut-' + n), M = new T.MeshPhysicalMaterial({ map: t, bumpMap: t, bumpScale: 1.6, roughness: .56, specularIntensity: .62, sheen: .22, sheenRoughness: .5, sheenColor: new T.Color(farbe).lerp(new T.Color('#ffd9c4'), .4) }), h = new T.Color(farbe), z = HAUT[n];
  M.uni = { uTon: { value: V3(h.r / z[0], h.g / z[1], h.b / z[2]) }, uHemd: { value: 1 }, uHose: { value: 1 }, uHaut: { value: h }, uHand: { value: new T.Color() }, uFuss: { value: new T.Color() }, uAn: { value: V3() } };
  M.onBeforeCompile = s => {
    Object.assign(s.uniforms, M.uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 ruhe; attribute vec3 zu; varying vec2 vHF; varying vec4 vR; varying vec3 vOrt; uniform float uHemd, uHose;\n' + WAESCHE).replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = ruhe; vec2 vW = waesche(ruhe); vOrt = position; vHF = zu.yz; transformed -= normal * .017 * zu.x; transformed += normal * .0022 * clamp(max(vW.x * uHose, vW.y * uHemd) * 300., 0., 1.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vR; varying vec2 vHF; varying vec3 vOrt; uniform vec3 uTon, uHaut, uHand, uFuss, uAn; uniform float uHemd, uHose; float gStoff;
${WAESCHE}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
{ vec2 vW = waesche(vR) * 1.7; float w = uHemd > .5 ? vW.y : -1.; if (w <= 0. && uHose > .5) w = max(vW.x, w); gStoff = smoothstep(-.0004, .0004, w); diffuseColor.rgb = uHaut * pow(max(diffuseColor.rgb * uTon / uHaut, vec3(.0)), vec3(.74));
  float saum = smoothstep(.0012, .0, abs(w - .009)) * .22 + smoothstep(.004, .0, abs(w)) * .25, faden = sin(vOrt.y * 5200.) * .02;
  vec3 stoff = vW.y * step(.5, uHemd) > 0. ? vec3(.84, .83, .81) : vec3(.075, .08, .095); if (uAn.z > .5 && vHF.y > .5 && vHF.y > .5) discard; float hs = uAn.x * smoothstep(.5, .53, vHF.x), so = uAn.y > 0. ? smoothstep(uAn.y + .001, uAn.y, vR.y) * step(vR.w, .5) : 0.; if (hs + so > 0.) { gStoff = max(gStoff, max(hs, so)); stoff = hs > .5 ? uHand : uFuss; }
  diffuseColor.rgb = mix(diffuseColor.rgb, stoff * (1. - saum + faden), gStoff); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .92, gStoff);')
      .replace('#include <lights_physical_pars_fragment>', T.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', `float roh = dot( geometryNormal, directLight.direction ); vec3 weich = vec3(.34, .13, .07) * (1. - gStoff); vec3 streu = clamp((vec3(roh) + weich) / (1. + weich), 0., 1.);
	reflectedLight.directDiffuse += streu * directLight.color * BRDF_Lambert( material.diffuseColor );`));
  }; M.customProgramCacheKey = () => 'haut'; return M;
}
/** Haar: Strähnenbild gefärbt, Glanz quer zur Strähne */
async function haarMat(n, farbe) { const t = await tex(n), c = new T.Color(farbe), l = c.r * .3 + c.g * .59 + c.b * .11, M = new T.MeshPhysicalMaterial({ map: t, color: c.clone().multiplyScalar(l < .02 ? 2.1 : 1.45), roughness: .46, specularIntensity: .7, side: T.DoubleSide, alphaTest: .5, sheen: .5, sheenRoughness: .35, sheenColor: c.clone().lerp(new T.Color('#fff2dd'), .25).multiplyScalar(.6), bumpMap: t, bumpScale: .7 });
  M.uHut = { value: 9 }; M.onBeforeCompile = s => { s.uniforms.uHut = M.uHut; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vHoch;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHoch = position.y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHoch; uniform float uHut;').replace('#include <map_fragment>', '#include <map_fragment>\n{ if (vHoch > uHut) discard; float h = dot(sampledDiffuseColor.rgb, vec3(.3333)); diffuseColor.rgb = diffuse * mix(.28, 1.12, pow(h, 2.2)); }'); }; M.customProgramCacheKey = () => 'haar';
  const W = M.clone(); W.uHut = M.uHut; W.onBeforeCompile = M.onBeforeCompile; W.customProgramCacheKey = M.customProgramCacheKey; Object.assign(W, { transparent: true, alphaTest: .02, depthWrite: false }); return [M, W]; }

/** Fertige Person: { gruppe, K } mit K als Vermessung für die Kleider */
export async function person(k) {
  const F = await form(k), B = F.B, g = new T.Group(), haarId = FRISUREN[k.frisur] ?? 'short02', wm = F.m > .4 ? ['eyebrow001', 'brauen', 'eyelashes01', 'wimpern'] : ['eyebrow010', 'brauen2', 'eyelashes01', 'wimpern'];
  const [haut, auge, braue, wimper, H] = await Promise.all([hautMat(k.haut, F.m), tex('auge-' + (AUGEN[k.augen] ? k.augen : 'braun')), tex(wm[0]), tex(wm[2]), haarId ? Promise.all([datei('haar_' + haarId), haarMat('haar_' + haarId, k.haar)]) : null]);
  const wz = new Float32Array(B.n * 4); for (let i = 0; i < B.n; i++) { for (let c = 0; c < 3; c++) wz[i * 4 + c] = B.f.ruhe[i * 3 + c] / 30000; wz[i * 4 + 3] = B.f.gew[i * 5] / 255; } const hf3 = new Float32Array(B.n * 3); for (let i = 0; i < B.n; i++) { hf3[i * 3 + 1] = B.f.gew[i * 5 + 1] / 255;  }
  const K = { H: F.H, G: F.G }; const dazu = (h, m, n) => { const o = new T.Mesh(h, m); o.name = n; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  K.koerper = dazu(netz(F.X, B.f.von, B.f.uv, 65535, B.f.idx, [['ruhe', wz, 4], ['zu', hf3, 3]]), haut, 'koerper'); K.N = K.koerper.geometry.N; K.haut = haut;
  dazu(anheften(F, B, 'augen'), new T.MeshPhysicalMaterial({ map: auge, roughness: .18, clearcoat: 1, clearcoatRoughness: .04, transparent: true, alphaTest: .02 }), 'augen').castShadow = false;
  const hf = new T.Color(k.haar), dunkel = hf.clone().multiplyScalar(.55); dazu(anheften(F, B, wm[1]), new T.MeshStandardMaterial({ map: braue, color: dunkel, opacity: F.m > .4 ? .85 : .9, roughness: .8, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 'brauen').castShadow = false; dazu(anheften(F, B, wm[3]), new T.MeshStandardMaterial({ map: wimper, color: '#1a1210', opacity: F.m > .7 ? .55 : .85, roughness: .8, transparent: true, side: T.DoubleSide, depthWrite: false }), 'wimpern').castShadow = false;
  const haar = []; if (H) { const h = anheften(F, H[0], 'haar_' + haarId); haar.push(dazu(h, H[1][0], 'haar')); const w = dazu(h, H[1][1], 'haarrand'); haar.push(w); w.castShadow = false; w.renderOrder = 3; } return { gruppe: g, K, F, haar };
}
/** Verdeckte Haut zurücknehmen, z je Körperpunkt 0 bis 1 */
export function verdecken(P, z) { const a = P.K.koerper.geometry.attributes.zu, { von } = P.F.B.f; for (let i = 0; i < von.length; i++) a.array[i * 3] = z[von[i]]; a.needsUpdate = true; }
