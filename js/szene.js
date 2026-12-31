// Gemeinsame 3D-Teile: Texturen aus Bildern, Schuhe, Bühne
import * as T from '../lib/three.module.min.js';
import { OrbitControls } from '../lib/OrbitControls.js';
import { bild, laden, svg } from './formen.js';
import { TYPEN } from './daten.js';
import { studio } from './material.js';
export { T };

const cache = new Map();
/** Rastert ein Stück einmal: { c: Canvas, art: Seitenverhältnis } */
export async function raster(x) {
  const k = x.id, stand = x.foto || [x.typ, x.farbe, x.farbe2, x.muster, x.vorlage, x.stoff].join(); const a = cache.get(k); if (a && a.stand === stand) return a;
  let im; try { im = x.foto || istSchuh(x) ? await laden(bild(x)) : await (await import('./bilder.js')).front(x); } catch (_) { im = await laden('data:image/svg+xml,' + encodeURIComponent(svg(x))); }
  const s = Math.min(1, 480 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(2, im.width * s | 0); c.height = Math.max(2, im.height * s | 0); const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, c.width, c.height);
  const r = { stand, c, d: g.getImageData(0, 0, c.width, c.height).data }; cache.set(k, r); return r;
}
export function textur(c, rep) { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; }
export const mat = (f, o = {}) => new T.MeshStandardMaterial({ color: f, roughness: .85, ...o });

export const istSchuh = x => TYPEN[x.typ].zone === 'schuhe';
export function entsorgen(o) { o.traverse(m => { if (m.isMesh) { m.geometry.dispose(); for (const x of [].concat(m.material)) { for (const t of [x.map, x.uni?.tFoto?.value]) if (t && !t.bleibt) t.dispose(); x.dispose(); } } }); o.clear(); }

/** Bühne mit Licht, Drehen und Zeichnen nur bei Bedarf */
export function buehne(el, { ziel, ab, min, max, nah = .9, fern = 1.62, dreh = Infinity }) {
  let r; try { r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (_) { return null; }
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1; el.prepend(r.domElement);
  const s = new T.Scene(), k = new T.PerspectiveCamera(32, 1, .05, 40), o = new OrbitControls(k, r.domElement); o.enablePan = false; o.minDistance = min; o.maxDistance = max; o.minPolarAngle = nah; o.maxPolarAngle = fern; o.minAzimuthAngle = -dreh; o.maxAzimuthAngle = dreh; r.domElement.style.touchAction = 'pan-y';
  s.environment = studio(r); s.environmentIntensity = 1.2; const l = new T.DirectionalLight('#fff6ec', 2.6); l.position.set(-1.8, 4.2, 4.5); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.0003; l.shadow.normalBias = .006; l.shadow.radius = 3; Object.assign(l.shadow.camera, { left: -3.6, right: 3.6, top: 3.2, bottom: -2.6, far: 14 }); s.add(l);
  const g = new T.Group(); s.add(g); const pt = new T.Vector3(); let bitte = false, tot = false; const jede = new Set();
  const mal = () => { bitte = false; if (tot) return; for (const f of jede) if (f() === false) jede.delete(f); r.render(s, k); pt.set(0, 0, -.3).project(k); el.style.setProperty('--hor', Math.max(10, Math.min(100, (1 - pt.y) * 50)).toFixed(1) + '%'); if (jede.size) zeichne(); }, zeichne = still => { if (still !== 1) r.shadowMap.needsUpdate = true; if (!bitte && !tot) { bitte = true; requestAnimationFrame(mal); } };
  o.addEventListener('change', () => zeichne(1)); // beim Drehen bleiben die Schatten gleich, das spart die halbe Arbeit
  const stell = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; k.aspect = w / h; k.updateProjectionMatrix(); r.setSize(w, h, false); zeichne(); }, blick = () => { o.target.set(...ziel()); k.position.set(...ab(el.clientWidth / Math.max(1, el.clientHeight))); o.update(); zeichne(); };
  const ro = new ResizeObserver(stell); ro.observe(el); stell(); blick();
  return { r, s, k, o, g, l, zeichne, blick, jede, ende() { tot = true; ro.disconnect(); o.dispose(); entsorgen(g); s.environment.dispose(); r.dispose(); r.domElement.remove(); } };
}
