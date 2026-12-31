// Der Kleiderschrank in 3D: Masse und Module aus den Einstellungen, Inhalt aus der Kleiderliste
import { T, raster, stoff, mat, schuh, karte, istSchuh, entsorgen, buehne, textur } from './szene.js';
import { HOLZ, TYPEN } from './daten.js';
import { hex } from './formen.js';
import { einraeumen } from './logik.js';

function holz(f, d, hoch) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); g.fillStyle = f; g.fillRect(0, 0, 256, 256); let z = 7; const r = () => (z = z * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) { g.strokeStyle = d; g.globalAlpha = .06 + r() * .2; g.lineWidth = .5 + r() * 2.4; const x = r() * 256, a = r() * 9; g.beginPath(); for (let y = 0; y <= 256; y += 32) g.lineTo(x + Math.sin(y / 128 * Math.PI) * a, y); g.stroke(); }
  const t = textur(c, true); if (!hoch) { t.rotation = Math.PI / 2; } return t;
}
export function schrank3d(el, { tipp }) {
  let S, breit = 3, hoch = 2.36, fk = null, lage = [];
  const B = buehne(el, { ziel: () => [fk ? fk[0] : 0, hoch / 2 - .02, 0], ab: a => { const f = Math.tan(16 * Math.PI / 180), d = Math.max(((fk ? fk[1] : breit) + .3) / 2 / f / a, (hoch + (fk ? .12 : .36)) / 2 / f) + .3; return [(fk ? fk[0] : 0) + Math.sin(-.05) * d, hoch / 2 + .22, Math.cos(.05) * d]; }, min: 1.4, max: 16, nah: 1.1, fern: 1.6, dreh: 1.1 });
  if (!B) return null; const { g } = B, strahl = new T.Raycaster(), p2 = new T.Vector2(); let lauf = 0, hell = null;

  async function bau(schrank, kleider) {
    const ich = ++lauf; S = schrank; const neu = new T.Group(), W = schrank.b / 100, H = schrank.h / 100, D = schrank.t / 100, h = HOLZ[schrank.holz] || HOLZ.eiche, dick = .022, ganz = W !== breit || H !== hoch || !g.children.length; const lg = [];
    const mv = new T.MeshStandardMaterial({ map: holz(h.f, h.d, true), roughness: .7 }), mq = new T.MeshStandardMaterial({ map: holz(h.f, h.d, false), roughness: .7 }), rueck = new T.MeshStandardMaterial({ map: holz(h.f, h.d, true), color: '#cfc6be', roughness: .85 }), chrom = mat('#c9c5bf', { metalness: .85, roughness: .28 });
    const box = (b, y, t, m, x, yy, z, ziel = neu) => { const q = new T.Mesh(new T.BoxGeometry(b, y, t), m); q.position.set(x, yy, z); q.castShadow = q.receiveShadow = true; ziel.add(q); return q; };
    const boden = new T.Mesh(new T.PlaneGeometry(200, 200), new T.ShadowMaterial({ opacity: .22 })); boden.rotation.x = -Math.PI / 2; boden.receiveShadow = true; neu.add(boden);
    const sockel = .07; box(W, sockel, D - .05, mat(h.d), 0, sockel / 2, -.02); box(W, dick, D, mq, 0, sockel + dick / 2, 0); box(W, dick, D, mq, 0, H - dick / 2, 0); box(W, H - sockel, .01, rueck, 0, (H + sockel) / 2, -D / 2); box(dick, H, D, mv, -W / 2 + dick / 2, H / 2, 0); box(dick, H, D, mv, W / 2 - dick / 2, H / 2, 0);
    const sum = schrank.module.reduce((s, m) => s + m.b, 0), { faecher } = einraeumen(kleider, schrank); let x = -W / 2 + dick; const innen = W - dick * 2, u = sockel + dick, o = H - dick;
    for (const [i, m] of schrank.module.entries()) {
      const b = innen * m.b / sum, cx = x + b / 2, F = faecher[i]; if (i) box(dick, H - sockel, D, mv, x, (H + sockel) / 2, 0); x += b; lg[i] = [cx, b]; const w = b - dick - .01;
      const brett = y => box(w, dick, D - .03, mq, cx, y, .005), stange = async (y, liste, bis) => {
        const s = new T.Mesh(new T.CylinderGeometry(.013, .013, w, 16), chrom); s.rotation.z = Math.PI / 2; s.position.set(cx, y, 0); s.castShadow = true; neu.add(s);
        const n = liste.length, ab = Math.min(.19, (w - .24) / Math.max(1, n)); for (const [j, it] of liste.entries()) { const q = await haenger(it, y - bis - .04); q.position.set(cx + (j - (n - 1) / 2) * ab, y, .01); q.rotation.y = 1.02; q.userData = { id: it.id, ruhe: q.rotation.y, art: 'haenger' }; neu.add(q); }
      };
      if (m.typ === 'stange') { const oben = o - .3; brett(oben); const rest = F.filter(k => !['haenger'].includes(art(k))), hg = F.filter(k => art(k) === 'haenger'); await stange(oben - .09, hg, u); await liegen(rest, [oben + dick / 2, u], .26, cx, w); }
      else if (m.typ === 'doppel') { const mitte = (o + u) / 2 - .02, hg = F.filter(k => art(k) === 'haenger'), un = hg.filter(k => TYPEN[k.typ].zone === 'unten'), ob = hg.filter(k => TYPEN[k.typ].zone !== 'unten'); while (ob.length > un.length + 1) un.push(ob.pop()); while (un.length > ob.length + 1) ob.push(un.shift()); await stange(o - .07, ob, mitte); await stange(mitte - .03, un, u); await liegen(F.filter(k => art(k) !== 'haenger'), [u], .2, cx, w); }
      else if (m.typ === 'boden') { const n = 5, st = (o - u) / n, y = []; for (let k = 0; k < n; k++) { y.push(u + k * st + (k ? dick / 2 : 0)); if (k) brett(u + k * st); } await liegen(F, [y[2], y[1], y[3], y[0], y[4]], st - .05, cx, w); }
      else if (m.typ === 'schuhe') { const n = 7, st = (o - u) / n, y = []; for (let k = 0; k < n; k++) { y.push(u + k * st + (k ? dick / 2 : 0)); if (k) brett(u + k * st); } await liegen(F, [y[3], y[4], y[2], y[5], y[1], y[0], y[6]], st - .05, cx, w); }
      else { const n = 4, st = .2, top = u + n * st; for (let k = 0; k < n; k++) { const q = box(w - .012, st - .012, .02, mv, cx, u + st * (k + .5), D / 2 - .012); q.userData = { fach: i }; const gr = new T.Mesh(new T.CapsuleGeometry(.006, .13, 4, 10), chrom); gr.rotation.z = Math.PI / 2; gr.position.set(cx, u + st * (k + .5) + .02, D / 2 + .016); gr.userData = { fach: i }; neu.add(gr); } brett(top + dick / 2); }
    }
    async function liegen(L, hs, frei, cx, w) {
      let r = 0, px = -w / 2 + .03, hh = 0, stapel = null; const reihen = [], breite = [], merk = (G, x) => { (reihen[r] ||= []).push(G); breite[r] = x; };
      for (const it of L) {
        if (r >= hs.length) break; const a = art(it), schu = a === 'schuh', bb = schu ? .23 : a === 'karte' ? .34 : .3;
        if (stapel && a === 'falt' && hh + .055 < Math.min(frei, .22)) { } else { if (stapel) { px += .34; stapel = null; } if (px + bb > w / 2 + .02 && px > -w / 2 + .04) { r++; px = -w / 2 + .03; } if (r >= hs.length) break; hh = 0; }
        const y = hs[r], G = new T.Group(); G.userData = { id: it.id, art: 'liegt' };
        if (schu) { for (const s of [-1, 1]) { const q = schuh(it); q.position.set(s * .052, 0, 0); G.add(q); } G.position.set(cx + px + .115, y, .1); px += .25; merk(G, px - .02); }
        else if (a === 'karte') { const { c } = await raster(it), q = karte(c, Math.min(frei, .34), .05); q.position.y = Math.min(frei, .34) / 2; G.add(q); G.position.set(cx + px + .16, y, .06); px += .36; merk(G, px - .04); }
        else { const t = await stoff(it), st = .05, geo = falt(.29, st, .34), m = new T.MeshStandardMaterial({ color: t ? '#fff' : hex(it.farbe), map: t, roughness: .95 }); if (t) t.repeat.set(1 / t.kachel[0], 1 / t.kachel[1]); const q = new T.Mesh(geo, m); q.castShadow = q.receiveShadow = true; G.add(q); G.position.set(cx + px + .145, y + hh, .05); hh += st + .002; stapel = true; merk(G, px + .29); }
        neu.add(G);
      }
      reihen.forEach((R, i) => R.forEach(G => { G.position.x -= (breite[i] - w / 2 + .03) / 2; }));
    }
    if (ich !== lauf) { entsorgen(neu); return; } entsorgen(g); g.add(neu); hell = null; lage = lg; breit = W; hoch = H; if (ganz) B.blick(); B.zeichne();
  }
  const art = x => istSchuh(x) ? 'schuh' : x.typ === 'tasche' || x.typ === 'muetze' ? 'karte' : ['stange'].includes(TYPEN[x.typ].ort) || TYPEN[x.typ].zone === 'schicht' ? 'haenger' : Number.isInteger(x.fach) && ['stange', 'doppel'].includes(S.module[x.fach]?.typ) ? 'haenger' : 'falt';
  function falt(b, h, t) { const s = new T.Shape(), r = h * .48; s.moveTo(-t / 2, 0); s.lineTo(t / 2 - r, 0); s.absarc(t / 2 - r, h / 2, h / 2, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-t / 2, h); const g = new T.ExtrudeGeometry(s, { depth: b, bevelEnabled: true, bevelSize: .008, bevelThickness: .01, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -b / 2); g.rotateY(-Math.PI / 2); return g; }
  async function haenger(it, platz) {
    const { c } = await raster(it), G = new T.Group(), z = TYPEN[it.typ].zone, soll = { mantel: 1.12, kleid: 1.05, blazer: .78, jacke: .7, hose: .98, jeans: .98, rock: .72, shorts: .6 }[it.typ] || .8, h = Math.min(soll, platz), q = karte(c, h, z === 'schicht' ? .035 : .022); q.position.y = -.1 - h / 2 + h * .05; G.add(q);
    const metall = mat('#b9b4ae', { metalness: .8, roughness: .3 }), hk = new T.Mesh(new T.TorusGeometry(.02, .0026, 6, 18, Math.PI * 1.4), metall); hk.position.y = -.004; hk.rotation.z = -.9; G.add(hk); const st = new T.Mesh(new T.CylinderGeometry(.0026, .0026, .075, 6), metall); st.position.y = -.06; G.add(st);
    const bb = q.userData.b * (z === 'unten' ? .8 : .52), bg = new T.Mesh(new T.CapsuleGeometry(.007, bb, 4, 8), mat('#8a5f3c')); bg.rotation.z = Math.PI / 2; bg.position.y = -.1; G.add(bg); return G;
  }
  const treff = e => { const r = B.r.domElement.getBoundingClientRect(); p2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); strahl.setFromCamera(p2, B.k); for (const h of strahl.intersectObjects(g.children, true)) { let o = h.object; if (o.material.type === 'ShadowMaterial') continue; while (o && !o.userData.id && o.userData.fach == null && o !== g) o = o.parent; return o && o !== g ? o : null; } return null; };
  const heben = o => { const alt = hell; hell = o; const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches; for (const [q, an] of [[alt, 0], [o, 1]]) if (q) { const z0 = q.position.z, z1 = (q.userData.z0 ??= z0) + (an ? .13 : 0), r0 = q.rotation.y, r1 = q.userData.art === 'haenger' ? q.userData.ruhe - (an ? .75 : 0) : r0; let t = ruhig ? 1 : 0; q.userData.lauf = (q.userData.lauf || 0) + 1; const l = q.userData.lauf; B.jede.add(() => { if (l !== q.userData.lauf) return false; t = Math.min(1, t + .1); const e = t * (2 - t); q.position.z = z0 + (z1 - z0) * e; q.rotation.y = r0 + (r1 - r0) * e; return t < 1; }); } B.zeichne(); };
  let ab = null; const c = B.r.domElement;
  c.addEventListener('pointerdown', e => { ab = [e.clientX, e.clientY]; }); c.addEventListener('pointerup', e => { if (!ab || Math.hypot(e.clientX - ab[0], e.clientY - ab[1]) > 7) return; const o = treff(e); if (o?.userData.id) { if (hell !== o) heben(o); tipp({ id: o.userData.id }); } else if (o) tipp({ fach: o.userData.fach }); else if (hell) heben(null); });
  c.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) return; const o = treff(e), z = o?.userData.id ? o : null; c.style.cursor = o ? 'pointer' : 'grab'; if (z !== hell) heben(z); });
  return { bau, ende: () => { lauf++; B.ende(); }, fokus: i => { fk = lage[i] || null; B.blick(); }, B };
}
