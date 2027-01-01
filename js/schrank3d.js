// Der Kleiderschrank in 3D: Masse und Module aus den Einstellungen, Inhalt aus der Kleiderliste
import { T, mat, istSchuh, entsorgen, buehne, textur } from './szene.js';
import { HOLZ, TYPEN } from './daten.js';
import { modell } from './modell.js';
import { einraeumen } from './logik.js';
import { ablage, BREITE } from './ablage3d.js';

function holz(f, d, hoch) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); g.fillStyle = f; g.fillRect(0, 0, 256, 256); let z = 7; const r = () => (z = z * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) { g.strokeStyle = d; g.globalAlpha = .06 + r() * .2; g.lineWidth = .5 + r() * 2.4; const x = r() * 256, a = r() * 9; g.beginPath(); for (let y = 0; y <= 256; y += 32) g.lineTo(x + Math.sin(y / 128 * Math.PI) * a, y); g.stroke(); }
  const t = textur(c, true); if (!hoch) { t.rotation = Math.PI / 2; } return t;
}
export function schrank3d(el, { tipp }) {
  let S, breit = 3, hoch = 2.36, fk = null, lage = [];
  /** Was die Kamera zeigt: [Mitte, Breite, Höhe]. Ohne Wahl der Schrank samt dem Platz daneben */
  const sicht = () => fk ? [fk[0], fk[1], fk[2] || hoch, fk[3]] : [BREITE / 2, breit + BREITE, hoch];
  const B = buehne(el, { ziel: () => { const [x, , h] = sicht(); return [x, h / 2 - .02, 0]; }, ab: a => { const [x, b, h, tief] = sicht(), f = Math.tan(16 * Math.PI / 180), d = Math.max((b + .3) / 2 / f / a, (h + (fk ? .12 : .36)) / 2 / f) + .3 + (tief || 0); return [x + Math.sin(-.05) * d, h / 2 + .22 + (tief || 0), Math.cos(.05) * d]; }, min: 1.4, max: 16, nah: 1.1, fern: 1.6, dreh: 1.1 });
  if (!B) return null; const { g } = B, strahl = new T.Raycaster(), p2 = new T.Vector2(); let lauf = 0, hell = null;

  async function bau(schrank, kleider, was) {
    const ich = ++lauf; S = schrank; const neu = new T.Group(), sofort = !g.children.length, viele = kleider.length > 45, o1 = { fein: viele ? 0 : 1, ppm: viele ? 380 : 520 }, dazu = async G => { neu.add(G); if (sofort) { B.zeichne(); await new Promise(f => requestAnimationFrame(f)); } }, W = schrank.b / 100, H = schrank.h / 100, D = schrank.t / 100, h = HOLZ[schrank.holz] || HOLZ.eiche, dick = .022, ganz = W !== breit || H !== hoch || !g.children.length; const lg = [], spaeter = [];
    const mv = new T.MeshStandardMaterial({ map: holz(h.f, h.d, true), roughness: .7 }), mq = new T.MeshStandardMaterial({ map: holz(h.f, h.d, false), roughness: .7 }), rueck = new T.MeshStandardMaterial({ map: holz(h.f, h.d, true), color: '#cfc6be', roughness: .85 }), chrom = mat('#c9c5bf', { metalness: .85, roughness: .28 });
    const box = (b, y, t, m, x, yy, z, ziel = neu) => { const q = new T.Mesh(new T.BoxGeometry(b, y, t), m); q.position.set(x, yy, z); q.castShadow = q.receiveShadow = true; ziel.add(q); return q; };
    const boden = new T.Mesh(new T.PlaneGeometry(200, 200), new T.ShadowMaterial({ opacity: .22 })); boden.rotation.x = -Math.PI / 2; boden.receiveShadow = true; neu.add(boden);
    const sockel = .07; box(W, sockel, D - .05, mat(h.d), 0, sockel / 2, -.02); box(W, dick, D, mq, 0, sockel + dick / 2, 0); box(W, dick, D, mq, 0, H - dick / 2, 0); box(W, H - sockel, .01, rueck, 0, (H + sockel) / 2, -D / 2); box(dick, H, D, mv, -W / 2 + dick / 2, H / 2, 0); box(dick, H, D, mv, W / 2 - dick / 2, H / 2, 0);
    if (sofort) { hell = null; g.add(neu); breit = W; hoch = H; B.blick(); }
    const sum = schrank.module.reduce((s, m) => s + m.b, 0), { faecher } = einraeumen(kleider, schrank); let x = -W / 2 + dick; const innen = W - dick * 2, u = sockel + dick, o = H - dick;
    for (const [i, m] of schrank.module.entries()) {
      const b = innen * m.b / sum, cx = x + b / 2, F = faecher[i]; if (i) box(dick, H - sockel, D, mv, x, (H + sockel) / 2, 0); x += b; lg[i] = [cx, b]; const w = b - dick - .01;
      const brett = y => box(w, dick, D - .03, mq, cx, y, .005), stange = (y, liste, bis) => {
        const s = new T.Mesh(new T.CylinderGeometry(.013, .013, w, 16), chrom); s.rotation.z = Math.PI / 2; s.position.set(cx, y, 0); s.castShadow = true; neu.add(s);
        const n = liste.length, ab = Math.min(.19, (w - .24) / Math.max(1, n)); spaeter.push(async () => { for (const [j, it] of liste.entries()) { if (ich !== lauf) return; const q = await haenger(it, y - bis - .03, o1); q.position.set(cx + (j - (n - 1) / 2) * ab, y, .0); q.rotation.y = 1.02 + .05 * Math.sin(j * 2.3 + cx * 9); q.userData = { id: it.id, ruhe: q.rotation.y, art: 'haenger' }; await dazu(q); } });
      };
      if (m.typ === 'stange') { const oben = o - .3; brett(oben); const rest = F.filter(k => !['haenger'].includes(art(k))), hg = F.filter(k => art(k) === 'haenger'); stange(oben - .09, hg, u); spaeter.push(() => liegen(rest, [oben + dick / 2, u], .26, cx, w)); }
      else if (m.typ === 'doppel') { const mitte = (o + u) / 2 - .02, hg = F.filter(k => art(k) === 'haenger'), un = hg.filter(k => TYPEN[k.typ].zone === 'unten'), ob = hg.filter(k => TYPEN[k.typ].zone !== 'unten'); while (ob.length > un.length + 1) un.push(ob.pop()); while (un.length > ob.length + 1) ob.push(un.shift()); stange(o - .07, ob, mitte); stange(mitte - .03, un, u); spaeter.push(() => liegen(F.filter(k => art(k) !== 'haenger'), [u], .2, cx, w)); }
      else if (m.typ === 'boden') { const n = 5, st = (o - u) / n, y = []; for (let k = 0; k < n; k++) { y.push(u + k * st + (k ? dick / 2 : 0)); if (k) brett(u + k * st); } spaeter.push(() => liegen(F, [y[2], y[1], y[3], y[0], y[4]], st - .05, cx, w)); }
      else if (m.typ === 'schuhe') { const n = 7, st = (o - u) / n, y = []; for (let k = 0; k < n; k++) { y.push(u + k * st + (k ? dick / 2 : 0)); if (k) brett(u + k * st); } spaeter.push(() => liegen(F, [y[3], y[4], y[2], y[5], y[1], y[0], y[6]], st - .05, cx, w)); }
      else { const n = 4, st = .2, top = u + n * st; for (let k = 0; k < n; k++) { const q = box(w - .012, st - .012, .02, mv, cx, u + st * (k + .5), D / 2 - .012); q.userData = { fach: i }; const gr = new T.Mesh(new T.CapsuleGeometry(.006, .13, 4, 10), chrom); gr.rotation.z = Math.PI / 2; gr.position.set(cx, u + st * (k + .5) + .02, D / 2 + .016); gr.userData = { fach: i }; neu.add(gr); } brett(top + dick / 2); }
    }
    // Zuerst steht der Schrank, dann kommen die Kleider Stück für Stück
    if (sofort) B.zeichne(); for (const f of spaeter) await f();
    Object.assign(lg, await ablage(kleider, { x0: W / 2, holz: h, was, o: o1, da: () => ich === lauf, dazu: async G => { if (G) neu.add(G); if (sofort) { B.zeichne(); await new Promise(f => requestAnimationFrame(f)); } } }));
    async function liegen(L, hs, frei, cx, w) {
      let r = 0, px = -w / 2 + .03, hh = 0, stapel = null; const reihen = [], breite = [], merk = (G, x) => { (reihen[r] ||= []).push(G); breite[r] = x; }, alle = [];
      for (const it of L) {
        if (r >= hs.length || ich !== lauf) break; const a = art(it), m = await modell(it, { ...o1, lage: 'liegt' }), G = new T.Group(); G.userData = { id: it.id, art: 'liegt' }; G.add(m);
        // Flache Teile hinlegen, sonst auf die Fachhöhe verkleinern
        if (it.typ === 'waesche' || it.typ === 'krawatte') { m.rotation.x = -Math.PI / 2; } G.updateMatrixWorld(true); const b0 = new T.Box3().setFromObject(m), q = b0.getSize(new T.Vector3()), f = Math.min(1, frei / q.y, .5 / q.x, .52 / q.z); if (f < 1) m.scale.setScalar(f); const mi = b0.getCenter(new T.Vector3()).multiplyScalar(f); m.position.sub(new T.Vector3(mi.x, b0.min.y * f, mi.z)); const bb = q.x * f, hoch = q.y * f, falt = a === 'falt';
        if (!(stapel && falt && hh + hoch < Math.min(frei, .24))) { if (stapel) { px += .32; stapel = null; } if (px + bb > w / 2 + .02 && px > -w / 2 + .04) { r++; px = -w / 2 + .03; } if (r >= hs.length) break; hh = 0; }
        G.position.set(cx + px + (falt ? .145 : bb / 2), hs[r] + (falt ? hh : 0), a === 'schuh' ? .1 : falt ? .05 : .06); G.rotation.y = falt ? .03 * Math.sin(hh * 90 + px * 7) : 0; if (falt) { hh += hoch + .001; stapel = true; merk(G, px + .29); } else { px += bb + .03; merk(G, px - .03); } alle.push(G); await dazu(G);
      }
      reihen.forEach((R, i) => R.forEach(G => { G.position.x -= (breite[i] - w / 2 + .03) / 2; }));
    }
    if (ich !== lauf) { entsorgen(neu); neu.removeFromParent(); return; } if (!sofort) { entsorgen(g); g.add(neu); hell = null; } lage = lg; breit = W; hoch = H; if (ganz) B.blick(); B.zeichne();
  }
  const art = x => istSchuh(x) ? 'schuh' : x.typ === 'krawatte' ? (Number.isInteger(x.fach) && !['stange', 'doppel'].includes(S.module[x.fach]?.typ) ? 'ding' : 'haenger') : TYPEN[x.typ].zone === 'acc' ? x.typ === 'schal' ? 'falt' : 'ding' : ['stange'].includes(TYPEN[x.typ].ort) || TYPEN[x.typ].zone === 'schicht' ? 'haenger' : Number.isInteger(x.fach) && ['stange', 'doppel'].includes(S.module[x.fach]?.typ) ? 'haenger' : 'falt';
  async function haenger(it, platz, o) { const G = new T.Group(), m = await modell(it, o), h = m.userData.h + (m.userData.oben || .05); if (h > platz) m.scale.setScalar(platz / h); G.add(m); return G; }
  const treff = e => { const r = B.r.domElement.getBoundingClientRect(); p2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); strahl.setFromCamera(p2, B.k); for (const h of strahl.intersectObjects(g.children, true)) { let o = h.object; if (o.material.type === 'ShadowMaterial') continue; while (o && !o.userData.id && o.userData.fach == null && !o.userData.ablage && o !== g) o = o.parent; return o && o !== g ? o : null; } return null; };
  const heben = o => { const alt = hell; hell = o; const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches; for (const [q, an] of [[alt, 0], [o, 1]]) if (q) { const a = q.userData.art === 'haufen' ? 'y' : 'z', z0 = q.position[a], z1 = (q.userData.z0 ??= z0) + (an ? .13 : 0), r0 = q.rotation.y, r1 = q.userData.art === 'haenger' ? q.userData.ruhe - (an ? .75 : 0) : r0; let t = ruhig ? 1 : 0; q.userData.lauf = (q.userData.lauf || 0) + 1; const l = q.userData.lauf; B.jede.add(() => { if (l !== q.userData.lauf) return false; t = Math.min(1, t + .1); const e = t * (2 - t); q.position[a] = z0 + (z1 - z0) * e; q.rotation.y = r0 + (r1 - r0) * e; return t < 1; }); } B.zeichne(); };
  let ab = null; const c = B.r.domElement;
  c.addEventListener('pointerdown', e => { ab = [e.clientX, e.clientY]; }); c.addEventListener('pointerup', e => { if (!ab || Math.hypot(e.clientX - ab[0], e.clientY - ab[1]) > 7) return; const o = treff(e); if (o?.userData.id) { if (hell !== o) heben(o); tipp({ id: o.userData.id }); } else if (o) tipp(o.userData.ablage ? { ablage: o.userData.ablage } : { fach: o.userData.fach }); else if (hell) heben(null); });
  c.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) return; const o = treff(e), z = o?.userData.id ? o : null; c.style.cursor = o ? 'pointer' : 'grab'; if (z !== hell) heben(z); });
  return { bau, ende: () => { lauf++; B.ende(); }, fokus: i => { fk = lage[i] || null; B.blick(); }, B };
}
