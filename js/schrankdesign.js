// Gestaltung des Schranks: Materialien, Türen, Griffe, Raum, fertige Aufteilungen und Stile. Masse sind übliche Möbelmasse, alle Namen sind eigene.

/** Oberflächen. g: Gruppe, a: Art der Zeichnung, f: Grundton, d: Maserung oder Schatten */
const o = (g, a, name, f, d) => ({ g, a, name, f, d });
export const HOLZ = {
  eiche: o('Holz', 'holz', 'Eiche', '#d2b48e', '#b08d63'), nuss: o('Holz', 'holz', 'Nussbaum', '#6d4630', '#523322'), eichehell: o('Holz', 'holz', 'Eiche, weiss gebeizt', '#e3d6c1', '#c9b797'), birke: o('Holz', 'holz', 'Birke', '#e6cfa6', '#d0b382'), buche: o('Holz', 'holz', 'Buche', '#d9a878', '#c08c5c'), kiefer: o('Holz', 'holz', 'Kiefer', '#e0b878', '#bd8c48'),
  esche: o('Holz', 'holz', 'Esche', '#cfc0a6', '#a8957a'), kirsche: o('Holz', 'holz', 'Kirschbaum', '#a65e3a', '#874626'), teak: o('Holz', 'holz', 'Teak', '#9a6a3c', '#774c26'), mahagoni: o('Holz', 'holz', 'Mahagoni', '#6a2c20', '#4c1c14'), raeucher: o('Holz', 'holz', 'Räuchereiche', '#54443a', '#3b2f28'), wenge: o('Holz', 'holz', 'Wenge', '#3a2a22', '#241915'), eschegrau: o('Holz', 'holz', 'Esche, grau', '#8e8a84', '#716c66'), escheschwarz: o('Holz', 'holz', 'Esche, schwarz', '#302d2c', '#191717'),
  weiss: o('Lack', 'lack', 'Weiss', '#eeebe6', '#d6d1c9'), creme: o('Lack', 'lack', 'Creme', '#ece0c8', '#d4c6ab'), kaschmir: o('Lack', 'lack', 'Kaschmir', '#cfc2b2', '#b6a898'), hellgrau: o('Lack', 'lack', 'Hellgrau', '#c3c4c3', '#a9aaa9'), anthrazit: o('Lack', 'lack', 'Anthrazit', '#4a4c50', '#36383b'), schwarz: o('Lack', 'lack', 'Schwarz', '#2c2a2b', '#1c1a1b'), salbei: o('Lack', 'lack', 'Salbei', '#a3ad95', '#89947b'), tanne: o('Lack', 'lack', 'Tannengrün', '#2f4a3e', '#20352c'), taube: o('Lack', 'lack', 'Taubenblau', '#8ba1b0', '#71889a'), nacht: o('Lack', 'lack', 'Nachtblau', '#26324c', '#1a2338'), puder: o('Lack', 'lack', 'Puderrosa', '#e2c0b9', '#cda59d'), bordeaux: o('Lack', 'lack', 'Bordeaux', '#6a1f31', '#4d1422'), terra: o('Lack', 'lack', 'Terrakotta', '#b9694a', '#9c5238'), senf: o('Lack', 'lack', 'Senfgelb', '#c79a3c', '#a87f2b'),
  beton: o('Besonderes', 'beton', 'Beton', '#a5a39e', '#827f7a'), marmor: o('Besonderes', 'marmor', 'Marmor', '#ece9e4', '#8d8a88'), marmorschwarz: o('Besonderes', 'marmor', 'Marmor, schwarz', '#242326', '#a8a29a'), leinen: o('Besonderes', 'stoff', 'Leinenbezug', '#cfc4b0', '#aa9d86'), rattan: o('Besonderes', 'rattan', 'Rattan', '#cda873', '#8d6a3c'), stahl: o('Besonderes', 'metall', 'Gebürsteter Stahl', '#a9abad', '#85878a'),
};
export const GLANZ = { matt: 'Matt', seide: 'Seidenmatt', hoch: 'Hochglanz' };
export const TUER = { ohne: 'Offen', dreh: 'Drehtüren', schiebe: 'Schiebetüren' };
export const FUELL = { glatt: 'Glatt', rahmen: 'Rahmen', rillen: 'Rillen', lamellen: 'Lamellen', spiegel: 'Spiegel', glas: 'Klarglas', milch: 'Milchglas', rauch: 'Rauchglas' };
export const GRIFF = { stange: 'Stange', knopf: 'Knopf', leiste: 'Griffleiste', leder: 'Lederschlaufe', mulde: 'Griffmulde', ohne: 'Ohne Griff' };
export const METALL = { chrom: { name: 'Chrom', f: '#c9c5bf' }, messing: { name: 'Messing', f: '#c49a4a' }, bronze: { name: 'Bronze', f: '#7d5a3c' }, kupfer: { name: 'Kupfer', f: '#c07850' }, schwarz: { name: 'Schwarz', f: '#2b2a2b' }, weiss: { name: 'Weiss', f: '#e9e7e3' } };
export const FUSS = { sockel: 'Sockel', fuesse: 'Füsse', schwebend: 'An der Wand' };

