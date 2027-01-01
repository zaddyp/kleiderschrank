// Vorschaubilder der 3D-Modelle für Listen und Looks. Entstehen erst, wenn sie ins Blickfeld kommen, und bleiben im Zwischenspeicher des Browsers.
import { bild } from './formen.js';
import { VORLAGEN, vorlageVon } from './vorlagen.js';
import { vorlage } from './wissen.js';
const STAND = 'vorschau-2', fertig = new Map(), stueck = new Map(), reihe = [], warten = new Map(), esc = s => String(s).replace(/[^\w#|.-]/g, '');
export const schluessel = x => esc([x.teile ? 'anzug.' + x.teile.map(t => t.vorlage).join('.') : vorlageVon(x), x.stoff || '', x.farbe, x.farbe2 || '', x.muster || 'uni'].join('|'));
/** Attribute für ein <img>: eigenes Foto, fertige Vorschau oder vorerst die Zeichnung */
export function quelle(x) { const s = u => `src="${String(u).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')}"`; if (x.anzeige) return s(bild({ id: x.id + '|anzeige', foto: x.anzeige })) + ' data-anzeige'; if (x.foto) return s(bild(x)); const k = schluessel(x), f = fertig.get(k); if (f) return s(f); stueck.set(k, { typ: x.typ, teile: x.teile, vorlage: x.vorlage, stoff: x.stoff, farbe: x.farbe, farbe2: x.farbe2, muster: x.muster }); return s(bild(x)) + ` data-v="${k}"`; }
const summe = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = h * 33 + s.charCodeAt(i) >>> 0; return h.toString(36); }, LEER = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 5 6"><circle cx="2.5" cy="3" r=".9" fill="#a08a8e" opacity=".16"/></svg>');
/** Dasselbe für ein Modell aus der Wissensdatenbank (siehe wissen3d.js) */
export function wissensBild(m) { if (m.v && !m.lage) return quelle(vorlage(m)); const k = 'wissen.' + summe(JSON.stringify(m)), f = fertig.get(k); if (f) return `src="${f}"`; stueck.set(k, { wissen: m }); return `src="${LEER}" data-v="${k}"`; }

self.caches?.delete('vorschau-1').catch(() => {}); // Bilder der früheren Fassung
let studio = null;
async function auf() {
  const [T, { modell }, m, { entsorgen }] = await Promise.all([import('../lib/three.module.min.js'), import('./modell.js'), import('./material.js'), import('./szene.js')]);
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(400, 480, false); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NeutralToneMapping; r.setClearColor(0, 0);
  const s = new T.Scene(), k = new T.PerspectiveCamera(14, 400 / 480, .1, 40), l = new T.DirectionalLight('#fffaf4', 2.5), g = new T.Group(); s.environment = m.studio(r); l.position.set(-2.2, 3, 3.6); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.radius = 3; l.shadow.bias = -.0003; l.shadow.normalBias = .004; s.add(l, l.target, g); return { T, r, s, k, l, g, modell, entsorgen };
}
/** Modell aus der Wissensdatenbank zeichnen, Blick je nach Art */
async function maleWissen({ T, r, s, k, l, g, entsorgen }, w) {
  const W = await import('./wissen3d.js'), m = await W.wissensModell(w, { fein: 1, ppm: 520 }), [dreh, hoch] = W.blick(w) || [.1, .03]; m.rotation.y = dreh; g.add(m); g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(m), c = b.getCenter(new T.Vector3()), q = b.getSize(new T.Vector3()), f = Math.tan(7 * Math.PI / 180), d = Math.max((q.y * Math.cos(hoch) + q.z * Math.sin(hoch)) / 2 / f, q.x / 2 / f / k.aspect) * 1.07 + q.z / 2, R = q.length() * .62;
  k.position.set(c.x, c.y + d * Math.sin(hoch), c.z + d * Math.cos(hoch)); k.lookAt(c); k.near = d * .3; k.far = d * 2; k.updateProjectionMatrix(); l.position.set(c.x - 2.2, c.y + 3, c.z + 3.6); l.target.position.copy(c); Object.assign(l.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: .5, far: 12 }); l.shadow.camera.updateProjectionMatrix(); r.render(s, k); entsorgen(g); return r.domElement;
}
/** Ein Modell zeichnen. gerade: genau von vorne, für die Anprobe. Gibt die Zeichenfläche zurück */
async function male(x, gerade) {
  const S = await (studio ??= auf()); if (x.wissen) return maleWissen(S, x.wissen); const { T, r, s, k, l, g } = S, m = await S.modell(x, { fein: 1, ppm: 520, buegel: false }), V = VORLAGEN[vorlageVon(x)], z = x.teile ? null : V.zubehoer, dreh = gerade ? 0 : { schuhe: .85, tasche: .32, cap: .7, hut: .4, uhr: .5, hosentraeger: .5, brille: .45, guertel: .5, schal: .35 }[z] ?? (z ? 0 : .1);
  if (gerade) m.traverse(o => { if (o.name === 'hinten' || o.name === 'kragen' && ['blazer', 'mantel'].includes(x.typ)) o.visible = false; }); m.rotation.y = dreh; g.add(m); g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(m), c = b.getCenter(new T.Vector3()), q = b.getSize(new T.Vector3()), f = Math.tan(7 * Math.PI / 180), d = Math.max(q.y / 2 / f, q.x / 2 / f / k.aspect) * 1.09 + q.z / 2, hoch = gerade ? 0 : { schuhe: .34, schal: .5, tasche: .16, hut: .22, cap: .1, uhr: .15 }[z] ?? .03, R = q.length() * .62;
  k.position.set(c.x, c.y + d * Math.sin(hoch), c.z + d * Math.cos(hoch)); k.lookAt(c); k.near = d * .3; k.far = d * 2; k.updateProjectionMatrix(); l.position.set(c.x - 2.2, c.y + 3, c.z + 3.6); l.target.position.copy(c); Object.assign(l.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 9 }); l.shadow.camera.updateProjectionMatrix(); r.render(s, k); S.entsorgen(g); return r.domElement;
}
// Alle Aufträge laufen nacheinander, damit das Gerät flüssig bleibt
let kette = Promise.resolve(); const nacheinander = f => { const p = kette.then(f); kette = p.catch(() => {}); return p; }, pause = () => new Promise(f => setTimeout(f, 0));
/** Frontansicht als eigene Zeichenfläche */
export const front = x => nacheinander(async () => { const v = await male(x, true), c = document.createElement('canvas'); c.width = v.width; c.height = v.height; c.getContext('2d').drawImage(v, 0, 0); return c; });
const adresse = k => new URL(`../vorschau/${encodeURIComponent(k)}`, import.meta.url).href;
async function hole(k) {
  let lager = null; try { lager = await caches.open(STAND); const da = await lager.match(adresse(k)); if (da) return URL.createObjectURL(await da.blob()); } catch (_) {}
  const b = await nacheinander(async () => { await pause(); const c = await male(stueck.get(k)); return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('Kein Bild')), 'image/webp', .9)); }); try { await lager?.put(adresse(k), new Response(b)); } catch (_) {} return URL.createObjectURL(b);
}
/** Vorschau anfordern: setzt sie bei allen wartenden Bildern ein */
export function vorschau(k) { if (fertig.has(k)) return Promise.resolve(fertig.get(k)); if (!warten.has(k)) warten.set(k, hole(k).then(u => { fertig.set(k, u); document.querySelectorAll(`img[data-v="${k}"]`).forEach(i => setzen(i, u)); return u; }).catch(e => { console.warn('Vorschau', k, e); return null; }).finally(() => warten.delete(k))); return warten.get(k); }
const setzen = (i, u) => { i.src = u; i.removeAttribute('data-v'); };
const sicht = new IntersectionObserver(L => { for (const e of L) if (e.isIntersecting) { sicht.unobserve(e.target); reihe.push(e.target); } weiter(); }, { rootMargin: '300px' }); let laeuft = false;
// Offene Blätter zuerst, Verschwundenes gar nicht
async function weiter() { if (laeuft) return; laeuft = true; while (reihe.length) { const vor = reihe.findIndex(i => i.isConnected && i.closest('dialog[open]')), i = reihe.splice(Math.max(0, vor), 1)[0], k = i.dataset.v; if (!k || !i.isConnected) continue; const u = await vorschau(k); if (u && i.dataset.v === k) setzen(i, u); } laeuft = false; }
const such = n => { if (n.nodeType !== 1) return; if (n.matches('img[data-v]')) sicht.observe(n); n.querySelectorAll?.('img[data-v]').forEach(i => sicht.observe(i)); };
new MutationObserver(M => { for (const m of M) m.addedNodes.forEach(such); }).observe(document.documentElement, { childList: true, subtree: true }); such(document.documentElement);
