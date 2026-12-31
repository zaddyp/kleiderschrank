// Schnittmuster in Metern: x nach rechts, y nach oben, Halsansatz der Schulter auf y=0. Alles selbst gezeichnet aus Massen.
const lerp = (a, b, t) => a + (b - a) * t;
/** Bezierkurve durch 3 oder 4 Punkte */
export function bogen(p, n = 14) { return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return p.length === 3 ? [0, 1].map(k => u * u * p[0][k] + 2 * u * t * p[1][k] + t * t * p[2][k]) : [0, 1].map(k => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); }); }
const spiegel = p => p.map(([x, y]) => [-x, y]).reverse();
/** Rechte Hälfte (Hals bis Saum Mitte) zum geschlossenen Umriss spiegeln */
const ganz = h => [...h, ...[...h].reverse().map(s => ({ ...s, p: spiegel(s.p) }))];

/** Oberteile, Jacken, Mäntel und Kleider */
export function oberteil(o) {
  const p = { hals: .085, tief: .09, tiefH: .02, form: 'rund', schulter: .225, fall: .055, brust: .27, achsel: .235, taille: null, tailleY: .42, huefte: null, hueftY: .62, saum: .27, lang: .7, aermel: .62, aw: .095, cuff: .05, winkel: 62, saumBogen: .006, zipfel: 0, spalt: 0, ...o }; p.winkel = p.aermel < .34 ? 12 : p.winkel > 58 ? 40 + (p.winkel - 62) * .8 : 31;
  const w = p.winkel * Math.PI / 180, r = [Math.cos(w), -Math.sin(w)], q = [Math.sin(w), Math.cos(w)], S = [p.schulter, -p.fall], A = [p.brust - (p.aermel ? 0 : .034), -p.achsel], teile = [];
  const hals = t => p.form === 'v' ? bogen([[0, -t], [p.hals * .55, -t * .5], [p.hals, 0]]) : p.form === 'eckig' ? [[0, -t], [p.hals * .92, -t], [p.hals, 0]] : p.form === 'herz' ? [...bogen([[0, -t], [p.hals * .3, -t + .045], [p.hals * .75, -t + .02]], 8), ...bogen([[p.hals * .8, -t + .018], [p.hals, -t * .6], [p.hals, 0]], 6)] : p.form === 'boot' ? bogen([[0, -t], [p.hals * .8, -t], [p.hals, 0]]) : bogen([[0, -t], [p.hals * .62, -t], [p.hals * .97, -t * .55], [p.hals, 0]]);
  const L = p.lang, seite = p.aermel ? [A] : [A, [p.brust - .014, -p.achsel - .07]]; if (p.taille) seite.push([p.taille, -p.tailleY]); if (p.huefte) seite.push([p.huefte, -p.hueftY]); seite.push([p.saum, -L + p.zipfel]);
  const glatt = weich(seite, 10); let arm;
  if (p.aermel > 0) {
    const e = [S[0] + r[0] * p.aermel, S[1] + r[1] * p.aermel], sb = p.aermel < .4 ? .036 : .008, inn = [e[0] - q[0] * p.cuff * 2 - r[0] * sb, e[1] - q[1] * p.cuff * 2 - r[1] * sb], ell = [S[0] + r[0] * p.aermel * .5 + q[0] * (p.bausch || .004), S[1] + r[1] * p.aermel * .5 + q[1] * (p.bausch || .004)], u = [A[0] + r[0] * .05, A[1] + r[1] * .05 - .006];
    const innen = bogen([inn, [lerp(inn[0], u[0], .5) - q[0] * (p.bausch || 0), lerp(inn[1], u[1], .5) - q[1] * (p.bausch || 0)], u], 12), aussen = [...bogen([[p.hals, 0], [lerp(p.hals, S[0], .6), -p.fall * .5], S], 8), ...bogen([S, [S[0] + r[0] * .03 + q[0] * .008, S[1] + r[1] * .03 + q[1] * .008], ell], 8).slice(1), ...bogen([ell, [lerp(ell[0], e[0], .5) + q[0] * .002, lerp(ell[1], e[1], .5) + q[1] * .002], e], 6).slice(1)];
    arm = { e, inn, r, q, S, A }; teile.push({ p: aussen, naht: 1, n: 'schulter' }, { p: [e, inn], naht: 0, n: 'cuff' }, { p: [...innen, ...glatt.slice(0)], naht: 1, n: 'seite' });
  } else teile.push({ p: [[p.hals, 0], S], naht: 1, n: 'schulter' }, { p: bogen([S, [S[0] - .012, A[1] * .55], [S[0] + .0, A[1] - .0], A], 16), naht: 0, n: 'armloch' }, { p: glatt, naht: 1, n: 'seite' });
  const saum = (t = 0) => ({ p: p.zipfel ? bogen([[p.saum, -L + p.zipfel], [p.saum * .8, -L + p.zipfel * .1], [p.saum * .5, -L], [0, -L]], 14) : p.spalt && !t ? [...bogen([[p.saum, -L], [p.saum * .5, -L - p.saumBogen], [p.spalt, -L - p.saumBogen]], 6), [0, -L + p.spalt * 3]] : bogen([[p.saum, -L], [p.saum * .5, -L - p.saumBogen], [0, -L - p.saumBogen]], 8), naht: 0, n: 'saum' });
  const bu = Math.max(p.schulter - .018, .185, p.hals + .06), bf = p.fall * bu / p.schulter, b = o.buegel || { r: .017, z: .02 };
  return { art: 'oberteil', m: p, arm, kontur: ganz([{ p: hals(p.tief), naht: 0, n: 'hals' }, ...teile, saum()]), hinten: ganz([{ p: p.formH === 'v' ? bogen([[0, -p.tiefH], [p.hals * .5, -p.tiefH * .6], [p.hals, 0]]) : bogen([[0, -p.tiefH], [p.hals * .7, -p.tiefH], [p.hals, 0]]), naht: 0, n: 'hals' }, ...teile, saum(1)]), buegel: { ...b, p: [[0, -.012 + b.r * .2], [p.hals, -.016], [lerp(p.hals, bu, .6), -bf * .66 - .015], [bu, -bf - .016]] }, steif: o.steif, dicke: o.dicke, falten: o.falten, klemmen: p.traeger ? [[-(p.hals + p.schulter) / 2, -p.fall / 2], [(p.hals + p.schulter) / 2, -p.fall / 2]] : [.12, .5, .8].flatMap(t => { const x = lerp(p.hals, Math.min(p.schulter, bu + .01), t), y = -p.fall * .92 * t; return [[-x, y], [x, y]]; }) };
}
/** Weiche Kurve durch Punkte (Catmull-Rom) */
export function weich(P, n = 8) { if (P.length < 3) return P; const o = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 1; k <= n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } return o; }

