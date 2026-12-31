// Stile der Sammlung und ganze Anzüge. Ein Stück darf mehrere Stile haben.
export const STILE = { business: 'Business', bcasual: 'Business Casual', smart: 'Smart Casual' };
const L = s => s.trim().split(/\s+/), LISTE = {
  business: L(`hemd hemdslim hemdhai hemdumschlag hemdverdeckt hemdstreifen hemdnadel hemdkontrast hemdfeinkaro smokinghemd twillhemd businessbluse seidenbluse bluse schluppenbluse blusevauschnitt merinov pullunderfein strickweste rollkragen
    blazer blazer1 zweireiher smoking gilet sakkoslim sakkodrei sakkonadel sakkoglencheck fischgratsakko samtsakko dinnerjacket damenblazer spitzblazer longblazer westezweireihig
    mantel mantelzweireihig trenchcoat tweedmantel chesterfield mantelschmal kurzmantel polomantel balmacaan carcoat kragenlosmantel glencheckmantel steppmantel
    anzughose smokinghose anzughoseslim anzughosenadel anzughosecheck anzughoseumschlag bundfaltenhose zigarettenhose marlenehose
    bleistiftrock bleistiftnadel kostuemrock midirock etuikleid etuiarm blazerkleid
    derby oxford oxfordbraun wholecut monk doppelmonk halbbrogue lackschuh pumps kittenpumps chelsea
    aktentasche aktenschmal laptoptasche dokumentenmappe businesstote handtasche
    guertelschwarz guertelbraun guertelcognac guertelplatte guertelkroko guertelschmal
    krawatte krawattestreif krawattebordeaux krawattepunkte krawattekaro krawattegrenadine krawattesilber krawattepaisley krawatteschmal krawattebreit krawattemattseide fliege fliegegross fliegeschmal fliegespitz schleife einstecktuch einstecktuchmuster einstecktuchgerade einstecktuchbausch klammer mknoepfe mknoepfegold hosentraeger
    uhr uhrstahl uhrschlicht perlenkette kaschmirschal seidenschal handschuhe anzugsocken`),
  bcasual: L(`oxfordhemd hemdslim hemdvichy hemdstreifen buttondown buttondownstreif twillhemd chambrayhemd leinenhemd cordhemd businessbluse bluse blusevauschnitt wickelbluse
    polo pololang poloslim polokontrast pololangpique polostrick polozip polodame
    pullover pulloverv rollkragen cardigan merinorund merinov halfzip kaschmirpullover pullunderfein strickweste schalcardigan strickblazer polopullover troyer twinset
    tweedsakko leinensakko boucleblazer blazer fischgratsakko goldknopfblazer zweireihergold hopsacksakko cordsakko jerseysakko seersuckersakko longblazer damenblazer tweedweste
    mantel wickelmantel trenchcoat kurzmantel balmacaan carcoat kurztrench kragenlosmantel mantelschmal steppmantel caban
    chino chinoschmal cordhose weitehose culotte chinofalte chinoumschlag chinostein chinomarine wollchino feincordhose kordelhose gurkhahose bundfaltenhose anzughoseslim zigarettenhose
    bleistiftrock arock midirock satinrock faltenrock hemdkleid wickelkleid strickkleid etuiarm
    derby brogue loafer schnallenloafer pennyloafer quastenloafer derbywild monk ballerina blockpumps kittenpumps chelsea chelseawild chukka broguestiefel stiefelette
    umhaengetasche shopper aktentasche businesstote laptoptasche businessrucksack lederrucksack
    guertel guertelbraun guertelcognac guertelwild guertelflecht guertelnaht guertelschmal
    strickkrawatte krawattewolle krawattestrickgerade krawattepunkte krawatteleinen krawattemattseide schleife fliegestrick einstecktuch einstecktuchmuster einstecktuchbausch uhr uhrstahl uhrschlicht hosentraeger schal schalkaro kaschmirschal seidentuch handschuhe handschuhwild anzugsocken`),
  smart: L(`tshirtfein henley leinenhemd stehkragenhemd ueberhemd jeanshemd chambrayhemd cordhemd seersuckerhemd leinenkurz kurzarmhemd buttondown hemdvichy tunika
    polo poloslim polotasche polostreifen polozip polostrick polooffen polokontrast polodame pololang
    pullover rollkragen zopfpullover cardigan merinorund halfzip kaschmirpullover schalcardigan polopullover strickblazer
    leinensakko hopsacksakko cordsakko jerseysakko seersuckersakko tweedsakko goldknopfblazer longblazer
    harrington bomber wildlederblouson blousonfein wolloverhemd wachsjacke safarijacke caban steppblazer lederjacke fieldjacket daunenleicht steppjacke
    kurztrench dufflecoat carcoat
    chino chinoschmal chinofalte chinoumschlag chinostein chinomarine chinorost feincordhose cordhose leinenhose kordelhose gurkhahose jeans jeansslim schwarzejeans weissejeans shorts bermuda
    arock wickelrock jeansrockknopf midirock polokleid hemdkleid strickkleid slipdress
    sneaker ledersneakerbraun wildsneaker slipon loafer pennyloafer quastenloafer mokassin bootsschuh derbywild chukka chelsea chelseawild broguestiefel espadrille
    guertel guertelwild guertelflecht guertelstoffflecht guertelnaht stoffguertel guertelcognac
    weekender lederrucksack umhaengetasche businessrucksack uhr uhrstahl uhrschlicht sonnenbrille seidentuch schalkaro strickkrawatte krawatteleinen fliegestrick handschuhwild`),
};
export const STIL_IDS = Object.fromEntries(Object.entries(LISTE).map(([k, l]) => [k, new Set(l)]));
/** Vorschlag für den Anlass eines neuen Stücks */
export const anlassVon = id => { const s = k => STIL_IDS[k].has(id), a = [!s('business') && (s('bcasual') || s('smart')) && 'alltag', (s('business') || s('bcasual')) && 'arbeit', s('smart') && 'abend'].filter(Boolean); return a.length ? a : ['alltag']; };

