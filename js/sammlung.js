// Die Objekt-Datenbank: jede Zeile ist eine Vorlage. Neue Vorlage = neue Zeile, danach `node tools/vorlagen-bauen.mjs <id>`.
import { ZUBEHOER } from './sammlung-zubehoer.js'; import { business } from './sammlung-business.js'; import { mehr } from './sammlung-mehr.js';
export const LISTE = ({ top, bein, rockbau, recht }) => {
  const V = {}, neu = (kat, typ, bau) => (id, name, stoff, farbe, p, x = {}) => { V[id] = { name, typ, kat, stoff, farbe, bau, p, ...x }; };
  const DICK = { steif: 4e-6, dicke: .012, buegel: { r: .018, z: .03 } }, JA = { steif: 6e-6, dicke: .009, buegel: { r: .018, z: .026 } };

  // T-Shirts und Tops
  const T = neu('T-Shirts und Tops', 'tshirt', top), KURZ = { schulter: .22, brust: .265, saum: .262, lang: .7, aermel: .2, cuff: .088, winkel: 50, tief: .095, hals: .088, hs: { t: 'buendchen', b: .018 } };
  T('tshirt', 'T-Shirt, Rundhals', 'jersey', '#f3f1ec', KURZ);
  T('tshirtv', 'T-Shirt, V-Ausschnitt', 'jersey', '#8d9196', { ...KURZ, form: 'v', tief: .15, hs: { t: 'buendchen', b: .013 } });
  T('tshirtweit', 'T-Shirt, weit geschnitten', 'jerseydick', '#d9cfbf', { ...KURZ, schulter: .27, fall: .06, brust: .31, saum: .3, lang: .74, aermel: .2, cuff: .108, achsel: .27, winkel: 46, hs: { t: 'buendchen', b: .024 } });
  T('tshirttasche', 'T-Shirt mit Brusttasche', 'jerseydick', '#3d4a3f', { ...KURZ, taschen: [{ art: 'auf', x: .1, y: -.2, b: .1, h: .115, seiten: [1], form: 'spitz' }] });
  T('tshirtdruck', 'T-Shirt mit Aufdruck', 'jersey', '#1f2023', { ...KURZ, druck: {} }, { farbe2: '#e9e2d2' });
  T('longsleeve', 'Langarmshirt', 'jersey', '#e8e4da', { ...KURZ, aermel: .6, cuff: .05, winkel: 63, manschette: .03, manschettenstoff: 'rippstrick' });
  T('henley', 'Henley-Shirt', 'waffel', '#c8bda8', { ...KURZ, aermel: .6, cuff: .05, winkel: 63, manschette: .05, manschettenstoff: 'rippstrick', leiste: { b: .028, bis: .13, n: 3, von: .02 }, hs: { t: 'buendchen', b: .015 } });
  T('polo', 'Poloshirt', 'pique', '#1f3a5f', { ...KURZ, tief: .075, leiste: { b: .032, bis: .14, n: 3, von: .02 }, manschette: .022, manschettenstoff: 'rippstrick', kragenknopf: 0, hs: { t: 'hemd', steg: .018, fall: .042, spitze: .022, offen: .012 } });
  T('pololang', 'Langarm-Polo', 'feinstrick', '#4a3b32', { ...KURZ, tief: .075, aermel: .6, cuff: .05, winkel: 63, bund: .05, manschette: .05, manschettenstoff: 'rippstrick', leiste: { b: .032, bis: .14, n: 3, von: .02 }, kragenknopf: 0, hs: { t: 'hemd', steg: .018, fall: .046, spitze: .026, offen: .012 } });
  T('raglan', 'Raglanshirt, zweifarbig', 'jersey', '#efece4', { ...KURZ, aermel: .48, cuff: .062, winkel: 60, raglan: 1, hs: { t: 'buendchen', b: .018, ton: 'kontrast' } }, { farbe2: '#23385c' });
  T('crop', 'Kurzes Shirt', 'jersey', '#d8a7a0', { ...KURZ, schulter: .195, brust: .235, saum: .225, lang: .46, aermel: .15, cuff: .078, tief: .08 });
  T('tanktop', 'Tanktop', 'rippstrick', '#f4f2ee', { schulter: .15, hals: .092, tief: .16, tiefH: .07, fall: .022, achsel: .2, brust: .235, saum: .24, lang: .68, aermel: 0, hs: { t: 'paspel' } });
  T('muskelshirt', 'Ärmelloses Shirt', 'jersey', '#2c2d31', { ...KURZ, aermel: 0, schulter: .2, achsel: .24 });
  T('traegertop', 'Trägertop', 'satin', '#d9c3a5', { schulter: .1, hals: .092, tief: .19, tiefH: .2, fall: .004, achsel: .2, brust: .225, saum: .25, lang: .6, aermel: 0, form: 'v', traeger: 1, steif: 4e-5 });
  T('neckholder', 'Top mit Stehkragen, ärmellos', 'feinstrick', '#1d1d20', { ...KURZ, aermel: 0, schulter: .16, hals: .08, tief: .06, achsel: .2, brust: .215, saum: .215, lang: .58, hs: { t: 'steh', h: .05, stoff: 'rippstrick' } });
  T('sporttop', 'Sportshirt', 'sportstoff', '#2f6f8f', { ...KURZ, raglan: 1, hs: { t: 'buendchen', b: .012, stoff: 'stretch' } });
  T('bodyshirt', 'Rippshirt, eng', 'rippstrick', '#6d5a4c', { ...KURZ, schulter: .185, brust: .215, saum: .21, taille: .195, tailleY: .4, lang: .6, aermel: .56, cuff: .042, winkel: 64, tief: .07 });
  T('wasserfall', 'Shirt mit Wasserfallkragen', 'viskose', '#5b2f3f', { ...KURZ, schulter: .2, brust: .245, saum: .25, tief: .13, aermel: .3, cuff: .075, winkel: 56, hs: { t: 'schal', h: .06 } });

  // Hemden und Blusen
  const H = neu('Hemden und Blusen', 'hemd', top), HEMD = { schulter: .228, brust: .28, achsel: .245, saum: .275, lang: .78, zipfel: .065, aermel: .62, cuff: .056, winkel: 63, hals: .078, tief: .062, tiefH: .012, leiste: { n: 7 }, manschette: .062, passe: .035, hs: { t: 'hemd' }, saumb: .008, kappnaht: 1 };
  H('hemd', 'Businesshemd', 'popeline', '#f7f6f3', HEMD);
  H('oxfordhemd', 'Oxfordhemd mit Brusttasche', 'oxford', '#a9c3de', { ...HEMD, taschen: [{ art: 'auf', x: .105, y: -.19, b: .115, h: .135, seiten: [1], form: 'spitz' }] });
  H('flanellhemd', 'Flanellhemd mit zwei Taschen', 'flanell', '#a63a34', { ...HEMD, brust: .295, saum: .29, taschen: [{ art: 'auf', x: .115, y: -.2, b: .125, h: .14, form: 'spitz' }, { art: 'patte', x: .115, y: -.19, b: .13, h: .05, knopf: 1 }] }, { muster: 'karo', farbe2: '#2a2530' });
  H('jeanshemd', 'Jeanshemd', 'denimhell', '#6d8fb3', { ...HEMD, passeV: 1, passe: .06, knopfmetall: '#d9d4c6', leiste: { n: 7, metall: '#d9d4c6' }, taschen: [{ art: 'auf', x: .11, y: -.21, b: .125, h: .13, form: 'spitz' }, { art: 'patte', x: .11, y: -.2, b: .13, h: .048, knopf: 1, metall: '#d9d4c6' }], faden: '#d8b27a' });
  H('leinenhemd', 'Leinenhemd', 'leinen', '#e3d8c2', { ...HEMD, brust: .295, saum: .29 });
  H('stehkragenhemd', 'Hemd mit Stehkragen', 'leinen', '#f2efe6', { ...HEMD, hs: { t: 'steh', h: .032, offen: .008 } });
  H('kurzarmhemd', 'Kurzarmhemd', 'popeline', '#8fb0a0', { ...HEMD, aermel: .23, cuff: .1, winkel: 50, manschette: 0, zipfel: 0, lang: .74 });
  H('hawaiihemd', 'Hemd mit Reverskragen, kurzarm', 'viskose', '#1f4b4a', { ...HEMD, brust: .3, saum: .3, aermel: .24, cuff: .112, winkel: 48, manschette: 0, zipfel: 0, lang: .73, form: 'v', tief: .15, leiste: { n: 5, von: .03 }, hs: null, revers: { b: .05, y: -.075, schal: 0, ohneLoch: 1, fall: .045 } }, { farbe2: '#e8b98a', muster: 'tropen' });
  H('ueberhemd', 'Überhemd', 'cord', '#6b4f35', { ...HEMD, brust: .3, saum: .295, zipfel: .03, taschen: [{ art: 'auf', x: .115, y: -.22, b: .135, h: .15, form: 'spitz' }, { art: 'patte', x: .115, y: -.21, b: .14, h: .055, knopf: 1, farbe: 'dunkel' }], leiste: { n: 6, r: .008, farbe: 'dunkel', b: .036 }, steif: 6e-6 });
  H('bluse', 'Bluse', 'viskose', '#f0e4dc', { ...HEMD, schulter: .195, brust: .245, saum: .255, lang: .68, zipfel: .03, aermel: .58, cuff: .046, steif: 4e-5, hs: { t: 'hemd', fall: .04, spitze: .034 } });
  H('schluppenbluse', 'Schluppenbluse', 'satin', '#c9a7a0', { ...HEMD, schulter: .195, brust: .245, saum: .255, lang: .66, zipfel: 0, aermel: .58, cuff: .042, bausch: .03, puff: 1, steif: 5e-5, hs: { t: 'steh', h: .034 }, gurt: null, schluppe: 1, leiste: { n: 6, verdeckt: 0 } });
  H('puffbluse', 'Bluse mit Puffärmeln', 'popeline', '#fbfaf6', { ...HEMD, schulter: .19, brust: .24, saum: .25, lang: .62, zipfel: 0, aermel: .34, cuff: .06, bausch: .055, winkel: 54, puff: 1, manschette: .03, leiste: { n: 6 }, hs: { t: 'bubi' }, kragenknopf: 0 });
  H('tunika', 'Tunika', 'leinen', '#d9e2dc', { ...HEMD, schulter: .21, brust: .28, saum: .33, lang: .88, zipfel: 0, aermel: .5, cuff: .085, manschette: 0, form: 'v', tief: .16, leiste: null, hs: { t: 'paspel' }, falten: { ab: -.25, bis: -.88, n: 3, eng: .85 } });
  H('wickelbluse', 'Wickelbluse', 'viskose', '#7b2c3a', { ...HEMD, schulter: .195, brust: .245, taille: .205, tailleY: .4, saum: .27, lang: .62, zipfel: 0, aermel: .5, cuff: .06, manschette: 0, form: 'v', tief: .2, leiste: null, hs: { t: 'paspel' }, gurt: { y: .4, h: .03, schleife: 1 } });

  // Pullover und Strick
  const P = neu('Pullover und Strick', 'pullover', top), PULLI = { schulter: .235, brust: .285, achsel: .25, saum: .265, lang: .68, aermel: .62, cuff: .052, winkel: 62, tief: .085, hals: .088, bund: .06, manschette: .06, manschettenstoff: 'rippstrick', hs: { t: 'buendchen', b: .024 }, dicke: .01, steif: 8e-6, buegel: { r: .018, z: .024 } };
  P('pullover', 'Feinstrickpullover, Rundhals', 'feinstrick', '#2f4f42', PULLI);
  P('pulloverv', 'Feinstrickpullover, V-Ausschnitt', 'feinstrick', '#7a7d84', { ...PULLI, form: 'v', tief: .19, hs: { t: 'buendchen', b: .02 } });
  P('grobstrick', 'Grobstrickpullover', 'grobstrick', '#e6dcc8', { ...PULLI, schulter: .255, brust: .31, saum: .28, achsel: .27, cuff: .06, hs: { t: 'buendchen', b: .03 }, dicke: .014, steif: 4e-6 });
  P('zopfpullover', 'Zopfpullover', 'zopf', '#efe7d6', { ...PULLI, schulter: .245, brust: .3, hs: { t: 'buendchen', b: .03 }, dicke: .014, steif: 4e-6 });
  P('rollkragen', 'Rollkragenpullover', 'feinstrick', '#1f2024', { ...PULLI, tief: .05, hals: .08, hs: { t: 'rolle' } });
  P('rollkragengrob', 'Rollkragen, grob gestrickt', 'grobstrick', '#a3835f', { ...PULLI, schulter: .255, brust: .31, tief: .05, hals: .085, hs: { t: 'rolle', h: .1, stoff: 'rippstrick' }, dicke: .014, steif: 4e-6 });
  P('troyer', 'Troyer mit Reissverschluss', 'rippstrick', '#22304a', { ...PULLI, tief: .06, zip: { bis: .2 }, hs: { t: 'steh', h: .07, stoff: 'rippstrick', offen: .004 } });
  P('norweger', 'Norwegerpullover', 'feinstrick', '#2a3550', { ...PULLI, schulter: .25, brust: .3 }, { muster: 'norweger', farbe2: '#f0eadc' });
  P('pullunder', 'Pullunder', 'zopf', '#c8b48e', { ...PULLI, schulter: .205, aermel: 0, manschette: 0, form: 'v', tief: .2, brust: .265, lang: .62, hs: { t: 'buendchen', b: .022 } });
  P('cardigan', 'Strickjacke mit Knöpfen', 'feinstrick', '#8b8c90', { ...PULLI, form: 'v', tief: .25, leiste: { b: .034, n: 5, von: .012, r: .0078, farbe: 'dunkel', d: .003 }, hs: { t: 'buendchen', b: .02 }, taschen: [{ art: 'paspel', x: .13, y: -.5, b: .12, w: 0 }] });
  P('grobcardigan', 'Grobstrickjacke', 'grobstrick', '#b7a68c', { ...PULLI, schulter: .26, brust: .32, saum: .3, lang: .74, form: 'v', tief: .3, leiste: { b: .05, n: 4, von: .015, r: .011, farbe: '#5a4230', d: .004 }, hs: { t: 'buendchen', b: .03 }, taschen: [{ art: 'auf', x: .15, y: -.47, b: .14, h: .15, d: .004, saum: 0 }], dicke: .014, steif: 4e-6 });
  P('langcardigan', 'Langer Cardigan', 'feinstrick', '#c9beb0', { ...PULLI, form: 'v', tief: .36, lang: 1.02, brust: .28, saum: .29, bund: .04, leiste: { b: .04, n: 4, von: .02, r: .008, farbe: 'dunkel', d: .003, unten: .7 }, hs: { t: 'buendchen', b: .02 }, taschen: [{ art: 'auf', x: .15, y: -.62, b: .14, h: .16, saum: 0 }] });
  P('mohairpullover', 'Mohairpullover', 'mohair', '#c98fa0', { ...PULLI, schulter: .26, brust: .31, tief: .1, bausch: .02 });
  P('sweatshirt', 'Sweatshirt', 'melange', '#a9abae', { ...PULLI, hs: { t: 'buendchen', b: .022 }, bund: .065 });
  P('hoodie', 'Kapuzenpullover', 'sweat', '#2b2f3a', { ...PULLI, schulter: .25, brust: .3, saum: .27, tief: .1, hals: .092, bund: .065, hs: { t: 'kapuze' }, kordel: true, kaenguru: 1, steif: 5e-6, dicke: .012 });
  P('zipphoodie', 'Kapuzenjacke mit Reissverschluss', 'melange', '#5a5d63', { ...PULLI, schulter: .25, brust: .3, saum: .27, tief: .1, hals: .092, bund: .065, hs: { t: 'kapuze' }, kordel: true, zip: { durch: 1 }, taschen: [{ art: 'schub', x: .095, y: -.42, b: .12, h: .16 }], steif: 5e-6, dicke: .012 });
  P('fleecejacke', 'Fleecejacke', 'fleece', '#48604f', { ...PULLI, schulter: .245, brust: .3, saum: .285, bund: 0, manschette: .02, manschettenstoff: 'nylon', tief: .06, zip: { durch: 1 }, hs: { t: 'steh', h: .065, offen: .003 }, taschen: [{ art: 'zip', x: .11, y: -.23, b: .13, seiten: [1], w: 1.57 }, { art: 'zip', x: .15, y: -.5, b: .15, w: 1.35 }], dicke: .012 });
  P('twinset', 'Kurzer Bouclé-Pullover', 'boucle', '#d9c9c4', { ...PULLI, schulter: .21, brust: .26, saum: .25, lang: .52, aermel: .5, cuff: .066, bund: 0, manschette: 0, hs: { t: 'paspel' }, dicke: .012 });

  // Blazer und Anzug
  const B = neu('Blazer und Anzug', 'blazer', top), BLZ = { ...JA, schulter: .235, fall: .045, brust: .285, achsel: .25, taille: .262, tailleY: .43, saum: .29, lang: .75, aermel: .63, cuff: .068, winkel: 66, form: 'v', hals: .088, tief: .36, tiefH: .012, buegel: { r: .019, z: .034 }, saum_: 0, saumb: .03, revers: {}, kante: { rund: 1, knoepfe: [[0, -.385], [0, -.49]] }, aermelknoepfe: 4, taschen: [{ art: 'patte', x: .15, y: -.51, b: .145, h: .052 }, { art: 'paspel', x: .125, y: -.225, b: .1, seiten: [1] }] };
  B('blazer', 'Blazer, zwei Knöpfe', 'anzug', '#25304a', BLZ);
  B('blazer1', 'Blazer, ein Knopf', 'anzug', '#1c1c20', { ...BLZ, schulter: .21, brust: .255, taille: .225, saum: .265, lang: .7, tief: .42, kante: { rund: 1, knoepfe: [[0, -.44]] }, aermel: .6, cuff: .06 });
  B('zweireiher', 'Zweireiher', 'anzug', '#3a3f4c', { ...BLZ, tief: .33, revers: { spitz: 1, b: .09 }, kante: { x: .075, knoepfe: [[.048, -.39], [-.048, -.39], [.048, -.49], [-.048, -.49], [.062, -.29], [-.062, -.29]] } });
  B('tweedsakko', 'Tweedsakko', 'tweed', '#7c6a50', { ...BLZ, taschen: [{ art: 'patte', x: .15, y: -.51, b: .15, h: .055 }, { art: 'auf', x: .15, y: -.51, b: .15, h: .18, form: 'rund', saum: 0 }, { art: 'paspel', x: .125, y: -.225, b: .1, seiten: [1] }], kante: { rund: 1, knoepfe: [[0, -.385], [0, -.49]], farbe: '#4a2f1d' } });
  B('smoking', 'Smoking mit Schalkragen', 'anzug', '#141416', { ...BLZ, tief: .42, revers: { schal: 1, stoff: 'satin', b: .075 }, kante: { rund: 1, knoepfe: [[0, -.445]], farbe: '#0d0d0f' }, taschen: [{ art: 'paspel', x: .15, y: -.52, b: .15, w: 0 }, { art: 'paspel', x: .125, y: -.225, b: .1, seiten: [1] }] });
  B('leinensakko', 'Leinensakko', 'leinen', '#cbb894', { ...BLZ, taschen: [{ art: 'auf', x: .15, y: -.5, b: .16, h: .19, form: 'rund' }, { art: 'auf', x: .125, y: -.22, b: .1, h: .11, seiten: [1], form: 'rund' }], kante: { rund: 1, knoepfe: [[0, -.385], [0, -.49]], farbe: '#6a4c30' } });
  B('boucleblazer', 'Kragenlose Bouclé-Jacke', 'boucle', '#e7ddd3', { ...BLZ, schulter: .2, brust: .25, taille: null, saum: .25, lang: .56, aermel: .56, cuff: .062, form: 'rund', tief: .1, revers: null, hs: { t: 'paspel', ton: 'kontrast', b: .007 }, aermelknoepfe: 0, kante: null, leiste: { b: .02, ton: 'kontrast', zu: 1, d: .003 }, taschen: [{ art: 'auf', x: .11, y: -.25, b: .11, h: .1, saum: 0, d: .004 }, { art: 'auf', x: .115, y: -.4, b: .12, h: .11, saum: 0, d: .004 }] }, { farbe2: '#20242e' });
  B('gilet', 'Anzugweste', 'anzug', '#4a4d55', { ...BLZ, schulter: .165, aermel: 0, brust: .25, taille: .232, tailleY: .4, saum: .245, lang: .56, tief: .26, revers: null, aermelknoepfe: 0, kante: null, leiste: { b: .03, n: 5, von: .02, unten: .53, r: .0068, farbe: 'dunkel' }, taschen: [{ art: 'paspel', x: .12, y: -.42, b: .11, w: -.12 }, { art: 'paspel', x: .11, y: -.24, b: .09, seiten: [1] }] });

  // Jacken
  const J = neu('Jacken', 'jacke', top), JK = { ...JA, schulter: .24, brust: .295, achsel: .255, saum: .28, lang: .66, aermel: .62, cuff: .062, winkel: 63, hals: .088, tief: .07, tiefH: .012 };
  J('jeansjacke', 'Jeansjacke', 'denimhell', '#5b7ca3', { ...JK, lang: .62, saum: .265, passe: .1, passeV: 1, saumb: .04, saum: .262, manschette: .055, knopfmetall: '#b98a4e', leiste: { b: .042, n: 6, r: .0085, metall: '#b98a4e', d: .003 }, hs: { t: 'hemd', steg: .02, fall: .058, spitze: .024, offen: .016 }, kragenknopf: 0, taschen: [{ art: 'auf', x: .125, y: -.235, b: .115, h: .13, form: 'spitz', saum: 0 }, { art: 'patte', x: .125, y: -.225, b: .12, h: .05, knopf: 1, metall: '#b98a4e', r: .0078 }], faden: '#cf9447', wasch: [{ p: [.13, -.42], r: .13, sx: .7, t: .35 }, { p: [-.13, -.42], r: .13, sx: .7, t: .35 }, { seite: 1, p: [0, -.35], r: .2, t: .25 }] });
  J('bikerjacke', 'Bikerjacke', 'leder', '#1a1a1c', { ...JK, lang: .6, saum: .265, form: 'v', tief: .17, zip: { x: .0, x2: .075, farbe: '#d8d5cf' }, revers: { b: .085, y: -.06, ohneLoch: 1 }, taschen: [{ art: 'zip', x: .15, y: -.44, b: .14, w: 1.0, farbe: '#d8d5cf' }, { art: 'zip', x: .15, y: -.26, b: .11, w: .5, seiten: [-1], farbe: '#d8d5cf' }], schulterklappe: 1, gurt: { y: .575, h: .04, schnalle: 1 }, saumb: .045 });
  J('lederjacke', 'Lederjacke, schlicht', 'leder', '#4a2e20', { ...JK, lang: .64, zip: { farbe: '#b9a06a' }, hs: { t: 'steh', h: .042, offen: .004 }, manschette: .045, taschen: [{ art: 'zip', x: .15, y: -.45, b: .15, w: 1.2, farbe: '#b9a06a' }, { art: 'zip', x: .13, y: -.22, b: .11, w: .1, seiten: [1], farbe: '#b9a06a' }], saumb: .04 });
  J('bomber', 'Bomberjacke', 'nylon', '#4b5238', { ...JK, brust: .31, saum: .285, bausch: .015, puff: 1, bund: .065, manschette: .065, manschettenstoff: 'rippstrick', zip: {}, hs: { t: 'steh', h: .045, stoff: 'rippstrick', offen: .003 }, taschen: [{ art: 'schub', x: .12, y: -.41, b: .1, h: .15 }], dicke: .013 });
  J('collegejacke', 'Collegejacke', 'mantelwolle', '#1f2f52', { ...JK, bund: .065, manschette: .065, manschettenstoff: 'rippstrick', leiste: { b: .03, n: 6, metall: '#e2ded4', r: .0085, d: .003 }, hs: { t: 'steh', h: .045, stoff: 'rippstrick' }, taschen: [{ art: 'schub', x: .12, y: -.41, b: .1, h: .15, ton: 'kontrast' }] }, { farbe2: '#e9e1d0' });
  J('daunenjacke', 'Daunenjacke', 'daune', '#23262e', { ...JK, ...DICK, brust: .32, saum: .305, cuff: .072, lang: .68, steppung: { h: .078, d: .02 }, zip: {}, hs: { t: 'steh', h: .075, offen: .003 }, taschen: [{ art: 'zip', x: .17, y: -.47, b: .16, w: 1.4 }], dicke: .016 });
  J('daunenleicht', 'Leichte Steppjacke', 'daune', '#3c4f5e', { ...JK, steppung: { h: .042, d: .009 }, zip: {}, hs: { t: 'steh', h: .05, offen: .003 }, taschen: [{ art: 'zip', x: .16, y: -.46, b: .15, w: 1.4 }] });
  J('daunenweste', 'Steppweste', 'daune', '#7a3b2a', { ...JK, ...DICK, schulter: .215, aermel: 0, brust: .31, saum: .3, steppung: { h: .078, d: .019 }, zip: {}, hs: { t: 'steh', h: .07, offen: .003 } });
  J('steppjacke', 'Rautensteppjacke', 'nylon', '#4c5a3c', { ...JK, brust: .305, saum: .31, lang: .74, steppung: { h: .07, d: .0065, raute: 1 }, leiste: { b: .035, n: 6, metall: '#a58a5a', r: .0085, d: .004 }, hs: { t: 'hemd', steg: .012, fall: .05, spitze: .014, offen: .016 }, kragenknopf: 0, taschen: [{ art: 'auf', x: .155, y: -.46, b: .17, h: .18, d: .004 }, { art: 'patte', x: .155, y: -.45, b: .175, h: .06, knopf: 1, metall: '#a58a5a' }] });
  J('windjacke', 'Windjacke mit Kapuze', 'nylon', '#e0a63a', { ...JK, brust: .305, saum: .3, lang: .7, zip: {}, hs: { t: 'kapuze', gr: .8 }, kordel: true, tunnel: .66, taschen: [{ art: 'zip', x: .15, y: -.46, b: .15, w: 1.35 }], steif: 2e-5 });
  J('regenjacke', 'Regenjacke', 'gummi', '#d9b325', { ...JK, ...DICK, brust: .315, saum: .325, lang: .8, leiste: { b: .05, n: 5, metall: '#8f8f8c', r: .008, d: .004 }, hs: { t: 'kapuze', gr: .9 }, kordel: '#f3efe6', taschen: [{ art: 'patte', x: .16, y: -.52, b: .18, h: .06 }] });
  J('softshell', 'Softshelljacke', 'sportstoff', '#33506b', { ...JK, zip: {}, hs: { t: 'steh', h: .06, offen: .003 }, taschen: [{ art: 'zip', x: .15, y: -.45, b: .16, w: 1.45 }, { art: 'zip', x: .12, y: -.24, b: .12, w: 1.57, seiten: [1] }], raglan: 1 });
  J('fieldjacket', 'Feldjacke', 'canvas', '#5a5a3e', { ...JK, brust: .305, saum: .31, lang: .78, leiste: { b: .05, n: 5, r: .009, farbe: 'dunkel', d: .003 }, hs: { t: 'hemd', steg: .018, fall: .06, spitze: .02, offen: .016 }, kragenknopf: 0, schulterklappe: 1, tunnel: .45, taschen: [{ art: 'auf', x: .13, y: -.23, b: .14, h: .15, d: .003, wulst: .003 }, { art: 'patte', x: .13, y: -.22, b: .145, h: .055, knopf: 1, farbe: 'dunkel' }, { art: 'auf', x: .155, y: -.54, b: .18, h: .19, d: .003, wulst: .004 }, { art: 'patte', x: .155, y: -.53, b: .185, h: .06, knopf: 1, farbe: 'dunkel' }] });
  J('harrington', 'Harrington-Jacke', 'gabardine', '#c5b190', { ...JK, bund: .055, manschette: .05, manschettenstoff: 'rippstrick', zip: {}, hs: { t: 'steh', h: .045, offen: .004 }, raglan: 1, taschen: [{ art: 'schub', x: .12, y: -.4, b: .1, h: .15 }] });
  J('teddyjacke', 'Teddyjacke', 'teddy', '#d8c6a8', { ...JK, ...DICK, schulter: .25, brust: .315, saum: .305, cuff: .075, zip: {}, hs: { t: 'steh', h: .075, offen: .003 }, taschen: [{ art: 'schub', x: .13, y: -.42, b: .1, h: .15 }], dicke: .02 });
  J('shearling', 'Lammfelljacke', 'wildleder', '#8a5c38', { ...JK, ...DICK, brust: .31, zip: { farbe: '#b9a06a' }, form: 'v', tief: .16, revers: { b: .085, y: -.055, stoff: 'teddy', ton: '#efe3cd', ohneLoch: 1, fall: .07 }, manschette: .05, manschettenstoff: 'teddy', bundton: '#efe3cd', bund: .05, bundstoff: 'teddy', taschen: [{ art: 'schub', x: .12, y: -.42, b: .1, h: .15 }] });
  J('arbeitsjacke', 'Arbeitsjacke', 'canvas', '#2f4668', { ...JK, brust: .3, saum: .3, lang: .74, leiste: { b: .036, n: 5, r: .009, farbe: '#d8cfbc', d: .002 }, hs: { t: 'hemd', steg: .012, fall: .055, spitze: .016, offen: .014 }, kragenknopf: 0, taschen: [{ art: 'auf', x: .15, y: -.47, b: .17, h: .19, form: 'rund' }, { art: 'auf', x: .125, y: -.21, b: .12, h: .13, seiten: [1], form: 'rund' }] });
  J('trainingsjacke', 'Trainingsjacke', 'stretch', '#1d2b4d', { ...JK, brust: .285, saum: .27, bund: .05, manschette: .05, manschettenstoff: 'rippstrick', zip: { farbe: '#e9e6df' }, hs: { t: 'steh', h: .055, offen: .003, stoff: 'rippstrick' }, raglan: 1, streif: [{ y: -.27, h: .022, ton: 'kontrast' }, { y: -.31, h: .022, ton: 'kontrast' }], taschen: [{ art: 'zip', x: .14, y: -.46, b: .14, w: 1.35 }] }, { farbe2: '#f2eee4' });

  // Mäntel
  const M = neu('Mäntel', 'mantel', top), MT = { ...DICK, schulter: .245, fall: .05, brust: .305, achsel: .265, saum: .335, lang: 1.08, aermel: .64, cuff: .076, winkel: 67, form: 'v', hals: .092, tief: .32, tiefH: .012, saumb: .04, revers: { b: .09, fall: .065 }, buegel: { r: .02, z: .038 } };
  M('mantel', 'Wollmantel, einreihig', 'mantelwolle', '#b98a55', { ...MT, kante: { knoepfe: [[0, -.35], [0, -.49], [0, -.63]], r: .012 }, taschen: [{ art: 'patte', x: .165, y: -.6, b: .17, h: .06 }, { art: 'paspel', x: .135, y: -.24, b: .11, seiten: [1] }], aermelknoepfe: 3 });
  M('mantelzweireihig', 'Wollmantel, zweireihig', 'mantelwolle', '#2a2d36', { ...MT, revers: { b: .1, spitz: 1, fall: .065 }, kante: { x: .085, knoepfe: [[.055, -.36], [-.055, -.36], [.055, -.49], [-.055, -.49], [.055, -.62], [-.055, -.62]], r: .013 }, taschen: [{ art: 'patte', x: .17, y: -.6, b: .17, h: .06 }] });
  M('trenchcoat', 'Trenchcoat', 'gabardine', '#c3a77c', { ...MT, steif: 6e-6, dicke: .01, revers: { b: .09, fall: .065 }, saum: .36, kante: { x: .085, knoepfe: [[.058, -.35], [-.058, -.35], [.058, -.62], [-.058, -.62], [.058, -.48], [-.058, -.48]], r: .0115, farbe: '#4b3524' }, gurt: { y: .55, h: .045, schnalle: 1 }, schulterklappe: 1, riegel: 1, taschen: [{ art: 'paspel', x: .19, y: -.68, b: .18, w: 1.25 }] });
  M('wickelmantel', 'Wickelmantel mit Gürtel', 'kaschmir', '#d3b48c', { ...MT, revers: { schal: 1, b: .1 }, tief: .4, gurt: { y: .5, h: .055, schleife: 1 }, kante: { x: .06, knoepfe: [] }, taschen: [{ art: 'auf', x: .185, y: -.63, b: .18, h: .2, d: .004, saum: 0 }] });
  M('dufflecoat', 'Dufflecoat', 'mantelwolle', '#8c7348', { ...MT, form: 'rund', tief: .09, revers: null, lang: .92, saum: .325, hs: { t: 'kapuze' }, leiste: { b: .05, n: 4, von: .06, r: .011, farbe: '#5b3b22', d: .004, unten: .62 }, taschen: [{ art: 'auf', x: .165, y: -.56, b: .18, h: .2, d: .004 }, { art: 'patte', x: .165, y: -.55, b: .185, h: .06 }] });
  M('parka', 'Parka', 'canvas', '#4f5540', { ...MT, form: 'rund', tief: .08, revers: null, lang: .92, saum: .32, hs: { t: 'kapuze' }, zip: {}, tunnel: .5, taschen: [{ art: 'auf', x: .165, y: -.6, b: .18, h: .2, d: .004, wulst: .004 }, { art: 'patte', x: .165, y: -.59, b: .185, h: .06, knopf: 1, metall: '#6a665c' }], schulterklappe: 1 });
  M('daunenmantel', 'Daunenmantel', 'daune', '#1e2024', { ...MT, form: 'rund', tief: .07, revers: null, lang: 1.05, saum: .34, brust: .32, steppung: { h: .09, d: .022 }, zip: {}, hs: { t: 'steh', h: .085, offen: .003 }, taschen: [{ art: 'zip', x: .19, y: -.62, b: .17, w: 1.45 }], dicke: .018 });
  M('teddymantel', 'Teddymantel', 'teddy', '#c9a878', { ...MT, schulter: .26, brust: .33, saum: .345, cuff: .09, lang: 1.0, revers: { b: .11, fall: .075, ohneLoch: 1 }, kante: { x: .05, knoepfe: [[0, -.36], [0, -.52]], r: .015, farbe: '#5a3f28' }, taschen: [{ art: 'schub', x: .16, y: -.6, b: .08, h: .18 }], dicke: .02 });
  M('tweedmantel', 'Fischgratmantel', 'fischgrat', '#4d4a48', { ...MT, kante: { knoepfe: [[0, -.35], [0, -.49], [0, -.63]], r: .012 }, taschen: [{ art: 'patte', x: .165, y: -.6, b: .17, h: .06 }], aermelknoepfe: 3 });
  M('cape', 'Cape', 'mantelwolle', '#6e2433', { ...MT, form: 'rund', tief: .08, revers: null, schulter: .25, aermel: 0, brust: .42, achsel: .3, saum: .5, lang: .82, hs: { t: 'steh', h: .055, offen: .01 }, leiste: { b: .04, n: 4, r: .014, farbe: 'dunkel', d: .004 }, falten: { ab: -.2, bis: -.82, n: 3, eng: .7 } });
  M('regenmantel', 'Regenmantel', 'lack', '#17324a', { ...MT, form: 'rund', tief: .07, revers: null, lang: 1.02, hs: { t: 'hemd', steg: .015, fall: .065, spitze: .02, offen: .016 }, kragenknopf: 0, leiste: { b: .05, n: 6, metall: '#9a9894', r: .0085, d: .004 }, taschen: [{ art: 'patte', x: .17, y: -.6, b: .18, h: .06 }] });

  // Kleider
  const K = neu('Kleider', 'kleid', top), KL = { schulter: .185, hals: .095, brust: .225, achsel: .205, taille: .185, tailleY: .4, saum: .36, lang: .98, tief: .12, steif: 9e-6, dicke: .005, naht: .4, saumb: .015, falten: { ab: -.42, bis: -.98, n: 4, eng: .72 }, wellen: { ab: .4, n: 7, d: .022 } };
  K('kleid', 'Sommerkleid, tailliert', 'viskose', '#2b3a63', { ...KL, schulter: .15, aermel: 0, form: 'v', tief: .17, hs: { t: 'paspel' } });
  K('etuikleid', 'Etuikleid', 'gabardine', '#1d1d21', { ...KL, aermel: 0, schulter: .175, form: 'boot', tief: .06, saum: .215, huefte: .238, hueftY: .6, taille: .195, falten: null, wellen: null, steif: 1.5e-5, prinzess: 1, hs: { t: 'paspel' }, naht: null });
  K('hemdkleid', 'Hemdblusenkleid', 'popeline', '#9db4c8', { ...KL, schulter: .205, brust: .255, taille: .24, saum: .33, lang: 1.05, aermel: .55, cuff: .052, winkel: 65, tief: .062, hals: .08, leiste: { n: 10 }, manschette: .055, hs: { t: 'hemd' }, naht: null, gurt: { y: .43, h: .035, schleife: 1 }, falten: { ab: -.45, bis: -1.05, n: 3, eng: .72 } });
  K('wickelkleid', 'Wickelkleid', 'viskose', '#7a2f45', { ...KL, form: 'v', tief: .22, aermel: .4, cuff: .068, winkel: 60, gurt: { y: .41, h: .035, schleife: 1 }, hs: { t: 'paspel' } });
  K('maxikleid', 'Maxikleid', 'viskose', '#d9826a', { ...KL, schulter: .1, hals: .088, fall: .004, traeger: 1, aermel: 0, form: 'v', tief: .16, tiefH: .16, lang: 1.32, saum: .44, falten: { ab: -.42, bis: -1.32, n: 4, eng: .72 }, wellen: { ab: .42, n: 9, d: .026 } });
  K('slipdress', 'Slipkleid', 'satin', '#c6b38f', { ...KL, schulter: .095, hals: .088, fall: .004, traeger: 1, aermel: 0, form: 'v', tief: .19, tiefH: .22, brust: .215, taille: .2, saum: .27, lang: 1.12, naht: null, falten: null, wellen: { ab: .45, n: 4, d: .012 } });
  K('strickkleid', 'Strickkleid', 'rippstrick', '#8f7a68', { ...KL, schulter: .2, brust: .225, taille: .205, huefte: .235, hueftY: .6, saum: .215, aermel: .58, cuff: .046, winkel: 65, tief: .05, hals: .08, naht: null, wellen: null, falten: null, hs: { t: 'rolle', h: .08 }, bund: .04, manschette: .05, manschettenstoff: 'rippstrick', dicke: .009 });
  K('tshirtkleid', 'T-Shirt-Kleid', 'jerseydick', '#4d5561', { ...KL, schulter: .225, brust: .265, taille: null, saum: .285, lang: .92, aermel: .2, cuff: .092, winkel: 50, tief: .09, naht: null, wellen: null, falten: null, hs: { t: 'buendchen' } });
  K('tuellkleid', 'Festkleid mit weitem Rock', 'chiffon', '#e3b7bd', { ...KL, schulter: .14, aermel: 0, form: 'herz', tief: .15, saum: .5, lang: 1.05, wellen: { ab: .4, n: 17, d: .03 }, gurt: { y: .4, h: .03, ton: 'dunkel', stoff: 'satin' } });
  K('abendkleid', 'Abendkleid, bodenlang', 'satin', '#1c4a45', { ...KL, schulter: .13, hals: .1, aermel: 0, form: 'v', tief: .24, lang: 1.42, saum: .4, huefte: .24, hueftY: .6, wellen: { ab: .5, n: 7, d: .026 } });
  K('paillettenkleid', 'Paillettenkleid', 'pailletten', '#2a2a30', { ...KL, schulter: .19, aermel: .5, cuff: .055, winkel: 64, form: 'boot', tief: .055, saum: .22, huefte: .235, hueftY: .58, lang: .84, naht: null, wellen: null, falten: null });
  K('spitzenkleid', 'Spitzenkleid', 'spitze', '#f1ebe0', { ...KL, aermel: .3, cuff: .07, winkel: 56, form: 'boot', tief: .06, saum: .33 });
  K('volantkleid', 'Kleid mit Volants', 'viskose', '#f0ece2', { ...KL, aermel: .22, cuff: .085, winkel: 50, puff: 1, bausch: .03, form: 'v', tief: .16, saum: .4, volant: [.62, .8], lang: .98 });
  K('jeanskleid', 'Latzkleid aus Denim', 'denimhell', '#4f6f98', { ...KL, schulter: .14, hals: .085, aermel: 0, form: 'eckig', tief: .13, tiefH: .06, achsel: .24, saum: .3, lang: .92, steif: 5e-6, wellen: { ab: .42, n: 5, d: .01 }, taschen: [{ art: 'auf', x: 0, y: -.2, b: .15, h: .13, seiten: [1] }, { art: 'auf', x: .13, y: -.5, b: .13, h: .15 }], faden: '#cf9447' });
  K('babydoll', 'Hängerchen', 'popeline', '#e9d9c4', { ...KL, taille: null, tailleY: .28, brust: .235, saum: .39, lang: .84, aermel: .3, cuff: .062, bausch: .05, winkel: 54, puff: 1, naht: .27, kraus: 3, tief: .08, hs: { t: 'bubi' }, wellen: { ab: .27, n: 11, d: .02 } });

  // Hosen
  const Ho = neu('Hosen', 'hose', bein);
  Ho('chino', 'Chino', 'chino', '#cdb48c', {});
  Ho('chinoschmal', 'Chino, schmal', 'chino', '#3b4250', { knie: .098, saum: .082 });
  Ho('anzughose', 'Anzughose mit Bügelfalte', 'anzug', '#6f7076', { falte: 1, bundfalte: 1, knie: .118, saum: .1, ohneSchlaufen: 0 });
  Ho('weitehose', 'Weite Hose', 'viskose', '#2c2d33', { huefte: .26, knie: .15, saum: .15, lage: .115, falte: 1, bundfalte: 1, lang: 1.08, schritt: .3, bundh: .05 });
  Ho('palazzo', 'Palazzohose', 'viskose', '#7d8c7a', { huefte: .27, knie: .185, saum: .215, lage: .14, lang: 1.06, schritt: .31, gummi: 1, tasche: 'naht', bundh: .045 });
  Ho('culotte', 'Culotte', 'gabardine', '#6e4a3a', { huefte: .26, knie: .16, saum: .185, lage: .13, lang: .78, knieY: .5, schritt: .3, falte: 1 });
  Ho('cargohose', 'Cargohose', 'canvas', '#5c5f45', { huefte: .27, knie: .135, saum: .11, lage: .115, cargo: 1, potasche: 'auf' });
  Ho('cordhose', 'Cordhose', 'cord', '#7a5836', { knie: .118, saum: .105, tasche: 'jeans', potasche: 'auf' });
  Ho('leinenhose', 'Leinenhose', 'leinen', '#e6dcc8', { huefte: .265, knie: .135, saum: .125, lage: .11, gummi: 1, kordel: true });
  Ho('jogginghose', 'Jogginghose', 'melange', '#8e9095', { huefte: .26, knie: .12, saum: .07, gummi: 1, kordel: '#f2efe8', beinbund: 1, tasche: 'naht', bundh: .045 });
  Ho('trackpants', 'Trainingshose mit Streifen', 'stretch', '#1c2233', { huefte: .255, knie: .118, saum: .095, gummi: 1, kordel: '#f2efe8', galon: { b: .026 }, tasche: 'naht' }, { farbe2: '#f3f0e8' });
  Ho('leggings', 'Leggings', 'stretch', '#17181b', { bund: .165, huefte: .2, knie: .072, saum: .052, lage: .078, lang: .94, schritt: .25, gummi: 1, tasche: 0, bundh: .06 });
  Ho('lederhose', 'Lederhose, schmal', 'leder', '#18181a', { knie: .095, saum: .08, tasche: 'jeans' });
  Ho('smokinghose', 'Smokinghose', 'anzug', '#131316', { falte: 1, galon: { b: .018, stoff: 'satin', ton: 'dunkel' } });
  Ho('schlaghose', 'Schlaghose', 'gabardine', '#3a2f3d', { knie: .092, saum: .15, lang: 1.1 });
  Ho('karottenhose', 'Karottenhose', 'gabardine', '#a0563c', { huefte: .275, knie: .128, saum: .082, bundfalte: 1, lang: .98, bundh: .05 });
  Ho('skihose', 'Skihose', 'nylon', '#2f4a6b', { huefte: .275, knie: .145, saum: .13, lage: .12, bundh: .05, dicke: .013 });
  Ho('pyjamahose', 'Pyjamahose', 'flanell', '#33486a', { huefte: .27, knie: .15, saum: .145, lage: .118, gummi: 1, kordel: 'haupt', tasche: 0 }, { muster: 'karo', farbe2: '#b23a3a' });

  // Jeans
  const Je = neu('Jeans', 'jeans', bein), JE = { jeans: 1, potasche: 'auf', steif: 6e-6 };
  Je('jeans', 'Jeans, gerade', 'denim', '#2d3b57', { ...JE, wasch: .35 });
  Je('jeansslim', 'Jeans, schmal', 'denim', '#1d2233', { ...JE, knie: .092, saum: .078, wasch: .15 });
  Je('jeanshell', 'Jeans, hell gewaschen', 'denimhell', '#7f9cbd', { ...JE, knie: .118, saum: .102, wasch: .8 });
  Je('jeansweit', 'Jeans, weit', 'denimhell', '#5f7fa6', { ...JE, huefte: .27, knie: .15, saum: .145, lage: .118, wasch: .6 });
  Je('mom', 'Mom-Jeans', 'denimhell', '#8fabc8', { ...JE, bund: .18, huefte: .262, schritt: .31, knie: .122, saum: .09, lang: 1.0, wasch: .6 });
  Je('bootcut', 'Bootcut-Jeans', 'denim', '#33466b', { ...JE, knie: .095, saum: .128, lang: 1.08, wasch: .5 });
  Je('zerrissen', 'Jeans, zerrissen', 'denimhell', '#8aa6c4', { ...JE, knie: .1, saum: .082, wasch: .8, loch: [[-.56, .055], [-.36, .034], [-.6, .038]] });
  Je('umschlagjeans', 'Jeans mit Umschlag', 'denim', '#273249', { ...JE, lang: .98, umschlag: .042, wasch: .2 });
  Je('schwarzejeans', 'Schwarze Jeans', 'chino', '#1b1b1d', { ...JE, knie: .1, saum: .085, faden: '#3a3a3d' });
  Je('weissejeans', 'Weisse Jeans', 'chino', '#f2efe8', { ...JE, knie: .11, saum: .1, faden: '#d8d2c4' });

  // Shorts
  const Sh = neu('Shorts', 'shorts', bein), SH = { lang: .5, saum: .145, schritt: .27, lage: .118, huefte: .26 };
  Sh('shorts', 'Chinoshorts', 'chino', '#dcd3bf', SH);
  Sh('jeansshorts', 'Jeansshorts', 'denimhell', '#7d9cc0', { ...SH, lang: .42, jeans: 1, potasche: 'auf', umschlag: .03, wasch: .6 });
  Sh('leinenshorts', 'Leinenshorts', 'leinen', '#d6cbb2', { ...SH, gummi: 1, kordel: true });
  Sh('cargoshorts', 'Cargoshorts', 'canvas', '#75734f', { ...SH, lang: .56, cargo: 1, potasche: 'auf' });
  Sh('sportshorts', 'Sportshorts', 'nylon', '#23407a', { ...SH, lang: .42, gummi: 1, kordel: '#f2efe8', galon: { b: .024 }, tasche: 'naht' });
  Sh('badeshorts', 'Badeshorts', 'nylon', '#2f8f8a', { ...SH, lang: .4, gummi: 1, kordel: '#f2efe8' }, { muster: 'tropen', farbe2: '#f0c987' });
  Sh('radlerhose', 'Radlerhose', 'stretch', '#1b1c20', { bund: .165, huefte: .2, lang: .46, saum: .09, lage: .09, schritt: .25, gummi: 1, tasche: 0, bundh: .06 });
  Sh('bermuda', 'Bermuda mit Bügelfalte', 'gabardine', '#4a5a4a', { ...SH, lang: .6, falte: 1 });

  // Röcke
  const Ro = neu('Röcke', 'rock', rockbau);
  Ro('faltenrock', 'Plisseerock', 'viskose', '#8a5a78', { saum: .34, lang: .72, plissee: { per: .034, d: .0065 }, steif: 1.2e-5, falten: { ab: -.1, bis: -.72, n: 2, eng: .86 }, bundh: .035 });
  Ro('bleistiftrock', 'Bleistiftrock', 'gabardine', '#26272c', { saum: .212, huefte: .24, lang: .64, schlitz: { seite: 1, h: .16 } });
  Ro('tellerrock', 'Tellerrock', 'viskose', '#a43c44', { huefte: .255, saum: .44, lang: .64, rund: .05, steif: 7e-6, wellen: { ab: .05, n: 7, d: .03 } });
  Ro('arock', 'A-Linien-Rock', 'gabardine', '#8c7a5c', { saum: .3, lang: .56 });
  Ro('jeansrock', 'Jeansrock', 'denimhell', '#5d7ea8', { saum: .255, lang: .42, jeans: 1, wasch: .7, bundh: .038 });
  Ro('jeansrockknopf', 'Jeansrock mit Knopfleiste', 'denim', '#3a4d73', { saum: .28, lang: .5, jeans: 1, leiste: { metall: '#b98a4e', n: 6 }, wasch: .4 });
  Ro('minirock', 'Minirock', 'feincord', '#6d3b2c', { saum: .262, lang: .38 });
  Ro('maxirock', 'Maxirock', 'viskose', '#3f5a4e', { huefte: .26, saum: .44, lang: 1.0, gummi: 1, falten: { ab: -.05, bis: -1.0, n: 5, eng: .7 }, wellen: { ab: .05, n: 9, d: .024 }, steif: 8e-6 });
  Ro('stufenrock', 'Stufenrock', 'popeline', '#efe6d6', { huefte: .26, saum: .42, lang: .86, gummi: 1, stufen: [.3, .58], wellen: { ab: .03, n: 13, d: .02 }, steif: 9e-6 });
  Ro('wickelrock', 'Wickelrock', 'leinen', '#7a8a6d', { saum: .31, lang: .76, wickel: 1, falten: { ab: -.1, bis: -.76, n: 2, eng: .84 } });
  Ro('satinrock', 'Satinrock, midi', 'satin', '#b9a27c', { huefte: .245, saum: .32, lang: .8, falten: { ab: -.15, bis: -.8, n: 3, eng: .76 }, wellen: { ab: .15, n: 5, d: .016 }, steif: 1.5e-5 });
  Ro('kariertrock', 'Kiltrock', 'flanell', '#7a1f2a', { saum: .3, lang: .48, plissee: { per: .05, d: .006 }, bundh: .04 }, { muster: 'schotten', farbe2: '#1f3a33' });
  Ro('tuellrock', 'Tüllrock', 'chiffon', '#e6c7cf', { huefte: .27, saum: .46, lang: .62, gummi: 1, wellen: { ab: .0, n: 17, d: .026 }, steif: 6e-6 });
  Ro('lederrock', 'Lederrock', 'leder', '#1c1a1b', { saum: .235, lang: .5 });
  business({ T, H, P, B, J, M, K, Ho, Ro, KURZ, HEMD, PULLI, BLZ, JK, MT, KL, DICK }); mehr(V);
  return { ...V, ...ZUBEHOER };
};
