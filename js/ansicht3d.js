// Ein einzelnes Stück drehbar in 3D, aus Vorlage oder eigenem Scan
import { T, buehne } from './szene.js';
import { modell } from './modell.js';
/** Gibt { ende() } zurück oder null, wenn das Gerät kein 3D kann. o.fertig: schon gebautes Modell, o.blick: [Drehung, Höhe] dazu */
export async function ansicht3d(el, x, o = {}) {
  const w = o.blick, m = o.fertig || await modell(x, { fein: 2, ppm: 1100, ...o }); if (w) { m.rotation.y = w[0]; m.updateMatrixWorld(true); } const b = new T.Box3().setFromObject(m), c = b.getCenter(new T.Vector3()), q = b.getSize(new T.Vector3()); m.position.sub(c); const f = Math.tan(16 * Math.PI / 180), d0 = Math.hypot(q.x, q.z) / 2, klein = q.y < .5;
  const B = buehne(el, { ziel: () => [0, 0, 0], ab: v => { if (w) { const c = Math.cos(w[1]), s = Math.sin(w[1]), d = Math.max((q.y * c + q.z * s) * 1.12 / 2 / f, q.x * 1.12 / 2 / f / v) + q.z * c / 2; return [0, s * d, c * d]; } const d = Math.max(q.y * 1.12 / 2 / f, d0 * 1.08 / f / v) + q.z / 2; return [-.34 * d, (klein ? .3 : .05) * d, .94 * d]; }, min: Math.max(.12, q.length() * .55), max: q.length() * 5, nah: .5, fern: 2.1 }); if (!B) return null;
  const R = q.length() * .6; Object.assign(B.l.shadow.camera, { left: -R, right: R, top: R, bottom: -R }); B.l.shadow.camera.updateProjectionMatrix(); B.l.shadow.bias = -.0002; B.l.shadow.normalBias = .003; B.g.add(m); B.zeichne(); return { ende: () => B.ende(), B };
}