/** Raum. «app» ist der ruhige Hintergrund in den Farben der App */
const w = (name, f, a = 'putz', d) => ({ name, f, a, d });
export const WAND = {
  app: { name: 'App-Farbe', f: '#efd9d5' }, weiss: w('Weiss', '#f1eee9'), creme: w('Creme', '#ece0cc'), sand: w('Sand', '#d6c5ab'), greige: w('Greige', '#c0b6a9'), grau: w('Grau', '#a9abad'), anthrazit: w('Anthrazit', '#45474b'), salbei: w('Salbei', '#aab59c'), wald: w('Waldgrün', '#34503f'), himmel: w('Hellblau', '#b9ccd8'), nacht: w('Nachtblau', '#27344d'), rose: w('Altrosa', '#cf9f9a'), bordeaux: w('Bordeaux', '#5e1d2e'), terra: w('Terrakotta', '#bd7453'),
  streifen: w('Streifentapete', '#e9e1d4', 'streifen', '#cfc1ab'), ranken: w('Rankentapete', '#dfe3d6', 'ranken', '#7d9078'), kassetten: w('Wandkassetten', '#e6e2da', 'kassetten', '#bdb6aa'), kassettengruen: w('Kassetten, dunkelgrün', '#44584d', 'kassetten', '#2e3f36'), latten: w('Holzlatten', '#b98d5f', 'latten', '#33251a'), ziegel: w('Backstein', '#96604c', 'ziegel', '#b9aa9b'), ziegelweiss: w('Backstein, weiss', '#e6e1d9', 'ziegel', '#c6c0b6'), beton: w('Sichtbeton', '#a9a7a2', 'beton', '#85827d'),
};
export const BODEN = {
  app: { name: 'App-Farbe', f: '#e2c3bd' },   eiche: { name: 'Eichendielen', f: '#c9a577', a: 'dielen', d: '#8f6c42' }, hell: { name: 'Helle Dielen', f: '#e2d3b8', a: 'dielen', d: '#b9a583' }, nuss: { name: 'Nussbaumdielen', f: '#6f4a33', a: 'dielen', d: '#3f281a' }, fisch: { name: 'Fischgrat', f: '#b98c5d', a: 'fisch', d: '#7d5835' }, fischdunkel: { name: 'Fischgrat, dunkel', f: '#5d4434', a: 'fisch', d: '#33231a' },
  beton: { name: 'Beton', f: '#9c9a95', a: 'beton', d: '#7b7873' }, marmor: { name: 'Marmorplatten', f: '#e9e6e1', a: 'platten', d: '#a19d98' }, schach: { name: 'Schachbrett', f: '#ece8e0', a: 'schach', d: '#2f2c2d' }, teppich: { name: 'Teppich, hell', f: '#d8cec0', a: 'stoff', d: '#b9ad9c' }, teppichgrau: { name: 'Teppich, grau', f: '#8b8a8c', a: 'stoff', d: '#6b6a6d' },
};

