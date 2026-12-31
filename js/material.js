// Stoffmaterial: Gewebestruktur, Knitter, Nähte, Muster oder Foto in einem Shader. Aufbau auf MeshPhysicalMaterial von three.js.
import * as T from '../lib/three.module.min.js';
import { STOFFE, strukturBild, knitterBild, druckBild } from './stoffe.js';
const hex = f => /^#[0-9a-f]{6}$/i.test(f || '') ? f : '#999999';
const daten = ({ d, N }) => { const t = new T.DataTexture(new Uint8Array(d.buffer), N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; t.bleibt = true; return t; };
const strukt = new Map(); let knitter = null, leer = null;
export const strukturTex = id => { if (!strukt.has(id)) strukt.set(id, daten(strukturBild(id))); return strukt.get(id); };
const drucke = new Map();
/** Muster als Textur, die letzten 40 bleiben im Speicher */
function druckTex(id, f, h) { const k = [id, f, h].join(); let t = drucke.get(k); if (t) { drucke.delete(k); drucke.set(k, t); return t; } const b = druckBild(id, f, h); if (!b) return null; t = new T.CanvasTexture(b.c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.m = b.m; t.bleibt = true; drucke.set(k, t); if (drucke.size > 40) { const [a, q] = drucke.entries().next().value; drucke.delete(a); q.dispose(); } return t; }
export function bildTex(c) { const t = c.isTexture ? c : new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }

const KOPF_V = `attribute vec2 uv1; attribute vec2 uv2; attribute float ao; varying vec2 vM; varying vec2 vP; varying vec2 vF; varying float vAo;
void main() { vM = uv1; vP = uv2; vF = uv; vAo = ao;`;
const KOPF_F = `uniform sampler2D tStoff, tKnit, tDruck, tNaht, tFoto; uniform vec4 uTile, uBox; uniform vec3 uFaden, uHell; uniform float uTief, uKnit, uSeite, uTon; varying vec2 vM; varying vec2 vP; varying vec2 vF; varying float vAo;
vec4 gStoff; vec4 gNaht; vec2 nahtUv() { vec2 q = (vP - uBox.xy) / uBox.zw; return vec2((clamp(q.x, .002, .998) + uSeite) * .5, q.y); }
#include <common>`;
const FARBE = `
  gStoff = texture2D(tStoff, vM / uTile.x);
  vec3 grund = diffuse;
  #ifdef DRUCK
    grund = texture2D(tDruck, vM / uTile.zw).rgb;
  #endif
  float ton = (gStoff.b - .5) * uTon;
  grund = ton < 0. ? grund * (1. + ton * 1.7) : mix(grund, uHell, ton * 1.15);
  #ifdef NAHT
    gNaht = texture2D(tNaht, nahtUv());
    float wasch = (gNaht.b - .5) * 2.;
    grund = wasch < 0. ? grund * (1. + wasch * .8) : mix(grund, uHell, wasch * .8);
    grund = mix(grund, uFaden, smoothstep(.15, .7, gNaht.g));
  #endif
  #ifdef FOTO
    vec4 fo = texture2D(tFoto, vF); grund = mix(grund, fo.rgb, smoothstep(.3, .8, fo.a));
  #endif
  if (!gl_FrontFacing) grund *= .8;
  float aoF = vAo; diffuseColor.rgb = grund * mix(.34, 1., aoF);`;
const NORMAL = `{
  vec3 dp1 = dFdx(-vViewPosition), dp2 = dFdy(-vViewPosition); vec2 d1 = dFdx(vM), d2 = dFdy(vM);
  vec3 a2 = cross(dp2, normal), a1 = cross(normal, dp1), tx = a2 * d1.x + a1 * d2.x, ty = a2 * d1.y + a1 * d2.y; float iv = inversesqrt(max(max(dot(tx, tx), dot(ty, ty)), 1e-20)); tx *= iv; ty *= iv;
  vec2 k = (gStoff.rg - .5) * 2. * uTief;
  #ifdef KNITTER
    k += (texture2D(tKnit, vM / uTile.y).rg - .5) * 2. * uKnit; k += (texture2D(tKnit, vM.yx / uTile.y * .43 + .37).gr - .5) * uKnit;
  #endif
  #ifdef NAHT
    vec2 nu = nahtUv(), px = vec2(1. / float(textureSize(tNaht, 0).x), 1. / float(textureSize(tNaht, 0).y)); k += vec2(texture2D(tNaht, nu - vec2(px.x, 0.)).r - texture2D(tNaht, nu + vec2(px.x, 0.)).r, texture2D(tNaht, nu - vec2(0., px.y)).r - texture2D(tNaht, nu + vec2(0., px.y)).r) * 1.9;
  #endif
  normal = normalize(normal + (tx * k.x + ty * k.y) * (gl_FrontFacing ? 1. : -1.));
}`;
/** Stoffmaterial. o: { stoff, farbe, farbe2, muster, naht: Textur, box: [x,y,b,h], seite, faden, foto, glanz } */
export function stoffMat(o) {
  const S = STOFFE[o.stoff] || STOFFE.jersey, f = hex(o.farbe), druck = o.muster && o.muster !== 'uni' ? druckTex(o.muster, f, hex(o.farbe2)) : null, c = new T.Color(f), hsl = c.getHSL({});
  const m = new T.MeshPhysicalMaterial({ color: c, roughness: S.rau, metalness: S.metall || 0, side: T.DoubleSide, envMapIntensity: 1 });
  if (S.glanz) { m.sheen = Math.min(1, S.glanz); m.sheenRoughness = .55; m.sheenColor = c.clone().lerp(new T.Color('#ffffff'), .35).multiplyScalar(.28 * S.glanz * (.35 + hsl.l)); }
  if (S.spiegel) { m.clearcoat = S.spiegel * .6; m.clearcoatRoughness = S.spiegel > .8 ? .08 : .34; }
  leer ??= daten({ d: new Uint8ClampedArray([128, 128, 128, 255]), N: 1 }); knitter ??= daten(knitterBild());
  const hell = /denim/.test(o.stoff) ? c.clone().lerp(new T.Color('#dfe8f2'), .62) : c.clone().lerp(new T.Color('#f2efe8'), .5), u = { tStoff: { value: strukturTex(o.stoff in STOFFE ? o.stoff : 'jersey') }, tKnit: { value: knitter }, tDruck: { value: druck || leer }, tNaht: { value: o.naht || leer }, tFoto: { value: o.foto || leer }, uTile: { value: new T.Vector4(S.m, .42, ...(druck ? druck.m : [1, 1])) }, uBox: { value: new T.Vector4(...(o.box || [0, 0, 1, 1])) }, uFaden: { value: new T.Color(o.faden || f) }, uHell: { value: hell }, uTief: { value: S.tief * .42 }, uKnit: { value: (o.foto ? .08 : S.knit) * .32 * (o.knit ?? 1) }, uSeite: { value: o.seite || 0 }, uTon: { value: o.foto ? .5 : 2 * (hsl.l > .8 ? .55 : hsl.l < .14 ? .9 : 1) } };
  const D = { ...(druck && !o.foto && { DRUCK: 1 }), ...(o.naht && { NAHT: 1 }), ...(o.foto && { FOTO: 1 }), ...(u.uKnit.value > .01 && { KNITTER: 1 }) }; m.defines = { ...m.defines, ...D };
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); sh.vertexShader = sh.vertexShader.replace('void main() {', KOPF_V); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', KOPF_F).replace('#include <map_fragment>', FARBE).replace('#include <normal_fragment_maps>', NORMAL).replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= mix(.45, 1., vAo); reflectedLight.indirectSpecular *= vAo; reflectedLight.directDiffuse *= mix(.72, 1., vAo);'); };
  m.customProgramCacheKey = () => 'stoff' + Object.keys(D).join(); m.uni = u; return m;
}
export const metall = (f = '#c9c6c0', r = .28) => new T.MeshStandardMaterial({ color: f, metalness: .95, roughness: r, side: T.DoubleSide });
export const plastik = (f, r = .35) => new T.MeshPhysicalMaterial({ color: f, roughness: r, clearcoat: .4, clearcoatRoughness: .25, side: T.DoubleSide });

/** Lichtumgebung aus eigenen Flächenlichtern, wie ein Fotostudio */
export function studio(r) {
  const s = new T.Scene(), box = (w, h, f, i, p) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(f).multiplyScalar(i), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); }; s.background = new T.Color('#98938e').multiplyScalar(.55);
  const b = new T.Mesh(new T.PlaneGeometry(30, 30), new T.MeshBasicMaterial({ color: new T.Color('#b0a49a').multiplyScalar(.38) })); b.rotation.x = -Math.PI / 2; b.position.y = -3; s.add(b);
  box(5, 3, '#fff8f0', 7, [-3.5, 4.5, 4]); box(1.4, 5, '#e6eeff', 4.2, [6, 1, 2.5]); box(1, 4, '#fff1e0', 3.4, [-6, .5, 0]); box(6, 1.2, '#ffffff', 5, [0, 6, -1]); box(3, 2, '#ffffff', 1.3, [0, 0, 7]);
  const p = new T.PMREMGenerator(r), t = p.fromScene(s, .03).texture; p.dispose(); s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); return t;
}
