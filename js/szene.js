// Gemeinsame 3D-Teile: Texturen aus Bildern, Schuhe, Bühne
import * as T from '../lib/three.module.min.js';
import { OrbitControls } from '../lib/OrbitControls.js';
import { bild, laden, svg, hex, farbe2, musterSvg } from './formen.js';
import { TYPEN } from './daten.js';
export { T };

const cache = new Map();
/** Rastert ein Stück einmal: { c: Canvas, art: Seitenverhältnis } */
export async function raster(x) {
  const k = x.id, stand = x.foto || [x.typ, x.farbe, x.farbe2, x.muster].join(); const a = cache.get(k); if (a && a.stand === stand) return a;
  let im; try { im = await laden(bild(x)); } catch (_) { im = await laden('data:image/svg+xml,' + encodeURIComponent(svg(x))); }
  const s = Math.min(1, 480 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(2, im.width * s | 0); c.height = Math.max(2, im.height * s | 0); const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, c.width, c.height);
  const r = { stand, c, d: g.getImageData(0, 0, c.width, c.height).data }; cache.set(k, r); return r;
}
export function textur(c, rep) { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; }
/** Stoffkachel aus Farbe und Muster */
export async function stoff(x) {
  const uni = x.foto || !x.muster || x.muster === 'uni', w = { streifen: [20, 16], karo: [28, 28], punkte: [18, 18], strick: [8, 8] }[x.muster] || [8, 8]; if (uni) return null;
  const s = `<svg xmlns="http://www.w3.org/2000/svg" width="${w[0] * 4}" height="${w[1] * 4}" viewBox="0 0 ${w[0]} ${w[1]}"><defs>${musterSvg(x.muster, hex(x.farbe), farbe2(x))}</defs><rect width="100%" height="100%" fill="url(#m)"/></svg>`;
  const im = await laden('data:image/svg+xml,' + encodeURIComponent(s)), c = document.createElement('canvas'); c.width = w[0] * 4; c.height = w[1] * 4; c.getContext('2d').drawImage(im, 0, 0); const t = textur(c, true); t.kachel = [w[0] / 200 * .75, w[1] / 200 * .75]; return t;
}
export const mat = (f, o = {}) => new T.MeshStandardMaterial({ color: f, roughness: .85, ...o });

/** Schuh, 27 cm lang, Spitze nach +z, Sohle auf y=0 */
export function schuh(x) {
  const g = new T.Group(), f = hex(x.farbe), hoch = x.typ === 'boots', N = 18, M = 20, pos = [], idx = [];
  for (let i = 0; i <= N; i++) { const t = i / N, z = -.1 + t * .27, e = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t - .5) * 2, 5))), a = (.036 + .013 * Math.sin(Math.PI * Math.min(1, t * 1.15 - .15 < 0 ? 0 : t * 1.15 - .15))) * e, h = (t < .42 ? .088 : .088 - .046 * Math.sin((t - .42) / .58 * Math.PI / 2)) * (t > .85 ? 1 - (t - .85) * 2.2 : 1) * (.5 + .5 * e);
    for (let j = 0; j <= M; j++) { const w = j / M * Math.PI, c = Math.cos(w), s = Math.sin(w); pos.push(Math.sign(c) * Math.pow(Math.abs(c), .7) * a, .022 + Math.pow(s, .75) * h, z); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const p = i * (M + 1) + j, q = p + M + 1; idx.push(p, p + 1, q, q, p + 1, q + 1); }
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); b.setIndex(idx); b.computeVertexNormals(); const m = mat(f, { side: T.DoubleSide, roughness: hoch ? .5 : .75 }); g.add(new T.Mesh(b, m));
  const s = new T.Shape(); for (let i = 0; i <= 40; i++) { const w = i / 40 * Math.PI * 2, c = Math.cos(w), n = Math.sin(w), z = .035 + n * .139, a = (n > 0 ? .051 : .043) * Math.sign(c) * Math.pow(Math.abs(c), .75); i ? s.lineTo(a, z) : s.moveTo(a, z); }
  const so = new T.ExtrudeGeometry(s, { depth: .026, bevelEnabled: false, curveSegments: 1 }); so.rotateX(Math.PI / 2); so.scale(1, 1, 1); so.translate(0, .026, 0); g.add(new T.Mesh(so, mat(hoch ? '#33241c' : '#f3f0e8')));
  if (hoch) { const r = new T.CylinderGeometry(.052, .046, .13, 24, 1, true); r.scale(.88, 1, 1.1); r.translate(0, .145, -.045); g.add(new T.Mesh(r, m)); }
  else for (let i = 0; i < 4; i++) { const l = new T.Mesh(new T.CapsuleGeometry(.0028, .036, 3, 6), mat('#fbfaf6')); l.rotation.z = Math.PI / 2; l.position.set(0, .109 - i * .0085, .018 + i * .018); g.add(l); }
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return g;
}
/** Bildkarte mit Volumen: Vorder- und Rückseite leicht gewölbt */
export function karte(c, h, dick = .03) {
  const b = h * c.width / c.height, t = textur(c), g = new T.Group();
  for (const s of [1, -1]) { const p = new T.PlaneGeometry(b, h, 10, 8), a = p.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i) / b * 2, y = a.getY(i) / h * 2; a.setZ(i, s * dick * Math.sqrt(Math.max(0, 1 - x * x * .98)) * Math.sqrt(Math.max(.1, 1 - y * y * .8))); } p.computeVertexNormals(); const m = new T.Mesh(p, new T.MeshStandardMaterial({ map: t, alphaTest: .5, roughness: .9, side: s > 0 ? T.FrontSide : T.BackSide })); m.castShadow = true; g.add(m); }
  g.userData.b = b; return g;
}
export const istSchuh = x => TYPEN[x.typ].zone === 'schuhe';
export function entsorgen(o) { o.traverse(m => { if (m.isMesh) { m.geometry.dispose(); for (const x of [].concat(m.material)) { x.map?.dispose(); x.dispose(); } } }); o.clear(); }