/** Was ein Fach aufnimmt. n: [üblich, von, bis, Wort] für die einstellbare Anzahl */
export const FACH = {
  stange: { name: 'Kleiderstange', x: 'Langes und Kurzes an Bügeln', orte: ['stange'] }, doppel: { name: 'Zwei Stangen', x: 'Hemden oben, Hosen unten', orte: ['stange'] },
  stangeschub: { name: 'Stange und Schubladen', x: 'Oben hängen, unten verstauen', orte: ['stange', 'schub'], n: [3, 1, 5, 'Schubladen'] }, stangeboden: { name: 'Stange und Tablare', x: 'Oben hängen, unten falten', orte: ['stange', 'boden'], n: [2, 1, 4, 'Tablare'] },
  boden: { name: 'Tablare', x: 'Gefaltetes und Taschen', orte: ['boden'], n: [4, 1, 9, 'Tablare'] }, schub: { name: 'Schubladen', x: 'Wäsche und Kleines', orte: ['schub'], n: [4, 2, 8, 'Schubladen'] }, koerbe: { name: 'Körbe', x: 'Ausziehbare Drahtkörbe', orte: ['schub', 'boden'], n: [4, 2, 6, 'Körbe'] }, schuhe: { name: 'Schuhregal', x: 'Ein Tablar je Schuhreihe', orte: ['schuhe'], n: [6, 2, 11, 'Tablare'] },
};
export const anzahl = m => { const n = FACH[m.typ]?.n; return n ? Math.min(n[2], Math.max(n[1], Number.isInteger(m.n) ? m.n : n[0])) : 0; };
export const MASS = { b: [40, 500], h: [140, 280], t: [30, 80], fach: [25, 150] };

