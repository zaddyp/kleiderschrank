// Grosse Erweiterung der Sammlung. Jede Zeile leitet sich von einem vorhandenen Schnitt ab.
// w(von, id, …): gleicher Umriss, teilt den gerechneten Faltenwurf. n(von, id, …): neuer Umriss, braucht eigene Dateien (README «Neuer Schnitt»).
export function mehr(V) {
  const bau = (gleich) => (von, id, name, stoff, farbe, p = {}, x = {}) => { const A = V[von]; if (!A || V[id]) throw new Error('Sammlung: ' + von + ' → ' + id); V[id] = { name, typ: A.typ, kat: A.kat, stoff, farbe, bau: A.bau, p: { ...A.p, ...p }, von: A.von || von, ...(gleich && { netz: A.netz || von }), ...x }; };
  const w = bau(1), n = bau(0), P = id => V[id].p, m = (muster, farbe2) => ({ muster, farbe2 });
  const nk = (y, x = 0) => ({ rund: 1, knoepfe: y.map(v => [x, v]) }), auf = [{ art: 'auf', x: .15, y: -.5, b: .16, h: .19, form: 'rund', saum: 0 }, { art: 'auf', x: .125, y: -.215, b: .1, h: .11, seiten: [1], form: 'rund' }], patte = { art: 'patte', x: .15, y: -.51, b: .145, h: .052 }, brust = { art: 'paspel', x: .125, y: -.225, b: .1, seiten: [1] }, doppel = (x, ys, o = {}) => ({ x: .075, knoepfe: ys.flatMap(y => [[x, y], [-x, y]]), ...o });
  const tasche1 = [{ art: 'auf', x: .105, y: -.19, b: .115, h: .135, seiten: [1], form: 'spitz' }], HAI = P('hemdhai').hs;

  // T-Shirts und Polos
  w('tshirt', 'tshirtpima', 'T-Shirt aus feiner Baumwolle', 'interlock', '#26304a');
  w('tshirt', 'tshirtringel', 'T-Shirt, geringelt', 'jersey', '#efece4', {}, m('streifen', '#2b3f66'));
  w('tshirt', 'tshirtleinen', 'T-Shirt mit Struktur', 'musselin', '#d8cfbd');
  w('tshirtweit', 'tshirtschwer', 'T-Shirt aus schwerer Baumwolle', 'interlock', '#2b2c30');
  w('tshirtweit', 'tshirtgewaschen', 'T-Shirt, verwaschen', 'jerseydick', '#7c8a86', {}, m('batik', '#aab3ae'));
  w('longsleeve', 'bretonshirt', 'Bretonshirt', 'jerseydick', '#f1eee6', { hs: { t: 'paspel' } }, m('breton', '#26304a'));
  w('longsleeve', 'waffelshirt', 'Langarmshirt aus Waffelpiqué', 'waffel', '#5a6552');
  w('longsleeve', 'funktionsshirt', 'Funktionsshirt, langarm', 'sportstoff', '#34424f', { manschettenstoff: 'stretch', hs: { t: 'buendchen', b: .012, stoff: 'stretch' } });
  w('polo', 'polomerz', 'Poloshirt aus glatter Baumwolle', 'interlock', '#25304a');
  w('poloslim', 'pololeinen', 'Poloshirt aus Frottee', 'frottee', '#dfd5bf');
  w('pololangpique', 'rugbyshirt', 'Rugbyshirt', 'jerseydick', '#23385c', { hs: { ...P('pololangpique').hs, ton: '#f4f1ea' }, leiste: { ...P('pololangpique').leiste, ton: '#f4f1ea' } }, m('blockstreifen', '#c9a13c'));
  w('pololangpique', 'pololangfein', 'Langarm-Polo aus Merino', 'merino', '#4b5260');
  w('polostrick', 'poloajour', 'Strickpolo mit Lochmuster', 'ajour', '#e9e1d0');
  w('tshirtfein', 'tshirtseide', 'T-Shirt aus Merino', 'merino', '#e6ddcd');
  n('tshirt', 'henleykurz', 'Henley-Shirt, kurzarm', 'jersey', '#6f7f8c', { tief: .09, leiste: { b: .028, bis: .12, n: 3, von: .02 }, hs: { t: 'buendchen', b: .014 } });
  n('tshirtweit', 'tshirtbox', 'T-Shirt, kurz und weit', 'jerseydick', '#b9a58c', { schulter: .275, brust: .315, saum: .315, lang: .6, cuff: .112 });
  n('longsleeve', 'rollishirt', 'Rollkragenshirt', 'interlock', '#1f2024', { schulter: .21, brust: .252, saum: .246, tief: .05, hals: .078, cuff: .054, hs: { t: 'rolle', h: .085 } });
  n('bodyshirt', 'uboot', 'Shirt mit U-Boot-Ausschnitt', 'interlock', '#e9e4d8', { form: 'boot', tief: .05, hals: .11, aermel: .5, hs: { t: 'paspel' } }, m('breton', '#26304a'));
  n('tanktop', 'seidentop', 'Ärmelloses Seidentop', 'crepedechine', '#efe5d6', { schulter: .17, hals: .088, tief: .13, brust: .235, saum: .25, lang: .6, form: 'v', steif: 4e-5 });

  // Hemden
  w('hemdslim', 'hemdtwill', 'Businesshemd aus Twill', 'hemdtwill', '#f5f5f3', { hs: HAI });
  w('hemd', 'hemdfischgrat', 'Businesshemd mit Fischgrat', 'hemdfischgrat', '#dbe5f0', { hs: HAI });
  w('hemd', 'hemdpinpoint', 'Hemd aus Pinpoint-Oxford', 'pinpoint', '#b4cbe3');
  w('hemdslim', 'hemdfilafil', 'Hemd aus Fil-à-fil', 'filafil', '#9db7d3');
  w('hemdslim', 'hemdbuegelfrei', 'Bügelleichtes Hemd mit Stretch', 'popelinestretch', '#cfdcea');
  w('hemdslim', 'hemddobby', 'Hemd mit feiner Struktur', 'dobby', '#eceff3', { hs: HAI });
  w('hemd', 'hemdsatinstreif', 'Businesshemd, Streifen Ton in Ton', 'hemdtwill', '#f3f4f6', { hs: HAI }, m('satinstreif', '#a9b8cb'));
  w('hemd', 'hemdbengal', 'Businesshemd, breite Streifen', 'popeline', '#f6f5f2', {}, m('laengs', '#4b6fa3'));
  w('hemd', 'hemdtattersall', 'Hemd mit Tattersall-Karo', 'hemdtwill', '#f4efe2', { tippen: 1 }, m('tattersall', '#3a5c49'));
  w('hemd', 'hemdfenster', 'Hemd mit Fensterkaro', 'hemdtwill', '#f2f3f4', {}, m('fensterkaro', '#5b7ba6'));
  w('hemd', 'hemdclub', 'Hemd mit rundem Kragen', 'popeline', '#f7f6f3', { hs: { t: 'bubi' } });
  w('hemdslim', 'hemdschwarzfein', 'Abendhemd, matt glänzend', 'hemdtwill', '#1d1d21', { leiste: { zu: 1, b: .036 } });
  w('hemd', 'smokinghemdpique', 'Smokinghemd mit Piqué-Struktur', 'dobby', '#fbfaf8', { ...P('smokinghemd'), biesen: 0 });
  w('hemd', 'jerseyhemd', 'Hemd aus Jersey', 'interlock', '#46546b');
  w('hemd', 'flanellhemdfein', 'Flanellhemd, uni', 'flanell', '#6c7a68', { taschen: tasche1 });
  w('hemd', 'flanellglencheck', 'Flanellhemd mit Karo', 'flanell', '#ddd6c8', { tippen: 1 }, m('tattersall', '#4b5f7d'));
  w('hemd', 'lyocellhemd', 'Fliessendes Hemd aus Lyocell', 'lyocell', '#7d8a72');
  w('stehkragenhemd', 'stehkragenfein', 'Stehkragenhemd aus Popeline', 'popeline', '#26304a');
  w('leinenhemd', 'leinenstreif', 'Leinenhemd, gestreift', 'leinen', '#f1ece0', {}, m('laengs', '#8fa6bd'));
  w('leinenhemd', 'musselinhemd', 'Hemd aus Musselin', 'musselin', '#c9a78c', { taschen: tasche1 });
  w('kurzarmhemd', 'madrashemd', 'Madrashemd, kurzarm', 'popeline', '#e9d9bd', {}, m('madras', '#2f5b86'));
  w('kurzarmhemd', 'kurzarmstruktur', 'Kurzarmhemd mit Struktur', 'seersucker', '#dfe6ea');
  w('hawaiihemd', 'bowlinghemd', 'Hemd mit Reverskragen, uni', 'lyocell', '#2e3a4c');
  w('hawaiihemd', 'strandhemd', 'Strickhemd mit Reverskragen', 'ajour', '#efe6d2');
  w('jeanshemd', 'westernhemd', 'Westernhemd', 'flanell', '#6d3a30', {}, m('karo', '#26242a'));
  w('ueberhemd', 'ueberhemdtwill', 'Überhemd aus Twill', 'chino', '#58604a');
  w('ueberhemd', 'ueberhemdwolle', 'Überhemd aus Wollflanell', 'wollflanell', '#4b4f58');
  w('ueberhemd', 'ueberhemdmoleskin', 'Überhemd aus Moleskin', 'moleskin', '#7a6447');
  n('hemd', 'hemdweit', 'Hemd, weit geschnitten', 'popeline', '#e7edf3', { schulter: .262, brust: .32, saum: .315, achsel: .27, lang: .82, cuff: .062, taschen: tasche1 });

  // Blusen
  w('bluse', 'blusecrepe', 'Bluse aus Crêpe de Chine', 'crepedechine', '#26304a');
  w('businessbluse', 'blusestreif', 'Businessbluse, gestreift', 'popeline', '#f5f5f3', {}, m('laengs', '#86a3c6'));
  w('businessbluse', 'bluseoxford', 'Hemdbluse aus Oxford', 'pinpoint', '#b6cce3');
  w('seidenbluse', 'blusesatinschwarz', 'Abendbluse aus Satin', 'satin', '#18181b');
  w('blusevauschnitt', 'blusetupfen', 'Bluse mit Tupfen', 'crepe', '#232c45', {}, m('tupfen', '#f1ece0'));
  w('puffbluse', 'puffblusebroderie', 'Bluse aus Spitze mit Puffärmeln', 'spitze', '#faf7f0');
  w('schluppenbluse', 'schluppeseide', 'Schluppenbluse, gepunktet', 'crepedechine', '#f0e8da', {}, m('tupfen', '#26304a'));
  w('tunika', 'tunikaikat', 'Tunika mit Ikatmuster', 'musselin', '#f0e8d6', {}, m('ikat', '#2f5b86'));
  n('bluse', 'blusestehkragen', 'Bluse mit Stehkragen', 'crepe', '#ece4d6', { hs: { t: 'steh', h: .034 }, leiste: { zu: 1, b: .03 }, zipfel: 0, lang: .64 });
  n('bluse', 'bluseballon', 'Bluse mit Ballonärmeln', 'batist', '#f6f1e6', { aermel: .6, bausch: .056, cuff: .052, puff: 1, zipfel: 0, lang: .6, form: 'v', tief: .15, leiste: null, hs: { t: 'paspel' } });
  n('businessbluse', 'blusekurz', 'Kurzarmbluse', 'popeline', '#dfe8f0', { aermel: .22, cuff: .082, winkel: 52, manschette: 0, zipfel: 0, lang: .62 });

  // Strick
  w('merinorund', 'merinofein', 'Merinopullover, extrafein', 'merino', '#2b3346');
  w('merinov', 'merinovfein', 'V-Pullover, extrafein', 'merino', '#6a6f79');
  w('pullover', 'lammwollpulli', 'Lammwollpullover', 'lammwolle', '#8a6a4c');
  w('pullover', 'streifenpulli', 'Pullover, gestreift', 'feinstrick', '#efe9dc', {}, m('breton', '#26304a'));
  w('pulloverv', 'argylepulli', 'Pullover mit Argyle-Muster', 'feinstrick', '#6f7a86', {}, m('rauten', '#2b3550'));
  w('pullover', 'perlpullover', 'Pullover mit Perlmuster', 'perlstrick', '#a8a294');
  w('pullover', 'baumwollpulli', 'Baumwollpullover', 'ajour', '#dcd3c0');
  w('grobstrick', 'patentpulli', 'Patentstrickpullover', 'patent', '#3a4a5c');
  w('grobstrick', 'alpakapulli', 'Alpakapullover', 'alpaka', '#c7b7a2');
  w('norweger', 'fairisle', 'Pullover mit Nordmuster, hell', 'lammwolle', '#e6ddca', {}, m('norweger', '#7a2f35'));
  w('rollkragen', 'rollkragenkaschmir', 'Rollkragenpullover aus Kaschmir', 'kaschmir', '#a78b6c');
  w('rollkragen', 'rollkragenmerino', 'Rollkragenpullover, extrafein', 'merino', '#26304a');
  w('rollkragengrob', 'rollkragenpatent', 'Rollkragen aus Patentstrick', 'patent', '#e9e0ce');
  w('halfzip', 'halfzipkaschmir', 'Pullover mit Reissverschluss, Kaschmir', 'kaschmir', '#6d6a68');
  w('troyer', 'troyergrob', 'Troyer aus Patentstrick', 'patent', '#8a3b2f');
  w('cardigan', 'cardiganmerino', 'Strickjacke, extrafein', 'merino', '#26304a');
  w('grobcardigan', 'cardiganalpaka', 'Strickjacke aus Alpaka', 'alpaka', '#8d8378');
  w('strickblazer', 'milanoblazer', 'Blazer aus Milano-Jersey', 'milano', '#26272c');
  w('strickweste', 'strickwestemerino', 'Strickweste, extrafein', 'merino', '#39435a');
  w('pullunderfein', 'pullunderargyle', 'Pullunder mit Argyle-Muster', 'feinstrick', '#7b6a55', {}, m('rauten', '#3a4a3f'));
  w('mohairpullover', 'glitzerpulli', 'Pullover mit Glitzerfaden', 'lurex', '#5d5a66');
  w('twinset', 'twinsetlurex', 'Kurzer Pullover mit Glitzerfaden', 'lurex', '#c9b48c');
  w('sweatshirt', 'sweatshirtterry', 'Sweatshirt aus French Terry', 'frenchterry', '#d9cdb6');
  w('hoodie', 'hoodieleicht', 'Leichter Kapuzenpullover', 'frenchterry', '#7d8b80');
  w('fleecejacke', 'teddyfleece', 'Fleecejacke, flauschig', 'teddy', '#cdb995');
  n('merinorund', 'stehkragenpulli', 'Pullover mit kurzem Stehkragen', 'merino', '#3a3f4b', { tief: .05, hals: .08, hs: { t: 'steh', h: .045, stoff: 'rippstrick' } });
  n('cardigan', 'kurzcardigan', 'Kurze Strickjacke', 'perlstrick', '#e7d8c9', { schulter: .2, brust: .25, saum: .235, lang: .5, form: 'rund', tief: .09, aermel: .56, leiste: { b: .032, n: 6, von: .012, r: .0085, farbe: '#c9a560', d: .003 }, taschen: null });
  n('langcardigan', 'strickmantel', 'Strickmantel', 'walk', '#77695a', { schulter: .245, brust: .3, saum: .31, revers: { schal: 1, b: .07 }, hs: null, bund: 0, leiste: null, lang: 1.05 });
  n('sweatshirt', 'sweatpolo', 'Sweatshirt mit Polokragen', 'frenchterry', '#35405a', { tief: .075, leiste: { b: .032, bis: .13, n: 3, von: .02 }, kragenknopf: 0, hs: { t: 'hemd', steg: .018, fall: .05, spitze: .026, offen: .012 } });

  // Sakkos: feine Wolle und klare Linien zuerst, danach die lockeren
  w('blazer', 'sakkospitz', 'Sakko mit steigendem Revers', 'kammgarn', '#1f2740', { revers: { spitz: 1, b: .088 } });
  w('blazer', 'sakkobillet', 'Sakko mit Billettasche', 'pickpick', '#4b5261', { taschen: [patte, { art: 'patte', x: .15, y: -.435, b: .11, h: .04, seiten: [-1] }, brust] });
  w('sakkoslim', 'sakkotropical', 'Sommersakko aus leichter Wolle', 'tropical', '#2c3a5a');
  w('sakkoslim', 'sakkostretch', 'Reisesakko, knitterarm', 'mikrofaser', '#2a2c33', { aermelknoepfe: 3 });
  w('blazer', 'sakkovogelauge', 'Sakko mit Vogelauge', 'vogelauge', '#39425a');
  w('sakkodrei', 'sakkofischfein', 'Sakko mit feinem Fischgrat', 'fischgratfein', '#3c4048');
  w('blazer', 'sakkokreide', 'Sakko mit Kreidestreifen', 'wollflanell', '#3a3e49', { revers: { spitz: 1, b: .088 } }, m('kreide', '#c9ccd4'));
  w('sakkoslim', 'sakkoflanell', 'Flanellsakko', 'wollflanell', '#6c6f76');
  w('sakkoslim', 'sakkofresco', 'Frescosakko, luftig', 'fresco', '#4a5f86', { taschen: auf, aermelknoepfe: 3 });
  w('blazer', 'sakkofenster', 'Sakko mit Fensterkaro', 'panama', '#4a566e', { taschen: auf }, m('fensterkaro', '#9db0cf'));
  w('blazer', 'sakkoueberkaro', 'Sakko mit Glencheck und Überkaro', 'wollflanell', '#b4b2ae', {}, m('ueberkaro', '#4a4b50'));
  w('blazer', 'sakkohahnentritt', 'Sakko mit Hahnentritt', 'wollmeliert', '#d9d0bf', { taschen: [patte, brust], kante: { ...nk([-.385, -.49]), farbe: '#4a2f1d' } }, m('hahnentritt', '#3a332e'));
  w('sakkoslim', 'sakkokaschmir', 'Kaschmirsakko', 'kaschmir', '#a5835c', { taschen: auf, kante: { ...nk([-.385, -.48]), farbe: '#5b3b22' } });
  w('tweedsakko', 'sakkodonegal', 'Sakko aus Donegal-Tweed', 'donegal', '#5d6470', { taschen: auf, patches: '#4a3226' });
  w('tweedsakko', 'sakkogunclub', 'Tweedsakko mit Karo', 'lammwolle', '#cbb994', { patches: 0 }, m('gunclub', '#3f3a2e'));
  w('sakkoslim', 'sakkobaumwolle', 'Baumwollsakko', 'moleskin', '#8a7a5f', { taschen: auf, kante: { ...nk([-.385, -.48]), farbe: '#4a3324' } });
  w('blazer', 'sakkobreitcord', 'Sakko aus Breitcord', 'breitcord', '#3f4a3c', { taschen: auf, kante: { ...nk([-.385, -.49]), farbe: '#3b2517' } });
  w('sakkoslim', 'sakkowalk', 'Sakko aus gekochter Wolle', 'walk', '#4a4f5b', { taschen: auf, aermelknoepfe: 0 });
  w('leinensakko', 'sakkoleinenmarine', 'Leinensakko mit Fischgrat', 'leinen', '#33415c');
  w('sakkoslim', 'sakkowildleder', 'Wildledersakko', 'wildleder', '#7d5a3a', { taschen: auf, kante: { ...nk([-.385, -.48]), farbe: '#3b2517' }, aermelknoepfe: 0 });
  w('zweireiher', 'zweireiherflanell', 'Zweireiher aus Flanell', 'wollflanell', '#7a7c82');
  w('zweireiher', 'zweireiherkreide', 'Zweireiher mit Kreidestreifen', 'wollflanell', '#232c46', {}, m('kreide', '#c3c9d8'));
  w('zweireiher', 'zweireiherleinen', 'Zweireiher aus Leinen', 'leinen', '#d6c6a4', { kante: { ...P('zweireiher').kante, farbe: '#6a4c30' } });
  // Abend
  w('smoking', 'smokingspitz', 'Smoking mit steigendem Revers', 'mohairwolle', '#141416', { revers: { spitz: 1, b: .09, stoff: 'satin' } });
  w('zweireiher', 'smokingzweireihig', 'Smokingjacke, zweireihig', 'mohairwolle', '#171b2b', { revers: { schal: 1, b: .085, stoff: 'satin', ton: '#101116' }, kante: doppel(.05, [-.39, -.49], { farbe: '#101116' }) });
  w('smoking', 'jacquardsakko', 'Abendsakko aus Jacquard', 'jacquard', '#4a1a2a', { revers: { schal: 1, b: .075, stoff: 'satin', ton: '#121114' } });
  // Damen
  w('damenblazer', 'damenblazerflanell', 'Damenblazer aus Flanell', 'wollflanell', '#77787e');
  w('damenblazer', 'damenblazertweed', 'Damenblazer aus Tweed', 'donegal', '#8b7f72', { kante: { ...nk([-.365, -.45]), farbe: '#4a2f1d' } });
  w('longblazer', 'longblazerleinen', 'Langer Blazer aus Leinen', 'leinen', '#e2d6bd');
  w('spitzblazer', 'blazersatin', 'Abendblazer aus Satin', 'satin', '#1a1a1e', { kante: doppel(.048, [-.37, -.47], { farbe: '#141416' }) });
  w('boucleblazer', 'boucledunkel', 'Bouclé-Jacke, dunkel', 'boucle', '#2a2c35', { leiste: { ...P('boucleblazer').leiste } }, { farbe2: '#c9a560' });
  n('damenblazer', 'kurzblazer', 'Kurzer Blazer', 'crepe', '#2a3046', { lang: .54, saum: .238, taille: .222, tief: .3, kante: nk([-.34, -.43]), taschen: [{ art: 'paspel', x: .12, y: -.42, b: .11, w: 0 }] });
  n('damenblazer', 'kragenlosblazer', 'Kragenloser Blazer', 'crepe', '#e6dccb', { revers: null, tief: .24, hs: { t: 'paspel' }, kante: nk([-.3]), taschen: [{ art: 'paspel', x: .13, y: -.48, b: .13, w: 0 }] });
  n('longblazer', 'oversizeblazer', 'Blazer, weit geschnitten', 'wollmeliert', '#8b8781', { schulter: .245, brust: .3, taille: null, saum: .305, lang: .8, cuff: .072, aermel: .61 });
  n('sakkoslim', 'stehkragenjacke', 'Jackett mit Stehkragen', 'tropical', '#2a2f3b', { form: 'rund', tief: .07, revers: null, hs: { t: 'steh', h: .036, offen: .006 }, kante: null, leiste: { b: .03, n: 5, von: .03, r: .0078, farbe: 'dunkel', d: .002 }, taschen: [{ art: 'paspel', x: .15, y: -.5, b: .14, w: 0 }, brust] });
  // Westen
  w('gilet', 'giletfein', 'Weste aus Kammgarn', 'kammgarn', '#2a3350');
  w('gilet', 'giletflanell', 'Weste aus Flanell', 'wollflanell', '#6c6f76');
  w('gilet', 'giletkaro', 'Weste mit Fensterkaro', 'wollmeliert', '#8a7b66', {}, m('fensterkaro', '#3d4a3c'));
  w('gilet', 'giletleinen', 'Leinenweste', 'leinen', '#cdbd9b', { leiste: { ...P('gilet').leiste, farbe: '#6a4c30' } });
  w('gilet', 'smokingweste', 'Smokingweste', 'mohairwolle', '#141416', { revers: { b: .05, schal: 1, stoff: 'satin' }, leiste: { ...P('gilet').leiste, n: 3, von: .1, farbe: '#0d0d0f' } });
  w('gilet', 'giletjacquard', 'Festliche Weste aus Jacquard', 'jacquard', '#8d8f98');

  // Jacken
  w('jeansjacke', 'truckercord', 'Truckerjacke aus Cord', 'breitcord', '#a9855a', { wasch: [], faden: 0 });
  w('jeansjacke', 'truckerwildleder', 'Truckerjacke aus Wildleder', 'wildleder', '#6b4a33', { wasch: [], faden: 0 });
  w('jeansjacke', 'jeansjackeschwarz', 'Jeansjacke, schwarz', 'rohdenim', '#222328', { wasch: [], faden: '#4a4a4f', knopfmetall: '#8f8f8c', leiste: { ...P('jeansjacke').leiste, metall: '#8f8f8c' } });
  w('lederjacke', 'caferacer', 'Lederjacke aus Nappa', 'nappa', '#1b1a1c', { zip: { farbe: '#cfccc6' } });
  w('bikerjacke', 'bikerwildleder', 'Bikerjacke aus Wildleder', 'wildleder', '#a88a68');
  w('bomber', 'bomberwolle', 'Blouson aus Flanell', 'wollflanell', '#4d5160');
  w('bomber', 'bombersatin', 'Bomberjacke aus Satin', 'satin', '#3b2f4a');
  w('blousonfein', 'blousontechnik', 'Blouson, wasserabweisend', 'mikrofaser', '#2c3446');
  w('harrington', 'harringtonwolle', 'Blouson aus Wolle mit Karo', 'wollmeliert', '#a9a298', {}, m('glencheck', '#45423f'));
  w('wolloverhemd', 'hemdjackefischgrat', 'Hemdjacke mit Fischgrat', 'fischgrat', '#6a625a');
  w('wolloverhemd', 'hemdjackewildleder', 'Hemdjacke aus Wildleder', 'nubuk', '#8d6b49');
  w('wolloverhemd', 'hemdjackewalk', 'Hemdjacke aus gekochter Wolle', 'walk', '#2f3a4f');
  w('arbeitsjacke', 'chorejackecord', 'Arbeitsjacke aus Cord', 'cord', '#5f4a36');
  w('arbeitsjacke', 'chorejackemoleskin', 'Arbeitsjacke aus Moleskin', 'moleskin', '#3b4a5f');
  w('wachsjacke', 'wachsjackeoliv', 'Jacke aus gewachster Baumwolle', 'wachs', '#4b4a33');
  w('fieldjacket', 'fieldjacketwachs', 'Feldjacke, gewachst', 'wachs', '#2e3a44');
  w('caban', 'cabankamel', 'Cabanjacke aus Kamelhaar', 'kamelhaar', '#b68a58');
  w('daunenweste', 'daunenwestematt', 'Steppweste, matt', 'mikrofaser', '#2d3340');
  w('daunenjacke', 'daunenjackeglanz', 'Daunenjacke, glänzend', 'nylon', '#5c1f2e');
  w('softshell', 'hardshell', 'Hardshelljacke', 'ripstop', '#c4552d');
  w('trainingsjacke', 'trainingsjackevelours', 'Trainingsjacke aus Samt', 'samt', '#3a2440');
  n('wolloverhemd', 'lodenjacke', 'Lodenjacke mit Stehkragen', 'loden', '#4a5544', { hs: { t: 'steh', h: .04, offen: .005 }, leiste: { b: .038, n: 6, r: .0095, farbe: '#8a6a44', d: .003 }, taschen: [{ art: 'patte', x: .15, y: -.47, b: .15, h: .055 }] });
  n('steppblazer', 'wollgilet', 'Wollweste mit Stehkragen', 'wollflanell', '#6a6d74', { form: 'rund', tief: .065, steppung: null, hs: { t: 'steh', h: .05, offen: .004 }, zip: { farbe: '#b5b2ab' } });
  n('daunenjacke', 'daunenkapuze', 'Daunenjacke mit Kapuze', 'daune', '#3a4a3f', { hs: { t: 'kapuze', gr: .85 }, lang: .72 });
  n('daunenjacke', 'daunenkurz', 'Kurze Daunenjacke', 'daune', '#d9cdb8', { schulter: .225, lang: .54, saum: .285 });

  // Mäntel
  w('mantel', 'mantelkamel', 'Mantel aus Kamelhaar', 'kamelhaar', '#b88b55');
  w('mantel', 'mantelkaschmir', 'Kaschmirmantel', 'kaschmir', '#2b2e38');
  w('mantelschmal', 'covertcoat', 'Mantel aus Cavalry-Twill', 'cavalry', '#a08c68', { revers: { ...P('mantelschmal').revers, kstoff: 'samt', kton: '#4a3322' } });
  w('mantelzweireihig', 'ulster', 'Ulster aus Donegal-Tweed', 'donegal', '#5b5750');
  w('mantelzweireihig', 'mantelhahnentritt', 'Mantel mit Hahnentritt', 'mantelwolle', '#e6ddcc', {}, m('hahnentritt', '#2a2624'));
  w('chesterfield', 'chesterfieldfischgrat', 'Chesterfieldmantel mit Fischgrat', 'fischgratfein', '#50535b');
  w('trenchcoat', 'trenchleder', 'Trenchcoat aus Leder', 'nappa', '#3a2a22');
  w('trenchcoat', 'trenchwolle', 'Trenchcoat aus Wolle', 'wollflanell', '#4a4e59');
  w('balmacaan', 'balmacaanfischgrat', 'Raglanmantel mit Fischgrat', 'fischgrat', '#6a6660');
  w('carcoat', 'regenmanteltechnik', 'Regenmantel, leicht', 'mikrofaser', '#4b4f45');
  w('kurzmantel', 'kurzmantelloden', 'Lodenmantel, kurz', 'loden', '#3f4b3f');
  w('wickelmantel', 'wickelmantelalpaka', 'Wickelmantel aus Alpaka', 'alpaka', '#d8cbb8');
  w('kragenlosmantel', 'kragenlosboucle', 'Kragenloser Mantel aus Bouclé', 'boucle', '#ddd3c6');
  w('parka', 'parkawachs', 'Parka aus gewachster Baumwolle', 'wachs', '#2f3a35');
  w('dufflecoat', 'dufflewalk', 'Dufflecoat, marineblau', 'loden', '#26304a');
  n('mantel', 'mantelweit', 'Wollmantel, weit geschnitten', 'mantelwolle', '#8d8a86', { schulter: .268, brust: .335, saum: .36, lang: 1.14, cuff: .088 });
  n('mantel', 'mantellang', 'Mantel, lang und schlicht', 'kaschmir', '#1f2024', { lang: 1.2, saum: .345, kante: { knoepfe: [[0, -.36], [0, -.52]], r: .012 }, taschen: [{ art: 'paspel', x: .18, y: -.64, b: .17, w: 1.2 }] });

  // Anzughosen: passen zu den Sakkos oben
  w('anzughose', 'anzughosekammgarn', 'Anzughose aus Kammgarn', 'kammgarn', '#1f2740');
  w('anzughoseslim', 'anzughosepick', 'Anzughose, Pick-and-Pick', 'pickpick', '#4b5261');
  w('anzughoseslim', 'anzughosetropical', 'Sommerhose aus leichter Wolle', 'tropical', '#8a8d95');
  w('anzughoseslim', 'anzughosereise', 'Reisehose, knitterarm', 'mikrofaser', '#2a2c33');
  w('anzughose', 'anzughosekreide', 'Anzughose mit Kreidestreifen', 'wollflanell', '#3a3e49', {}, m('kreide', '#c9ccd4'));
  w('anzughoseumschlag', 'flanellhose', 'Flanellhose mit Umschlag', 'wollflanell', '#7a7c82');
  w('anzughoseslim', 'frescohose', 'Frescohose, luftig', 'fresco', '#5d6472');
  w('anzughose', 'cavalryhose', 'Hose aus Cavalry-Twill', 'cavalry', '#b39c74');
  w('anzughoseumschlag', 'tweedhose', 'Tweedhose mit Umschlag', 'donegal', '#6b6253');
  w('smokinghose', 'smokinghosemohair', 'Smokinghose, Mohairwolle', 'mohairwolle', '#141416');
  n('anzughose', 'anzughosehoch', 'Hose mit hohem Bund', 'kammgarn', '#4a4d55', { bund: .192, huefte: .262, knie: .126, saum: .104, schritt: .315, bundh: .06, ohneSchlaufen: 1, seitschnalle: 1, umschlag: .042 });
  n('anzughoseslim', 'anzughosekurz', 'Anzughose, 7/8', 'tropical', '#39415a', { lang: .96, knie: .1, saum: .086 });
  // Chinos und Freizeithosen
  w('chino', 'chinostretch', 'Chino mit Stretch', 'popelinestretch', '#8f8468');
  w('chinoschmal', 'moleskinhose', 'Moleskinhose', 'moleskin', '#5b4a38');
  w('cordhose', 'breitcordhose', 'Breitcordhose', 'breitcord', '#8a5f2f');
  w('chinofalte', 'leinenfalte', 'Leinenhose mit Bundfalten', 'leinen', '#cfc2a4');
  w('chinoschmal', 'seersuckerhose', 'Seersuckerhose', 'seersucker', '#eef0f0', {}, m('laengs', '#8ea8c8'));
  w('kordelhose', 'reisehose', 'Reisehose mit Kordelzug', 'mikrofaser', '#33363d');
  w('leinenhose', 'musselinhose', 'Weite Hose aus Musselin', 'musselin', '#a9b09a');
  w('jogginghose', 'terryhose', 'Jogginghose aus French Terry', 'frenchterry', '#d3c8b2');
  w('cargohose', 'cargoripstop', 'Cargohose aus Ripstop', 'ripstop', '#3a3d3f');
  w('leggings', 'yogahose', 'Yogahose', 'interlock', '#4a3a4c');
  w('chinoschmal', 'wanderhose', 'Wanderhose', 'ripstop', '#6a6857');
  n('chino', 'chinoweit', 'Chino, weit geschnitten', 'chino', '#a79a7c', { huefte: .272, knie: .148, saum: .135, lage: .115, schritt: .3, bundfalte: 1 });
  // Damenhosen
  w('weitehose', 'satinhose', 'Weite Hose aus Satin', 'satin', '#26272c');
  w('zigarettenhose', 'zigarettenkaro', 'Zigarettenhose mit Karo', 'wollmeliert', '#a7a49d', {}, m('glencheck', '#45423f'));
  w('marlenehose', 'marleneflanell', 'Marlenehose aus Flanell', 'wollflanell', '#8a8880');
  w('culotte', 'culotteleinen', 'Culotte aus Leinen', 'leinen', '#d9cdb2');
  w('lederhose', 'lederhosebraun', 'Hose aus Nappaleder', 'nappa', '#4a2f22');
  w('palazzo', 'palazzoplissee', 'Palazzohose, gemustert', 'crepe', '#efe6d4', {}, m('ikat', '#2f5b86'));
  n('weitehose', 'paperbaghose', 'Paperbag-Hose', 'lyocell', '#7f7357', { huefte: .262, knie: .118, saum: .088, lage: .104, lang: .97, gummi: 1, kordel: 'haupt', bundh: .06, falte: 0 });

  // Jeans und Shorts
  w('jeans', 'jeansroh', 'Jeans aus rohem Denim', 'rohdenim', '#1f2a45', { wasch: 0 });
  w('jeansslim', 'jeansgrau', 'Jeans, grau', 'denim', '#5b5f66', { faden: '#8a8d92' });
  w('jeansweit', 'jeansecru', 'Weite Jeans, naturweiss', 'denimhell', '#ece4d2', { wasch: 0, faden: '#cdbf9f' });
  w('schwarzejeans', 'jeansverwaschen', 'Jeans, schwarz verwaschen', 'denimhell', '#4b4c50', { wasch: .6, faden: '#77787c' });
  n('jeans', 'jeanskonisch', 'Jeans, konisch', 'denim', '#34456a', { huefte: .262, knie: .122, saum: .086, lang: 1.0, wasch: .4 });
  n('jeansweit', 'marlenejeans', 'Jeans mit hohem Bund, weit', 'denim', '#2f3e60', { bund: .182, huefte: .255, schritt: .31, knie: .142, saum: .158, lang: 1.08, wasch: .2 });
  w('bermuda', 'leinenbermuda', 'Bermuda aus Leinen', 'leinen', '#c9bb98');
  w('shorts', 'cordshorts', 'Cordshorts', 'feincord', '#8c5a3a');
  w('shorts', 'seersuckershorts', 'Seersuckershorts', 'seersucker', '#eef0f0', {}, m('laengs', '#8ea8c8'));
  w('leinenshorts', 'sweatshorts', 'Sweatshorts', 'frenchterry', '#a6a9ad');
  w('sportshorts', 'laufshorts', 'Laufshorts', 'ripstop', '#1f2227');

  // Röcke
  w('bleistiftrock', 'bleistiftleder', 'Bleistiftrock aus Nappaleder', 'nappa', '#1b1a1c');
  w('bleistiftrock', 'bleistifttweed', 'Bleistiftrock aus Tweed', 'donegal', '#8b7f72');
  w('kostuemrock', 'kostuemflanell', 'Kostümrock aus Flanell', 'wollflanell', '#77787e');
  w('arock', 'arockcord', 'A-Linien-Rock aus Cord', 'feincord', '#7a4a2c');
  w('midirock', 'midirockkaro', 'Midirock mit Karo', 'wollflanell', '#8f8a80', {}, m('ueberkaro', '#3d3b39'));
  w('satinrock', 'satinrockleo', 'Satinrock mit Leomuster', 'satin', '#b98f5d', {}, m('leo', '#2a1d14'));
  w('faltenrock', 'plisseesatin', 'Plisseerock, schimmernd', 'satin', '#8a7f9a');
  w('minirock', 'paillettenrock', 'Minirock mit Pailletten', 'pailletten', '#3a3a44');
  w('tellerrock', 'tellerjacquard', 'Tellerrock aus Jacquard', 'jacquard', '#2c3a5c');
  w('maxirock', 'maxirockblumen', 'Maxirock mit Blumen', 'crepe', '#26304a', {}, m('millefleurs', '#e6c6b4'));
  n('bleistiftrock', 'strickrock', 'Strickrock, midi', 'rippstrick', '#a08c78', { lang: .8, saum: .23, schlitz: null, gummi: 1 });
  n('minirock', 'tennisrock', 'Tennisrock', 'sportstoff', '#f3f3f1', { lang: .36, saum: .31, huefte: .255, plissee: { per: .04, d: .005 } });

  // Kleider
  w('etuikleid', 'etuischwarz', 'Kleines Schwarzes', 'crepe', '#161618');
  w('etuikleid', 'etuitweed', 'Etuikleid aus Bouclé', 'boucle', '#cfc4b8');
  w('etuiarm', 'etuiflanell', 'Etuikleid aus Wollflanell', 'wollflanell', '#55585f');
  w('etuiarm', 'samtkleid', 'Samtkleid', 'samt', '#1f3b34');
  w('blazerkleid', 'blazerkleidweiss', 'Blazerkleid aus Crêpe', 'crepe', '#f0e9dc');
  w('hemdkleid', 'hemdkleidstreif', 'Hemdblusenkleid, gestreift', 'popeline', '#f5f4f0', {}, m('laengs', '#5b7ba6'));
  w('hemdkleid', 'hemdkleidlyocell', 'Hemdblusenkleid aus Lyocell', 'lyocell', '#6d7a5e');
  w('wickelkleid', 'wickelkleidblumen', 'Wickelkleid mit Blüten', 'crepedechine', '#26304a', {}, m('millefleurs', '#e3b7a8'));
  w('wickelkleid', 'wickelkleidjersey', 'Wickelkleid aus Jersey', 'interlock', '#1f2024');
  w('strickkleid', 'strickkleidmerino', 'Rollkragenkleid aus Merino', 'merino', '#3b3f4a');
  w('tshirtkleid', 'strickkleidmilano', 'Kleid aus Milano-Jersey', 'milano', '#26304a');
  w('kleid', 'leinenkleid', 'Leinenkleid', 'leinen', '#c9b79a');
  w('abendkleid', 'abendkleidsamt', 'Abendkleid aus Samt', 'samt', '#4a1628');
  w('tuellkleid', 'festkleiddupion', 'Festkleid aus Dupionseide', 'dupion', '#26406b');
  w('tuellkleid', 'festkleidorganza', 'Festkleid aus Organza', 'organza', '#c9d3dd');
  w('slipdress', 'slipdressseide', 'Slipkleid aus Seide', 'crepedechine', '#2a3a34');
  w('maxikleid', 'maxikleidblumen', 'Maxikleid mit grossen Blumen', 'viskose', '#f0e6d4', {}, m('blumen', '#c4553d'));
  w('volantkleid', 'volantkleidtupfen', 'Kleid mit Volants, gepunktet', 'crepe', '#7a2230', {}, m('tupfen', '#f1e8da'));
  n('slipdress', 'cocktailkleid', 'Cocktailkleid', 'crepe', '#5c1a2b', { lang: .92, saum: .235, huefte: .236, hueftY: .6, taille: .19, schulter: .12, tiefH: .12, tief: .15, form: 'herz', traeger: 1, wellen: null });
  n('polokleid', 'tenniskleid', 'Tenniskleid', 'sportstoff', '#f4f4f2', { aermel: 0, schulter: .17, brust: .225, taille: .2, saum: .3, lang: .8, leiste: { b: .03, bis: .13, n: 3, von: .02 }, manschette: 0 });
}