/** Hosen */
export function hose(o) {
  const p = { bund: .2, huefte: .255, hueftY: .2, schritt: .28, knie: .115, knieY: .58, saum: .1, lang: 1.04, lage: .1, ...o }, k = [0, -p.schritt], c = p.lage * p.huefte / .25;
  // Beinmitte wandert leicht nach aussen
  const mk = Math.max(c + .012, p.knie + .014), ms = Math.max(c + .022, p.saum + .018), aussen = weich([[p.bund, 0], [p.huefte, -p.hueftY], ...(p.lang > p.knieY + .1 ? [[mk + p.knie, -p.knieY]] : []), [ms + p.saum, -p.lang]], 10), innen = p.lang > p.knieY + .1 ? weich([[ms - p.saum, -p.lang], [mk - p.knie, -p.knieY], [.012, -p.schritt - .03], k], 10) : bogen([[Math.max(.008, ms - p.saum), -p.lang], [.01, -p.schritt - .04], k], 8);
  const h = [{ p: bogen([[0, -.012], [p.bund * .5, -.01], [p.bund, 0]], 8), naht: 0, n: 'bund' }, { p: aussen, naht: 1, n: 'seite' }, { p: [aussen.at(-1), innen[0]], naht: 0, n: 'saum' }, { p: innen, naht: 1, n: 'innen' }], b = h.map(s => s.n === 'bund' ? { ...s, p: bogen([[0, .008], [p.bund * .5, .004], [p.bund, 0]], 8) } : s);
  return { art: 'hose', m: p, bein: { mk, ms }, kontur: ganz(h), hinten: ganz(b), klemmen: [[-p.bund * .78, 0], [p.bund * .78, 0]], steif: o.steif, dicke: o.dicke, falten: o.falten };
}
/** Röcke */
export function rock(o) {
  const p = { bund: .185, huefte: .245, hueftY: .2, saum: .3, lang: .62, rund: .02, ...o }, s = weich([[p.bund, 0], [p.huefte, -p.hueftY], [p.saum, -p.lang]], 12), h = [{ p: bogen([[0, -.01], [p.bund * .5, -.008], [p.bund, 0]], 8), naht: 0, n: 'bund' }, { p: s, naht: 1, n: 'seite' }, { p: bogen([[p.saum, -p.lang], [p.saum * .5, -p.lang - p.rund], [0, -p.lang - p.rund]], 12), naht: 0, n: 'saum' }];
  return { art: 'rock', m: p, kontur: ganz(h), hinten: ganz(h.map(s => s.n === 'bund' ? { ...s, p: bogen([[0, .006], [p.bund * .5, .003], [p.bund, 0]], 8) } : s)), klemmen: [[-p.bund * .8, 0], [p.bund * .8, 0]], steif: o.steif, dicke: o.dicke, falten: o.falten };
}