const t = (typ, vorlage, name, x = {}) => ({ typ, vorlage, name, ...x }), sakko = (v, x) => t('blazer', v, 'Sakko', x), hose = (v, x) => t('hose', v, 'Hose', x), weste = (v, x) => t('blazer', v, 'Weste', x);
/** Ganze Anzüge: Alle Teile teilen Farbe, Stoff und Muster */
export const ANZUEGE = Object.fromEntries([
  ['anzugmarine', 'Anzug, zweiteilig', '#232d47', 'anzug', [sakko('blazer'), hose('anzughose')]],
  ['anzuggrau', 'Anzug, schmal geschnitten', '#5b616b', 'anzug', [sakko('sakkoslim'), hose('anzughoseslim')]],
  ['anzugschwarz', 'Schwarzer Anzug', '#1b1b1f', 'anzug', [sakko('sakkoslim'), hose('anzughoseslim')], { stile: ['business'] }],
  ['anzugdreiteilig', 'Anzug, dreiteilig', '#3a4356', 'anzug', [sakko('blazer'), weste('gilet'), hose('anzughose')]],
  ['anzugnadel', 'Nadelstreifenanzug', '#20283c', 'anzug', [sakko('sakkonadel'), hose('anzughosenadel')], { muster: 'nadel', farbe2: '#aab3c6' }],
  ['anzugglencheck', 'Glencheck-Anzug', '#b9bbbd', 'anzug', [sakko('sakkoglencheck'), hose('anzughosecheck')], { muster: 'glencheck', farbe2: '#4a4e57' }],
  ['anzugzweireiher', 'Zweireihiger Anzug', '#2b303b', 'anzug', [sakko('zweireiher'), hose('anzughoseumschlag')]],
  ['anzugflanell', 'Flanellanzug, drei Knöpfe', '#6a6c72', 'wollmeliert', [sakko('sakkodrei'), hose('anzughoseumschlag')], { stile: ['business', 'bcasual'] }],
  ['anzugtweed', 'Tweedanzug mit Weste', '#7a6a50', 'tweed', [sakko('tweedsakko'), weste('tweedweste'), hose('anzughoseumschlag')], { stile: ['bcasual', 'smart'] }],
  ['anzugleinen', 'Leinenanzug', '#cbb894', 'leinen', [sakko('leinensakko'), hose('chino')], { stile: ['bcasual', 'smart'] }],
  ['anzugbaumwolle', 'Baumwollanzug', '#5f6f86', 'chino', [sakko('hopsacksakko'), hose('chinoschmal')], { stile: ['bcasual', 'smart'] }],
  ['anzugcord', 'Cordanzug', '#6d4a2f', 'feincord', [sakko('cordsakko'), hose('feincordhose')], { stile: ['bcasual', 'smart'] }],
  ['anzugseersucker', 'Seersuckeranzug', '#eef0f0', 'seersucker', [sakko('seersuckersakko'), hose('chinoschmal')], { muster: 'laengs', farbe2: '#8ea8c8', stile: ['smart'] }],
  ['smokinganzug', 'Smoking', '#141416', 'anzug', [sakko('smoking'), hose('smokinghose')], { stile: ['business'] }],
  ['hosenanzug', 'Hosenanzug, tailliert', '#1f2430', 'anzug', [t('blazer', 'damenblazer', 'Blazer'), hose('zigarettenhose')], { stile: ['business', 'bcasual'] }],
  ['hosenanzugweit', 'Hosenanzug mit weiter Hose', '#c9bca6', 'gabardine', [t('blazer', 'spitzblazer', 'Blazer'), hose('marlenehose')], { stile: ['business', 'bcasual'] }],
  ['kostuem', 'Kostüm mit Bleistiftrock', '#2a2f3d', 'anzug', [t('blazer', 'damenblazer', 'Blazer'), t('rock', 'kostuemrock', 'Rock')], { stile: ['business'] }],
].map(([id, name, farbe, stoff, teile, x = {}]) => [id, { name, farbe, stoff, muster: 'uni', stile: ['business'], ...x, teile }]));
/** Teile eines Anzugs in der gewählten Ausführung */
export const garnitur = (id, w = {}) => { const A = ANZUEGE[id], q = { farbe: A.farbe, stoff: A.stoff, muster: A.muster, farbe2: A.farbe2, ...w }; return A.teile.map(p => ({ typ: p.typ, vorlage: p.vorlage, name: p.name, farbe: q.farbe, stoff: q.stoff, muster: q.muster, ...(q.farbe2 && { farbe2: q.farbe2 }) })); };
/** Krawatten, Fliegen und Einstecktücher gibt es in jeder Farbe und jedem Muster */
export const BINDER = { krawatte: 'Krawatte', krawatteschmal: 'Schmal', krawattebreit: 'Breit', krawattegrenadine: 'Grenadine', krawattewolle: 'Wolle', krawattestrickgerade: 'Strick', krawatteleinen: 'Leinen', krawattemattseide: 'Matte Seide', fliege: 'Fliege', fliegegross: 'Fliege, gross', fliegeschmal: 'Fliege, schmal', fliegespitz: 'Fliege, spitz', schleife: 'Zum Selbstbinden', fliegesamt: 'Samtfliege', fliegestrick: 'Strickfliege', einstecktuch: 'Einstecktuch', einstecktuchgerade: 'Einstecktuch, gerade', einstecktuchbausch: 'Einstecktuch, gebauscht' };
export const FARBEN = { Weiss: '#f6f4ef', Creme: '#ebe0c8', Beige: '#c9b391', Camel: '#b98a55', Cognac: '#a5642f', Braun: '#5a3a26', Schwarz: '#18181b', Anthrazit: '#3b3d44', Grau: '#7b7d84', Silber: '#b4b8bf', Marine: '#1f2b4a', Königsblau: '#2b4a9b', Himmelblau: '#8fb4da', Petrol: '#1f5560', Türkis: '#3aa3a0', Mint: '#a9d3bf', Smaragd: '#1f6b4c', Waldgrün: '#25423c', Oliv: '#6b6b3a', Salbei: '#9caf94', Gelb: '#e3c04a', Senf: '#c39326', Orange: '#d9742f', Terrakotta: '#b4532f', Rot: '#b3262e', Bordeaux: '#5c1a2b', Rosa: '#e3b0b9', Pink: '#cf4f86', Flieder: '#b7a3d0', Violett: '#5b3a78', Aubergine: '#3f2238' };
const HELL = f => { const [r, g, b] = [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16)); return r * .3 + g * .59 + b * .11; };
/** Passende zweite Farbe: heller Grund bekommt Marine, dunkler Grund Creme */
export const zweitfarbe = f => HELL(f) > 130 ? '#26304a' : '#ece3cf';