/** Fertige Aufteilungen in üblichen Systemmassen: Elemente 50, 75 und 100 cm, Höhe 201 oder 236 cm, Tiefe 35 oder 60 cm */
const v = (id, name, x, h, t, tuer, m) => ({ id, name, x, h, t, tuer, b: m.reduce((s, [, b]) => s + b, 0), module: m.map(([typ, b, n]) => ({ typ, b, ...(n && { n }) })) });
export const AUFBAU = [
  v('single', 'Single', 'Ein Element für wenig Platz', 201, 60, 'ohne', [['stangeschub', 100, 2]]), v('schmal', 'Schmal und hoch', 'Für Nischen und Flure', 236, 60, 'dreh', [['stangeboden', 50, 2], ['boden', 50, 5]]),
  v('flur', 'Garderobe', 'Geringe Tiefe für den Flur', 201, 35, 'ohne', [['schuhe', 75, 5], ['boden', 50, 4]]), v('basis', 'Basis', 'Hängen und falten, ausgewogen', 236, 60, 'dreh', [['stange', 100], ['boden', 50, 5]]),
  v('klassisch', 'Klassiker', 'Drei Elemente, alles dabei', 236, 60, 'ohne', [['stangeschub', 100, 3], ['boden', 50, 5], ['doppel', 100]]), v('schiebe', 'Schiebetür', 'Braucht keinen Platz zum Öffnen', 236, 66, 'schiebe', [['stangeschub', 100, 3], ['stangeboden', 100, 2]]),
  v('business', 'Business', 'Viel Platz für Hemden und Anzüge', 236, 60, 'dreh', [['doppel', 100], ['stange', 50], ['doppel', 100], ['schuhe', 50, 7]]), v('strick', 'Strick und Denim', 'Viele Tablare für Gefaltetes', 236, 60, 'ohne', [['boden', 75, 6], ['koerbe', 50, 4], ['stangeboden', 75, 2]]),
  v('schuhe', 'Sneaker-Wand', 'Regale für die Sammlung', 236, 35, 'ohne', [['schuhe', 75, 8], ['schuhe', 75, 8], ['schuhe', 75, 8]]), v('paar', 'Für zwei', 'Spiegelbildlich geteilt', 236, 60, 'dreh', [['stangeschub', 100, 3], ['boden', 50, 5], ['boden', 50, 5], ['stangeschub', 100, 3]]),
  v('familie', 'Familie', 'Vier breite Elemente', 236, 60, 'schiebe', [['doppel', 100], ['stangeschub', 100, 4], ['boden', 100, 6], ['koerbe', 100, 4]]), v('ankleide', 'Ankleidezimmer', 'Eine ganze Wand, offen', 236, 60, 'ohne', [['stange', 75], ['stangeschub', 100, 4], ['boden', 75, 5], ['doppel', 100], ['schuhe', 75, 7]]),
];
/** Stile: Farben und Raum mit einem Tipp, Masse und Fächer bleiben */
const s = (id, name, holz, innen, front, glanz, fuell, griff, metall, fuss, wand, boden, licht = false) => ({ id, name, d: { holz, innen, front, glanz, fuell, griff, metall, fuss, wand, boden, licht } });
export const STIL = [
  s('klar', 'Klar', 'eiche', '', '', 'seide', 'glatt', 'stange', 'chrom', 'sockel', 'app', 'app'), s('nordisch', 'Nordisch', 'weiss', 'eichehell', 'eichehell', 'matt', 'glatt', 'leder', 'schwarz', 'fuesse', 'weiss', 'hell'), s('japandi', 'Japandi', 'eichehell', '', 'eichehell', 'matt', 'lamellen', 'ohne', 'schwarz', 'sockel', 'sand', 'hell', true), s('landhaus', 'Landhaus', 'creme', 'eichehell', 'creme', 'matt', 'rahmen', 'knopf', 'messing', 'sockel', 'kassetten', 'eiche'),
  s('boutique', 'Boutique', 'puder', 'kaschmir', 'puder', 'seide', 'rillen', 'stange', 'messing', 'sockel', 'creme', 'marmor', true), s('herren', 'Herrenzimmer', 'raeucher', 'nuss', 'raeucher', 'seide', 'rauch', 'leiste', 'bronze', 'sockel', 'kassettengruen', 'fischdunkel', true), s('loft', 'Loft', 'escheschwarz', 'eiche', 'stahl', 'matt', 'rauch', 'leiste', 'schwarz', 'fuesse', 'ziegel', 'beton'), s('modern', 'Modern', 'weiss', '', 'weiss', 'hoch', 'spiegel', 'ohne', 'chrom', 'schwebend', 'grau', 'beton', true),
  s('natur', 'Natur', 'birke', '', 'rattan', 'matt', 'rahmen', 'knopf', 'messing', 'fuesse', 'salbei', 'hell'), s('abend', 'Abend', 'nacht', 'nuss', 'nacht', 'seide', 'rahmen', 'stange', 'messing', 'sockel', 'nacht', 'fisch', true), s('retro', 'Retro', 'teak', '', 'senf', 'seide', 'glatt', 'knopf', 'bronze', 'fuesse', 'streifen', 'fisch'), s('luxus', 'Marmor und Gold', 'kaschmir', '', 'marmor', 'hoch', 'glatt', 'leiste', 'messing', 'sockel', 'greige', 'schach', true),
];