/** Bühne mit Licht, Drehen und Zeichnen nur bei Bedarf */
export function buehne(el, { ziel, ab, min, max, nah = .9, fern = 1.62, dreh = Infinity }) {
  let r; try { r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (_) { return null; }
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1; el.prepend(r.domElement);
  const s = new T.Scene(), k = new T.PerspectiveCamera(32, 1, .05, 40), o = new OrbitControls(k, r.domElement); o.enablePan = false; o.minDistance = min; o.maxDistance = max; o.minPolarAngle = nah; o.maxPolarAngle = fern; o.minAzimuthAngle = -dreh; o.maxAzimuthAngle = dreh; r.domElement.style.touchAction = 'pan-y';
  s.add(new T.HemisphereLight('#fff6ee', '#c0aca4', 2.5)); const l = new T.DirectionalLight('#fff3e6', 2.9); l.position.set(-1.8, 4.2, 4.5); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.0004; l.shadow.normalBias = .02; Object.assign(l.shadow.camera, { left: -3.6, right: 3.6, top: 3.2, bottom: -2.6, far: 14 }); s.add(l);
  const g = new T.Group(); s.add(g); const pt = new T.Vector3(); let bitte = false, tot = false; const jede = new Set();
  const mal = () => { bitte = false; if (tot) return; for (const f of jede) if (f() === false) jede.delete(f); r.render(s, k); pt.set(0, 0, -.3).project(k); el.style.setProperty('--hor', Math.max(10, Math.min(100, (1 - pt.y) * 50)).toFixed(1) + '%'); if (jede.size) zeichne(); }, zeichne = () => { if (!bitte && !tot) { bitte = true; requestAnimationFrame(mal); } };
  o.addEventListener('change', zeichne);
  const stell = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; k.aspect = w / h; k.updateProjectionMatrix(); r.setSize(w, h, false); zeichne(); }, blick = () => { o.target.set(...ziel()); k.position.set(...ab(el.clientWidth / Math.max(1, el.clientHeight))); o.update(); zeichne(); };
  const ro = new ResizeObserver(stell); ro.observe(el); stell(); blick();
  return { r, s, k, o, g, l, zeichne, blick, jede, ende() { tot = true; ro.disconnect(); o.dispose(); entsorgen(g); r.dispose(); r.domElement.remove(); } };
}
