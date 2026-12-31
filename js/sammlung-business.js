// Business, Business Casual und Smart Casual: Kleider. Eigene Schnitte, keine Marken. netz: nutzt den gerechneten Faltenwurf eines Schnitts mit gleichem Umriss.
export function business({ T, H, P, B, J, M, K, Ho, Ro, KURZ, HEMD, PULLI, BLZ, JK, MT, KL, DICK }) {
  const nk = (y, x = 0) => ({ rund: 1, knoepfe: y.map(v => [x, v]) }), patte = { art: 'patte', x: .15, y: -.51, b: .145, h: .052 }, brust = { art: 'paspel', x: .125, y: -.225, b: .1, seiten: [1] }, auf = [{ art: 'auf', x: .15, y: -.5, b: .16, h: .19, form: 'rund', saum: 0 }, { art: 'auf', x: .125, y: -.215, b: .1, h: .11, seiten: [1], form: 'rund' }];
  const doppel = (x, ys, o = {}) => ({ x: .075, knoepfe: ys.flatMap(y => [[x, y], [-x, y]]), ...o });

  // Hemden und Blusen
  const SLIM = { ...HEMD, schulter: .218, brust: .262, taille: .238, tailleY: .43, saum: .255, cuff: .052 }, HAI = { t: 'hemd', steg: .034, fall: .046, spitze: .018, offen: .02 }, DAME = { ...HEMD, schulter: .195, brust: .242, taille: .212, tailleY: .4, saum: .25, lang: .68, zipfel: .04, aermel: .58, cuff: .046, passe: 0, hs: { t: 'hemd', fall: .04, spitze: .03 } };
  H('hemdslim', 'Businesshemd, tailliert', 'popeline', '#c3d5ea', SLIM);
  H('hemdhai', 'Businesshemd mit Haifischkragen', 'popeline', '#f8f7f5', { ...HEMD, hs: HAI }, { netz: 'hemd' });
  H('hemdumschlag', 'Hemd mit Umschlagmanschetten', 'popeline', '#eef2f7', { ...SLIM, hs: HAI, manschette: .078, knopfmetall: '#cfccc6' }, { netz: 'hemdslim' });
  H('hemdverdeckt', 'Hemd mit verdeckter Knopfleiste', 'popeline', '#26282e', { ...SLIM, leiste: { zu: 1, b: .036 } }, { netz: 'hemdslim' });
  H('hemdstreifen', 'Businesshemd, feine Streifen', 'popeline', '#f6f5f2', { ...SLIM, hs: HAI }, { netz: 'hemdslim', muster: 'laengs', farbe2: '#7d9cc4' });
  H('hemdnadel', 'Businesshemd, Nadelstreifen', 'popeline', '#a9c0dc', HEMD, { netz: 'hemd', muster: 'nadel', farbe2: '#f7f6f3' });
  H('hemdkontrast', 'Hemd mit weissem Kragen', 'popeline', '#8fb0d4', { ...HEMD, hs: { ...HAI, ton: '#f8f7f4' }, manschettenton: '#f8f7f4' }, { netz: 'hemd' });
  H('hemdvichy', 'Vichyhemd', 'popeline', '#f5f4f0', { ...SLIM, tippen: 1 }, { netz: 'hemdslim', muster: 'vichy', farbe2: '#4b6fa3' });
  H('hemdfeinkaro', 'Hemd, Glencheck', 'popeline', '#eef0f2', HEMD, { netz: 'hemd', muster: 'glencheck', farbe2: '#8d9bb0' });
  H('buttondown', 'Button-down-Hemd', 'oxford', '#f3f2ee', { ...HEMD, tippen: 1, taschen: [{ art: 'auf', x: .105, y: -.19, b: .115, h: .135, seiten: [1], form: 'spitz' }] }, { netz: 'hemd' });
  H('buttondownstreif', 'Button-down-Hemd, gestreift', 'oxford', '#f4f3ef', { ...HEMD, tippen: 1 }, { netz: 'hemd', muster: 'laengs', farbe2: '#8a4a55' });
  H('smokinghemd', 'Smokinghemd mit Biesen', 'popeline', '#fbfaf8', { ...HEMD, hs: HAI, biesen: 1, manschette: .078, knopfmetall: '#26262a', leiste: { n: 6, farbe: '#17171a', r: .0062 } }, { netz: 'hemd' });
  H('twillhemd', 'Twillhemd', 'chino', '#3d4d63', HEMD, { netz: 'hemd' });
  H('chambrayhemd', 'Chambrayhemd', 'denimhell', '#8aa5c4', SLIM, { netz: 'hemdslim' });
  H('cordhemd', 'Feincordhemd', 'feincord', '#7b5b3c', { ...HEMD, tippen: 1, taschen: [{ art: 'auf', x: .105, y: -.19, b: .115, h: .135, seiten: [1], form: 'spitz' }] }, { netz: 'hemd' });
  H('seersuckerhemd', 'Seersuckerhemd, kurzarm', 'seersucker', '#f3f2ee', { ...HEMD, aermel: .23, cuff: .1, winkel: 50, manschette: 0, zipfel: 0, lang: .74 }, { netz: 'kurzarmhemd', muster: 'laengs', farbe2: '#89a9cc' });
  H('leinenkurz', 'Leinenhemd, kurzarm', 'leinen', '#c9d3c4', { ...HEMD, aermel: .23, cuff: .1, winkel: 50, manschette: 0, zipfel: 0, lang: .74, taschen: [{ art: 'auf', x: .105, y: -.19, b: .115, h: .135, seiten: [1] }] }, { netz: 'kurzarmhemd' });
  H('businessbluse', 'Businessbluse, tailliert', 'popeline', '#f8f7f4', DAME);
  H('seidenbluse', 'Seidenbluse, verdeckte Knöpfe', 'satin', '#ece2d2', { ...DAME, taille: null, brust: .25, saum: .262, zipfel: .03, steif: 5e-5, leiste: { zu: 1, b: .03 } });
  H('blusevauschnitt', 'Bluse mit V-Ausschnitt', 'viskose', '#2c3a55', { ...DAME, taille: null, brust: .25, saum: .262, form: 'v', tief: .17, leiste: null, hs: { t: 'paspel' }, zipfel: .02 });

  // Polos
  const POLO = { ...KURZ, tief: .075, leiste: { b: .032, bis: .14, n: 3, von: .02 }, manschette: .022, manschettenstoff: 'rippstrick', kragenknopf: 0, hs: { t: 'hemd', steg: .018, fall: .042, spitze: .022, offen: .012 } }, LANG = { ...POLO, aermel: .6, cuff: .05, winkel: 63, manschette: .04 };
  T('poloslim', 'Poloshirt, schmal', 'pique', '#f4f3ef', { ...POLO, schulter: .21, brust: .25, saum: .245, lang: .69 });
  T('polokontrast', 'Poloshirt mit Kontrastkragen', 'pique', '#22304f', { ...POLO, bundton: '#f1ede4', hs: { ...POLO.hs, ton: '#f1ede4' } }, { netz: 'polo' });
  T('polotasche', 'Poloshirt mit Brusttasche', 'jerseydick', '#6b7a5e', { ...POLO, taschen: [{ art: 'auf', x: .1, y: -.2, b: .1, h: .115, seiten: [1] }] }, { netz: 'polo' });
  T('polostreifen', 'Poloshirt, gestreift', 'pique', '#eceae2', POLO, { netz: 'polo', muster: 'breton', farbe2: '#2b3f66' });
  T('polozip', 'Poloshirt mit Reissverschluss', 'pique', '#33363c', { ...POLO, leiste: null, zip: { bis: .14, farbe: '#a9a7a2' } }, { netz: 'polo' });
  T('pololangpique', 'Langarm-Polo aus Piqué', 'pique', '#1f3a34', LANG);
  T('polostrick', 'Strickpolo, kurzarm', 'feinstrick', '#c7b497', { ...POLO, bund: .05, saum: .25, manschette: .035 });
  T('polooffen', 'Strickpolo mit offenem Kragen', 'feinstrick', '#6d2f38', { ...POLO, bund: .05, saum: .25, manschette: .035, form: 'v', tief: .15, leiste: null, hs: { t: 'hemd', steg: 0, fall: .055, spitze: .03, offen: .004 } });
  T('polodame', 'Poloshirt, tailliert', 'pique', '#c9b6c4', { ...POLO, schulter: .18, brust: .222, taille: .2, tailleY: .38, saum: .225, lang: .6, aermel: .2, cuff: .078 });
  T('tshirtfein', 'T-Shirt aus feinem Strick', 'feinstrick', '#2b3140', { ...KURZ, bund: .035, manschette: .025, manschettenstoff: 'rippstrick', saum: .255 });

  // Strick
  const FEIN = { ...PULLI, schulter: .222, brust: .265, saum: .25, cuff: .048 };
  P('merinorund', 'Merinopullover, schmal', 'feinstrick', '#59616e', FEIN);
  P('merinov', 'Merinopullover, V-Ausschnitt', 'feinstrick', '#26304a', { ...FEIN, form: 'v', tief: .18, hs: { t: 'buendchen', b: .018 } });
  P('halfzip', 'Pullover mit kurzem Reissverschluss', 'feinstrick', '#39465c', { ...FEIN, tief: .06, zip: { bis: .17, farbe: '#b5b2ab' }, hs: { t: 'steh', h: .06, stoff: 'rippstrick', offen: .004 } });
  P('kaschmirpullover', 'Kaschmirpullover', 'kaschmir', '#b89b78', PULLI, { netz: 'pullover' });
  P('pullunderfein', 'Pullunder, fein gestrickt', 'feinstrick', '#2d3548', { ...FEIN, schulter: .195, aermel: 0, manschette: 0, form: 'v', tief: .2, lang: .62, hs: { t: 'buendchen', b: .018 } });
  P('strickweste', 'Strickweste mit Knöpfen', 'feinstrick', '#6c6f76', { ...FEIN, schulter: .195, aermel: 0, manschette: 0, form: 'v', tief: .24, lang: .62, leiste: { b: .03, n: 5, von: .012, r: .0072, farbe: 'dunkel', d: .003 }, hs: { t: 'buendchen', b: .018 }, taschen: [{ art: 'paspel', x: .12, y: -.45, b: .1, w: 0 }] });
  P('schalcardigan', 'Strickjacke mit Schalkragen', 'rippstrick', '#3a3f4b', { ...PULLI, form: 'v', tief: .3, revers: { schal: 1, b: .05, stoff: 'rippstrick' }, hs: null, leiste: { b: .038, n: 4, von: .015, r: .0092, farbe: '#4a3324', d: .003 }, taschen: [{ art: 'auf', x: .14, y: -.46, b: .13, h: .14, d: .003, saum: 0 }] });
  P('strickblazer', 'Strickblazer', 'feinstrick', '#2a3042', { ...PULLI, form: 'v', tief: .33, bund: 0, lang: .7, manschette: .03, revers: { b: .07 }, hs: null, kante: nk([-.36, -.47]), taschen: auf });
  P('polopullover', 'Pullover mit Polokragen', 'feinstrick', '#8a4b34', { ...FEIN, tief: .075, leiste: { b: .032, bis: .13, n: 3, von: .02 }, kragenknopf: 0, hs: { t: 'hemd', steg: .018, fall: .05, spitze: .028, offen: .012 } });

  // Sakkos und Westen
  const SLB = { ...BLZ, schulter: .225, brust: .27, taille: .242, saum: .272, lang: .72, cuff: .062 }, DSL = { ...BLZ, schulter: .205, brust: .248, taille: .215, tailleY: .4, saum: .262, lang: .68, aermel: .59, cuff: .058, tief: .34 };
  B('sakkoslim', 'Sakko, schmal geschnitten', 'anzug', '#4d5663', SLB);
  B('sakkodrei', 'Sakko, drei Knöpfe', 'wollmeliert', '#5e6066', { ...BLZ, tief: .28, kante: nk([-.31, -.4, -.49]), revers: { b: .066 } });
  B('sakkonadel', 'Sakko mit Nadelstreifen', 'anzug', '#20283c', { ...BLZ, revers: { spitz: 1, b: .085 } }, { netz: 'blazer', muster: 'nadel', farbe2: '#aab3c6' });
  B('sakkoglencheck', 'Sakko mit Glencheck', 'anzug', '#b9bbbd', BLZ, { netz: 'blazer', muster: 'glencheck', farbe2: '#4a4e57' });
  B('fischgratsakko', 'Fischgratsakko', 'fischgrat', '#6f6457', { ...BLZ, taschen: [patte, brust], kante: { ...nk([-.385, -.49]), farbe: '#4a2f1d' } }, { netz: 'blazer' });
  B('goldknopfblazer', 'Blazer mit Goldknöpfen', 'panama', '#1f2b48', { ...BLZ, taschen: auf, kante: { ...nk([-.385, -.49]), metall: '#c9a560' } }, { netz: 'blazer' });
  B('zweireihergold', 'Zweireiher mit Goldknöpfen', 'panama', '#22304d', { ...BLZ, tief: .33, revers: { spitz: 1, b: .09 }, kante: doppel(.05, [-.39, -.49], { metall: '#c9a560' }) }, { netz: 'zweireiher' });
  B('hopsacksakko', 'Unstrukturiertes Sakko', 'panama', '#6d7f99', { ...SLB, taschen: auf, kante: { ...nk([-.385, -.48]), farbe: '#4a3324' }, aermelknoepfe: 3 }, { netz: 'sakkoslim' });
  B('cordsakko', 'Cordsakko', 'feincord', '#7b5737', { ...BLZ, taschen: auf, patches: '#4a3021', kante: { ...nk([-.385, -.49]), farbe: '#3b2517' } }, { netz: 'blazer' });
  B('samtsakko', 'Samtsakko', 'samt', '#1f3b34', { ...BLZ, tief: .42, revers: { schal: 1, stoff: 'satin', b: .075, ton: '#101312' }, kante: { ...nk([-.445]), farbe: '#101312' }, taschen: [{ art: 'paspel', x: .15, y: -.52, b: .15, w: 0 }, brust] }, { netz: 'smoking' });
  B('dinnerjacket', 'Weisses Dinnerjacket', 'anzug', '#f1ece0', { ...BLZ, tief: .42, revers: { schal: 1, b: .075 }, kante: { ...nk([-.445]), farbe: '#17171a' }, taschen: [{ art: 'paspel', x: .15, y: -.52, b: .15, w: 0 }, brust] }, { netz: 'smoking' });
  B('jerseysakko', 'Jerseysakko', 'melange', '#3c4048', { ...SLB, taschen: auf, aermelknoepfe: 0 }, { netz: 'sakkoslim' });
  B('seersuckersakko', 'Seersuckersakko', 'seersucker', '#eef0f0', { ...SLB, taschen: auf, kante: { ...nk([-.385, -.48]), farbe: '#8a6a48' } }, { netz: 'sakkoslim', muster: 'laengs', farbe2: '#8ea8c8' });
  B('damenblazer', 'Damenblazer, tailliert', 'anzug', '#1f2024', { ...DSL, kante: nk([-.365, -.45]) });
  B('longblazer', 'Langer Blazer', 'gabardine', '#a89478', { ...DSL, taille: .235, brust: .26, saum: .285, lang: .84, tief: .4, kante: { ...nk([-.43]), farbe: '#5b432e' }, taschen: [{ ...patte, y: -.55 }] });
  B('spitzblazer', 'Damenblazer, zweireihig', 'anzug', '#ece6da', { ...DSL, brust: .255, taille: .228, saum: .27, lang: .74, tief: .33, revers: { spitz: 1, b: .085 }, kante: doppel(.048, [-.37, -.47], { farbe: '#b99a62' }) });
  const WE = { ...BLZ, schulter: .165, aermel: 0, brust: .25, taille: .232, tailleY: .4, saum: .245, lang: .56, tief: .26, revers: null, aermelknoepfe: 0, kante: null, leiste: { b: .03, n: 5, von: .02, unten: .53, r: .0068, farbe: 'dunkel' }, taschen: [{ art: 'paspel', x: .12, y: -.42, b: .11, w: -.12 }, { art: 'paspel', x: .11, y: -.24, b: .09, seiten: [1] }] };
  B('westezweireihig', 'Weste, zweireihig', 'anzug', '#39404f', { ...WE, revers: { b: .05, schal: 1 }, leiste: null, kante: { x: .055, knoepfe: [-.29, -.37, -.45].flatMap(y => [[.04, y], [-.04, y]]), r: .0068 } }, { netz: 'gilet' });
  B('tweedweste', 'Tweedweste', 'tweed', '#6f6047', { ...WE, leiste: { ...WE.leiste, farbe: '#4a2f1d' } }, { netz: 'gilet' });

  // Jacken
  J('caban', 'Cabanjacke', 'mantelwolle', '#1f273a', { ...JK, ...DICK, schulter: .245, fall: .05, brust: .305, saum: .305, lang: .78, cuff: .074, winkel: 66, form: 'v', hals: .092, tief: .24, revers: { b: .11, fall: .07, ohneLoch: 1 }, kante: { x: .085, knoepfe: [-.27, -.39, -.51].flatMap(y => [[.058, y], [-.058, y]]), r: .014 }, saumb: .035, taschen: [{ art: 'schub', x: .15, y: -.5, b: .07, h: .15 }] });
  J('wachsjacke', 'Wachsjacke mit Cordkragen', 'gummi', '#3d4230', { ...JK, brust: .305, saum: .31, lang: .78, zip: { farbe: '#b9a06a' }, leiste: { b: .05, n: 5, metall: '#b08d4f', r: .0085, d: .004 }, hs: { t: 'hemd', steg: .018, fall: .062, spitze: .018, offen: .016, stoff: 'feincord', ton: '#5b4128' }, kragenknopf: 0, taschen: [{ art: 'auf', x: .155, y: -.54, b: .19, h: .2, d: .004, wulst: .004 }, { art: 'patte', x: .155, y: -.53, b: .195, h: .065, knopf: 1, metall: '#b08d4f' }, { art: 'schub', x: .13, y: -.27, b: .06, h: .14 }] });
  J('wildlederblouson', 'Wildlederblouson', 'wildleder', '#7d5836', { ...JK, lang: .64, bund: .055, bundton: '#5f4229', manschette: .05, manschettenstoff: 'rippstrick', zip: { farbe: '#b9a06a' }, hs: { t: 'hemd', steg: .012, fall: .055, spitze: .012, offen: .01 }, kragenknopf: 0, taschen: [{ art: 'schub', x: .12, y: -.4, b: .1, h: .15 }] });
  J('wolloverhemd', 'Hemdjacke aus Wolle', 'wollmeliert', '#5c6470', { ...JK, brust: .3, saum: .3, lang: .74, manschette: .055, leiste: { b: .038, n: 6, r: .0085, farbe: 'dunkel', d: .003 }, hs: { t: 'hemd', steg: .018, fall: .055, spitze: .022, offen: .014 }, kragenknopf: 0, taschen: [{ art: 'auf', x: .12, y: -.23, b: .13, h: .145, d: .003 }, { art: 'patte', x: .12, y: -.22, b: .135, h: .05, knopf: 1, farbe: 'dunkel' }] });
  J('blousonfein', 'Blouson aus Feinwolle', 'anzug', '#2b303b', { ...JK, bund: .055, manschette: .05, manschettenstoff: 'rippstrick', zip: { farbe: '#b5b2ab' }, hs: { t: 'steh', h: .045, stoff: 'rippstrick', offen: .003 }, taschen: [{ art: 'schub', x: .12, y: -.41, b: .1, h: .15 }] });
  J('safarijacke', 'Safarijacke', 'leinen', '#b7a27c', { ...JK, brust: .3, saum: .31, lang: .8, leiste: { b: .042, n: 5, r: .009, farbe: '#6a4c30', d: .003 }, hs: { t: 'hemd', steg: .018, fall: .06, spitze: .024, offen: .016 }, kragenknopf: 0, schulterklappe: 1, gurt: { y: .47, h: .042, schnalle: 1 }, taschen: [{ art: 'auf', x: .13, y: -.23, b: .135, h: .145, d: .003 }, { art: 'patte', x: .13, y: -.22, b: .14, h: .05, knopf: 1, farbe: '#6a4c30' }, { art: 'auf', x: .155, y: -.56, b: .17, h: .18, d: .003 }, { art: 'patte', x: .155, y: -.55, b: .175, h: .055, knopf: 1, farbe: '#6a4c30' }] });
  J('steppblazer', 'Leichte Steppweste, fein', 'daune', '#26304a', { ...JK, schulter: .205, aermel: 0, brust: .285, saum: .275, lang: .64, form: 'v', tief: .17, steppung: { h: .042, d: .008 }, zip: {}, hs: { t: 'paspel' }, taschen: [{ art: 'zip', x: .15, y: -.45, b: .14, w: 1.4 }] });

  // Mäntel
  const EIN = { rund: 0, knoepfe: [[0, -.35], [0, -.49], [0, -.63]], r: .012 }, tp = { art: 'patte', x: .165, y: -.6, b: .17, h: .06 }, bt = { art: 'paspel', x: .135, y: -.24, b: .11, seiten: [1] };
  M('chesterfield', 'Chesterfieldmantel mit Samtkragen', 'mantelwolle', '#3b3d44', { ...MT, revers: { b: .088, fall: .065, kstoff: 'samt', kton: '#15161a' }, leiste: null, kante: { knoepfe: [[0, -.35]], r: .012 }, taschen: [tp, bt], aermelknoepfe: 3 }, { netz: 'mantel' });
  M('mantelschmal', 'Wollmantel, schmal', 'mantelwolle', '#26304a', { ...MT, schulter: .232, brust: .285, taille: .268, tailleY: .46, saum: .3, lang: .98, cuff: .07, kante: EIN, taschen: [tp, bt], aermelknoepfe: 3 });
  M('kurzmantel', 'Kurzmantel', 'wollmeliert', '#55585f', { ...MT, schulter: .238, brust: .295, saum: .305, lang: .86, kante: { knoepfe: [[0, -.35], [0, -.47], [0, -.59]], r: .0115 }, taschen: [{ ...tp, y: -.56 }, bt] });
  M('polomantel', 'Polomantel, zweireihig', 'kaschmir', '#c39a62', { ...MT, revers: { b: .105, spitz: 1, fall: .068 }, kante: { x: .085, knoepfe: [-.36, -.49, -.62].flatMap(y => [[.058, y], [-.058, y]]), r: .014, farbe: '#5b3b22' }, taschen: [{ art: 'auf', x: .175, y: -.6, b: .19, h: .21, d: .004 }, { art: 'patte', x: .175, y: -.59, b: .195, h: .065 }] }, { netz: 'mantelzweireihig' });
  M('balmacaan', 'Raglanmantel', 'tweed', '#6b6252', { ...MT, form: 'rund', tief: .09, revers: null, raglan: 1, brust: .315, saum: .36, lang: 1.05, hs: { t: 'hemd', steg: .016, fall: .068, spitze: .022, offen: .012 }, kragenknopf: 0, leiste: { b: .055, n: 1, von: .03, r: .011, farbe: '#4a2f1d', d: .004 }, taschen: [{ art: 'paspel', x: .19, y: -.62, b: .18, w: 1.2 }] });
  M('carcoat', 'Regenmantel, schlicht', 'gabardine', '#2c3446', { ...MT, steif: 6e-6, dicke: .01, form: 'rund', tief: .075, revers: null, brust: .295, saum: .315, lang: .92, hs: { t: 'hemd', steg: .018, fall: .06, spitze: .018, offen: .014 }, kragenknopf: 0, leiste: { b: .05, zu: 1, d: .004 }, taschen: [{ art: 'paspel', x: .175, y: -.58, b: .17, w: 1.25 }] });
  M('kurztrench', 'Kurzer Trenchcoat', 'gabardine', '#8c8f7a', { ...MT, steif: 6e-6, dicke: .01, lang: .88, saum: .325, kante: { x: .085, knoepfe: [-.35, -.47, -.62].flatMap(y => [[.058, y], [-.058, y]]), r: .0115, farbe: '#4b3524' }, gurt: { y: .52, h: .045, schnalle: 1 }, schulterklappe: 1, riegel: 1, taschen: [{ art: 'paspel', x: .18, y: -.64, b: .16, w: 1.25 }] });
  M('kragenlosmantel', 'Kragenloser Mantel', 'mantelwolle', '#c7b8a6', { ...MT, schulter: .225, brust: .285, saum: .315, lang: 1.0, form: 'v', tief: .24, revers: null, hs: { t: 'paspel' }, kante: { knoepfe: [[0, -.27], [0, -.42]], r: .013 }, taschen: [{ art: 'paspel', x: .16, y: -.56, b: .16, w: .1 }] });
  M('glencheckmantel', 'Karomantel', 'mantelwolle', '#a9a39a', { ...MT, kante: EIN, taschen: [tp] }, { netz: 'mantel', muster: 'glencheck', farbe2: '#4b4640' });
  M('steppmantel', 'Steppmantel, fein', 'daune', '#222a3a', { ...MT, form: 'rund', tief: .07, revers: null, schulter: .238, brust: .3, saum: .315, lang: .92, steppung: { h: .055, d: .011 }, zip: {}, hs: { t: 'steh', h: .065, offen: .003 }, taschen: [{ art: 'zip', x: .175, y: -.56, b: .16, w: 1.4 }], dicke: .013 });

  // Hosen
  const BF = { falte: 1, bundfalte: 1 }, SL = { knie: .1, saum: .084 };
  Ho('anzughoseslim', 'Anzughose, schmal', 'anzug', '#4d5663', { falte: 1, ...SL });
  Ho('anzughosenadel', 'Anzughose mit Nadelstreifen', 'anzug', '#20283c', { ...BF, knie: .118, saum: .1 }, { netz: 'anzughose', muster: 'nadel', farbe2: '#aab3c6' });
  Ho('anzughosecheck', 'Anzughose mit Glencheck', 'anzug', '#b9bbbd', { ...BF, knie: .118, saum: .1 }, { netz: 'anzughose', muster: 'glencheck', farbe2: '#4a4e57' });
  Ho('anzughoseumschlag', 'Anzughose mit Umschlag', 'wollmeliert', '#5e6066', { ...BF, knie: .118, saum: .1, umschlag: .04 }, { netz: 'anzughose' });
  Ho('bundfaltenhose', 'Bundfaltenhose, weit', 'wollmeliert', '#3d4048', { huefte: .268, knie: .138, saum: .118, lage: .112, schritt: .3, bundh: .045, ...BF, umschlag: .04 });
  Ho('gurkhahose', 'Gurkhahose mit breitem Bund', 'leinen', '#d8ccb2', { huefte: .265, knie: .13, saum: .11, lage: .11, schritt: .3, bundh: .062, ohneSchlaufen: 1, seitschnalle: 1, ...BF });
  Ho('chinofalte', 'Chino mit Bundfalten', 'chino', '#8a7a5c', { huefte: .265, knie: .13, saum: .1, lage: .108, bundfalte: 1 });
  Ho('chinoumschlag', 'Chino, 7/8 mit Umschlag', 'chino', '#6f7a64', { ...SL, lang: .96, umschlag: .038 });
  Ho('chinostein', 'Chino, helles Grau', 'chino', '#b9b8b2', { knie: .098, saum: .082 }, { netz: 'chinoschmal' });
  Ho('chinomarine', 'Chino, Marineblau', 'chino', '#222c42', {}, { netz: 'chino' });
  Ho('chinorost', 'Chino, Rostbraun', 'chino', '#8c4a2c', { knie: .098, saum: .082 }, { netz: 'chinoschmal' });
  Ho('wollchino', 'Chino aus Wolle', 'wollmeliert', '#7b7d83', { knie: .098, saum: .082 }, { netz: 'chinoschmal' });
  Ho('feincordhose', 'Feincordhose, schmal', 'feincord', '#2f3b34', { knie: .098, saum: .082 }, { netz: 'chinoschmal' });
  Ho('kordelhose', 'Elegante Hose mit Kordelzug', 'wollmeliert', '#4a4d55', { huefte: .255, knie: .108, saum: .086, gummi: 1, kordel: true, falte: 1 });
  Ho('zigarettenhose', 'Zigarettenhose, 7/8', 'gabardine', '#1c1d21', { bund: .18, huefte: .235, knie: .092, saum: .076, lang: .92, schritt: .27, falte: 1, ohneSchlaufen: 1 });
  Ho('marlenehose', 'Marlenehose', 'anzug', '#2a3042', { bund: .18, huefte: .245, knie: .15, saum: .165, lage: .118, lang: 1.1, schritt: .29, bundh: .055, ...BF });

  // Röcke und Kleider
  Ro('bleistiftnadel', 'Bleistiftrock mit Nadelstreifen', 'anzug', '#22293a', { saum: .212, huefte: .24, lang: .64, schlitz: { seite: 1, h: .16 } }, { netz: 'bleistiftrock', muster: 'nadel', farbe2: '#aab3c6' });
  Ro('kostuemrock', 'Kostümrock, knielang', 'anzug', '#1f2024', { huefte: .24, saum: .225, lang: .56, schlitz: { seite: 1, h: .12 } });
  Ro('midirock', 'Midirock, ausgestellt', 'gabardine', '#6b4a3a', { huefte: .245, saum: .33, lang: .74, falten: { ab: -.12, bis: -.74, n: 2, eng: .84 } });
  K('etuiarm', 'Etuikleid mit Ärmeln', 'gabardine', '#24304a', { ...KL, schulter: .19, form: 'boot', tief: .06, aermel: .32, cuff: .062, winkel: 58, saum: .215, huefte: .238, hueftY: .6, taille: .198, falten: null, wellen: null, steif: 1.5e-5, prinzess: 1, hs: { t: 'paspel' }, naht: null });
  K('blazerkleid', 'Blazerkleid', 'anzug', '#1e1f24', { ...KL, schulter: .205, brust: .248, taille: .222, saum: .262, lang: .94, aermel: .58, cuff: .06, winkel: 66, form: 'v', tief: .34, naht: null, falten: null, wellen: null, steif: 6e-6, dicke: .009, revers: { b: .08, spitz: 1 }, kante: doppel(.048, [-.38, -.48]), taschen: [{ ...patte, x: .13, y: -.58, b: .13 }], saumb: .03 });
  K('polokleid', 'Polokleid', 'pique', '#2f4a45', { ...KL, schulter: .195, brust: .24, taille: null, saum: .27, lang: .9, aermel: .2, cuff: .085, winkel: 50, tief: .075, hals: .085, naht: null, wellen: null, falten: null, leiste: { b: .032, bis: .16, n: 4, von: .02 }, kragenknopf: 0, manschette: .022, manschettenstoff: 'rippstrick', hs: { t: 'hemd', steg: .018, fall: .04, spitze: .022, offen: .012 } });
}