const HEX = /^#[0-9a-f]{6}$/i, zahl = (v, a, b, s) => Number.isFinite(+v) && v !== null && v !== '' ? Math.min(b, Math.max(a, +v)) : s, aus = (l, k, s) => Object.hasOwn(l, k ?? '') ? k : s, farbe = (l, k, s) => HEX.test(k || '') ? k.toLowerCase() : aus(l, k, s);
/** Aussehen: fehlende oder fremde Angaben werden ersetzt. Alte Schränke kennen nur «holz» */
export const aussehen = s => ({ holz: farbe(HOLZ, s?.holz, 'eiche'), innen: farbe(HOLZ, s?.innen, ''), front: farbe(HOLZ, s?.front, ''), glanz: aus(GLANZ, s?.glanz, 'seide'), tuer: aus(TUER, s?.tuer, 'ohne'), fuell: aus(FUELL, s?.fuell, 'glatt'), griff: aus(GRIFF, s?.griff, 'stange'), metall: aus(METALL, s?.metall, 'chrom'), fuss: aus(FUSS, s?.fuss, 'sockel'), licht: !!s?.licht, wand: farbe(WAND, s?.wand, 'app'), boden: aus(BODEN, s?.boden, 'app') });
/** Ein Schrank aus einer Sicherung oder dem Speicher. Fächer haben ihre Breite in cm, zusammen ergeben sie die Breite des Schranks */
export function pruefSchrank(s, ersatz) {
  const m = (Array.isArray(s?.module) ? s.module : []).filter(m => Object.hasOwn(FACH, m?.typ)).slice(0, 8).map(m => ({ typ: m.typ, b: zahl(m.b, 1, 500, 20), ...(FACH[m.typ].n && Number.isInteger(m.n) && { n: anzahl(m) }) })); if (!m.length) return ersatz;
  return { b: Math.round(zahl(s?.b, ...MASS.b, 300)), h: Math.round(zahl(s?.h, ...MASS.h, 236)), t: Math.round(zahl(s?.t, ...MASS.t, 60)), ...aussehen(s), module: aufteilen(m, Math.round(zahl(s?.b, ...MASS.b, 300))) };
}
/** Verteilt eine Gesamtbreite in ganzen cm auf die Fächer, im bisherigen Verhältnis und mindestens in der kleinsten Breite */
export function aufteilen(module, breite) {
  const min = Math.min(MASS.fach[0], Math.floor(breite / module.length)), sum = module.reduce((s, m) => s + m.b, 0), b = module.map(m => Math.max(min, Math.round(breite * m.b / sum))); let rest = breite - b.reduce((x, y) => x + y, 0);
  while (rest) { const i = rest > 0 ? b.indexOf(Math.min(...b)) : b.indexOf(Math.max(...b)); b[i] += Math.sign(rest); rest -= Math.sign(rest); } return module.map((m, i) => ({ ...m, b: b[i] }));
}
export const materialVon = k => HOLZ[k] || (HEX.test(k || '') ? { g: 'Eigene', a: 'lack', name: 'Eigene Farbe', f: k, d: k } : HOLZ.eiche);
export const wandVon = k => WAND[k] || (HEX.test(k || '') ? { name: 'Eigene Farbe', f: k, a: 'putz' } : WAND.app);

/** Kleine Zeichnung von vorne. wahl: gewähltes Fach, tippen: Fächer als Knöpfe mit dieser Aktion */
export function zeichnung(s, { wahl = -1, tippen = '', marke = [] } = {}) {
  const W = s.b, H = s.h, M = materialVon(s.holz), I = materialVon(s.innen || s.holz), me = (METALL[s.metall] || METALL.chrom).f, sum = s.module.reduce((a, m) => a + m.b, 0), fu = s.fuss === 'sockel' || !s.fuss ? 7 : 12, l = (x1, y1, x2, y2, f = M.f, b = 3) => `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${f}" stroke-width="${b}"/>`; let x = 0, t = '', g = '';
  s.module.forEach((m, i) => {
    const b = W * m.b / sum, a = x + 3, e = x + b - 3, n = anzahl(m), o = 4, u = H - fu - 3, buegel = (y, h) => { let r = l(a, y, e, y, me, 2.5); for (let q = a + 9, k = 0; q < e - 6; q += 11, k++) r += `<path d="M${q.toFixed(1)} ${y + 2}v${(h * (.72 + .28 * ((k * 7 % 5) / 4))).toFixed(1)}" stroke="${['#a9806a', '#6f7f92', '#c9b79f', '#7c4a52', '#8f9a86'][k % 5]}" stroke-width="7" opacity=".75"/>`; return r; }, fach = (y1, y2, k, schub) => { let r = ''; const st = (y2 - y1) / k; for (let j = 0; j < k; j++) r += schub ? `<rect x="${a}" y="${(y1 + j * st + 1.5).toFixed(1)}" width="${(e - a).toFixed(1)}" height="${(st - 3).toFixed(1)}" fill="${M.f}" stroke="${M.d}" stroke-width="1.5"${schub === 2 ? ' fill-opacity=".3" stroke-dasharray="4 3"' : ''}/>` + l((a + e) / 2 - 7, y1 + (j + .4) * st, (a + e) / 2 + 7, y1 + (j + .4) * st, me, 2.5) : j ? l(a, y1 + j * st, e, y1 + j * st) : ''; return r; };
    let c = '';
    if (m.typ === 'stange') c = l(a, o + 30, e, o + 30) + buegel(o + 40, H * .45); else if (m.typ === 'doppel') c = buegel(o + 8, H * .3) + buegel((o + u) / 2 + 4, H * .32);
    else if (m.typ === 'stangeschub') { const y = u - n * 20; c = buegel(o + 10, (y - o) * .6) + l(a, y, e, y) + fach(y, u, n, 1); } else if (m.typ === 'stangeboden') { const y = u - n * 32; c = buegel(o + 10, (y - o) * .6) + l(a, y, e, y) + fach(y, u, n); }
    else if (m.typ === 'schub') { const y = u - n * 20; c = l(a, y, e, y) + fach(y, u, n, 1) + fach(o, y, Math.max(1, Math.round((y - o) / 45))); } else if (m.typ === 'koerbe') { const y = u - n * 24; c = l(a, y, e, y) + fach(y, u, n, 2) + fach(o, y, Math.max(1, Math.round((y - o) / 45))); } else c = fach(o, u, n + 1);
    t += c + (i ? l(x, 2, x, H - fu) : ''); if (i === wahl) t += `<rect x="${x + 2}" y="2" width="${b - 4}" height="${H - fu - 4}" fill="var(--rot)" fill-opacity=".2" stroke="var(--rot)" stroke-width="5"/>`; if (marke[i]) t += `<circle cx="${x + b / 2}" cy="${H * .5}" r="17" fill="var(--rot)"/><text x="${x + b / 2}" y="${H * .5 + 7}" text-anchor="middle" font-size="20" font-weight="650" fill="var(--aufrot)" stroke="none">${marke[i]}</text>`;
    if (tippen) g += `<rect x="${x}" y="0" width="${b}" height="${H}" fill="transparent" stroke="none" data-act="${tippen}" data-id="${i}" role="button" tabindex="0" aria-label="Fach ${i + 1}, ${FACH[m.typ].name}"/>`; x += b;
  });
  const beine = s.fuss === 'fuesse' ? l(8, H - fu, 6, H, me, 4) + l(W - 8, H - fu, W - 6, H, me, 4) : s.fuss === 'schwebend' ? '' : `<rect x="3" y="${H - fu}" width="${W - 6}" height="${fu}" fill="${M.d}" stroke="none"/>`;
  return `<svg class="zeichnung" viewBox="-3 -3 ${W + 6} ${H + 6}" preserveAspectRatio="xMidYMax meet"${tippen ? '' : ' aria-hidden="true"'}><rect x="0" y="0" width="${W}" height="${H - fu}" fill="${I.f}" fill-opacity=".45" stroke="${M.f}" stroke-width="5"/>${t}${beine}${g}</svg>`;
}
