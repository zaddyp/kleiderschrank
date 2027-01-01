// Typen, Farben und Beispieldaten. Alles frei erfunden oder allgemein bekannt, keine Händlerdaten.
import { MUSTER as M3 } from './stoffe.js';
export const ZONEN = { oben: 'Oberteile', schicht: 'Jacken und Mäntel', unten: 'Hosen und Röcke', ganz: 'Kleider', schuhe: 'Schuhe', acc: 'Accessoires' };
// ort: wohin ein Stück ohne feste Wahl kommt
export const TYPEN = {
  tshirt: { name: 'T-Shirt', zone: 'oben', ort: 'boden' }, hemd: { name: 'Hemd, Bluse', zone: 'oben', ort: 'stange' }, pullover: { name: 'Pullover', zone: 'oben', ort: 'boden' },
  blazer: { name: 'Blazer', zone: 'schicht', ort: 'stange' }, jacke: { name: 'Jacke', zone: 'schicht', ort: 'stange' }, mantel: { name: 'Mantel', zone: 'schicht', ort: 'stange' },
  hose: { name: 'Hose', zone: 'unten', ort: 'stange' }, jeans: { name: 'Jeans', zone: 'unten', ort: 'boden' }, shorts: { name: 'Shorts', zone: 'unten', ort: 'schub' }, rock: { name: 'Rock', zone: 'unten', ort: 'stange' },
  kleid: { name: 'Kleid', zone: 'ganz', ort: 'stange' },
  sneaker: { name: 'Sneaker', zone: 'schuhe', ort: 'schuhe' }, boots: { name: 'Stiefel', zone: 'schuhe', ort: 'schuhe' }, halbschuh: { name: 'Halbschuh, Pumps', zone: 'schuhe', ort: 'schuhe' }, sandale: { name: 'Sandale', zone: 'schuhe', ort: 'schuhe' },
  tasche: { name: 'Tasche', zone: 'acc', ort: 'boden' }, schal: { name: 'Schal', zone: 'acc', ort: 'schub' }, muetze: { name: 'Mütze, Hut', zone: 'acc', ort: 'schub' }, guertel: { name: 'Gürtel', zone: 'acc', ort: 'schub' }, krawatte: { name: 'Krawatte', zone: 'acc', ort: 'stange' },
  brille: { name: 'Brille', zone: 'acc', ort: 'schub' }, schmuck: { name: 'Uhr, Schmuck', zone: 'acc', ort: 'schub' }, waesche: { name: 'Wäsche, Socken', zone: 'acc', ort: 'schub' },
};
export const MUSTER = Object.fromEntries(Object.entries(M3).map(([k, m]) => [k, m.name]));
export const SAISON = { ganz: 'Ganzjährig', warm: 'Frühling und Sommer', kalt: 'Herbst und Winter' };
export const ANLASS = { alltag: 'Alltag', arbeit: 'Arbeit', abend: 'Ausgang', sport: 'Sport' };
export const MODULE = { stange: 'Kleiderstange', doppel: 'Zwei Stangen', boden: 'Tablare', schub: 'Schubladen', schuhe: 'Schuhregal' };
export const HOLZ = { eiche: { name: 'Eiche', f: '#d2b48e', d: '#b08d63' }, nuss: { name: 'Nussbaum', f: '#6d4630', d: '#523322' }, weiss: { name: 'Weiss', f: '#eeebe6', d: '#d6d1c9' }, schwarz: { name: 'Schwarz', f: '#2c2a2b', d: '#1c1a1b' } };

export const SCHRANK = { b: 300, h: 236, t: 60, holz: 'eiche', module: [{ typ: 'stange', b: 34 }, { typ: 'boden', b: 22 }, { typ: 'doppel', b: 28 }, { typ: 'schuhe', b: 16 }] };
/** Standardfiguren: übliche Masse, ein Tipp in «Meine Figur» stellt sie ein. Haut, Haar- und Augenfarbe bleiben */
export const STANDARD = { weiblich: { name: 'Standard Frau', groesse: 166, schulter: 39, brust: 90, taille: 73, huefte: 98, frisur: 'lang' }, maennlich: { name: 'Standard Mann', groesse: 179, schulter: 46, brust: 100, taille: 86, huefte: 100, frisur: 'mittel' } };
/** Freiwillige Zusatzmasse in cm, etwa aus dem Körperscan: [von, bis] */
export const ZUSATZMASSE = { hals: [26, 56], oberarm: [18, 56], oberschenkel: [36, 92], wade: [24, 62], beinlaenge: [60, 104], armlaenge: [38, 76] };
export const KOERPER = { groesse: 166, schulter: 39, brust: 90, taille: 73, huefte: 98, haut: '#dcab8a', haar: '#3a2a22', frisur: 'lang', figur: 'weiblich', augen: 'braun' };
export const FIGUREN = { weiblich: 'Frau', maennlich: 'Mann' }, AUGEN = { braun: { name: 'Braun', f: '#6b4423' }, gruen: { name: 'Grün', f: '#6f8a55' }, blau: { name: 'Blau', f: '#5b86ad' }, grau: { name: 'Grau', f: '#8b959c' } };
export const FRISUREN = { kurz: 'Kurz', mittel: 'Mittel', lang: 'Lang' };
/** Natürliche Haarfarben und Hauttöne */
export const HAARE = { '#14110f': 'Schwarz', '#3a2a22': 'Dunkelbraun', '#6b4a32': 'Braun', '#8f6a45': 'Hellbraun', '#a8854f': 'Dunkelblond', '#d6b67c': 'Blond', '#96482a': 'Rot', '#8f8d8b': 'Grau', '#dedad4': 'Weiss' };
export const HAUT = { '#f3d3bd': 'Sehr hell', '#e8bf9f': 'Hell', '#dcab8a': 'Hell, warm', '#c98f6b': 'Mittel', '#a9714c': 'Gebräunt', '#7f5033': 'Dunkel', '#4f3021': 'Sehr dunkel' };
/** Nächste Farbe aus einer Liste */
const nah = (f, L) => { const z = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16)), a = z(f); return Object.keys(L).sort((p, q) => z(p).reduce((s, v, i) => s + (v - a[i]) ** 2, 0) - z(q).reduce((s, v, i) => s + (v - a[i]) ** 2, 0))[0]; };
/** Aussehen prüfen und frühere Angaben (mehr Frisuren, freie Farben, «Neutral») auf die heutige Auswahl legen */
export function aussehen(k = {}) {
  const alt = String(k.frisur || ''), lang = /^(lang|zopf|geflochten)$/.test(alt), figur = Object.hasOwn(FIGUREN, k.figur) ? k.figur : k.figur ? lang || /^bob|dutt/.test(alt) ? 'weiblich' : 'maennlich' : KOERPER.figur, farbe = (f, L, s) => /^#[0-9a-f]{6}$/i.test(f || '') ? nah(f, L) : s;
  return { figur, frisur: Object.hasOwn(FRISUREN, alt) ? alt : lang ? 'lang' : /^bob|dutt/.test(alt) || alt === 'kurzwild' && figur === 'maennlich' ? 'mittel' : alt ? 'kurz' : KOERPER.frisur, haar: farbe(k.haar, HAARE, KOERPER.haar), haut: farbe(k.haut, HAUT, KOERPER.haut), augen: Object.hasOwn(AUGEN, k.augen) ? k.augen : k.augen === 'hellblau' ? 'blau' : 'braun' };
}

const k = (id, name, typ, farbe, x = {}) => ({ id, name, typ, farbe, muster: 'uni', saison: 'ganz', anlass: ['alltag'], preis: 0, getragen: 0, zuletzt: null, beispiel: true, ...x });
export const BEISPIELE = [
  k('b1', 'Weisses T-Shirt', 'tshirt', '#f3f1ec', { vorlage: 'tshirt', preis: 25, getragen: 31, groesse: 'M' }),
  k('b2', 'Ringelshirt', 'tshirt', '#e9e4d8', { vorlage: 'longsleeve', muster: 'streifen', farbe2: '#26324c', preis: 39, getragen: 18, saison: 'warm', groesse: 'M' }),
  k('b3', 'Schwarzes T-Shirt', 'tshirt', '#232225', { vorlage: 'tshirttasche', preis: 25, getragen: 40, groesse: 'M' }),
  k('b4', 'Oxfordhemd', 'hemd', '#a9c3de', { vorlage: 'oxfordhemd', preis: 79, getragen: 22, anlass: ['alltag', 'arbeit'], groesse: 'M' }),
  k('b5', 'Weisses Hemd', 'hemd', '#f7f6f3', { vorlage: 'hemd', preis: 89, getragen: 14, anlass: ['arbeit', 'abend'], groesse: 'M' }),
  k('b6', 'Karohemd', 'hemd', '#a63a34', { vorlage: 'flanellhemd', muster: 'karo', farbe2: '#2a2530', preis: 59, getragen: 9, saison: 'kalt', groesse: 'M' }),
  k('b7', 'Zopfpullover', 'pullover', '#d9b978', { vorlage: 'zopfpullover', preis: 110, getragen: 16, saison: 'kalt', groesse: 'L' }),
  k('b8', 'Dunkelgrüner Rollkragen', 'pullover', '#2f4f42', { vorlage: 'rollkragen', preis: 95, getragen: 11, saison: 'kalt', anlass: ['alltag', 'arbeit'], groesse: 'M' }),
  k('b9', 'Marineblauer Blazer', 'blazer', '#25304a', { vorlage: 'blazer', preis: 199, getragen: 8, anlass: ['arbeit', 'abend'], groesse: '50' }),
  k('b10', 'Bordeaux Blazer', 'blazer', '#7a1f35', { vorlage: 'blazer1', stoff: 'samt', preis: 179, getragen: 2, anlass: ['abend'], groesse: '50' }),
  k('b11', 'Kamelmantel', 'mantel', '#b98a55', { vorlage: 'wickelmantel', preis: 289, getragen: 21, saison: 'kalt', anlass: ['alltag', 'arbeit', 'abend'], groesse: '50' }),
  k('b12', 'Jeansjacke', 'jacke', '#5b7ca3', { vorlage: 'jeansjacke', preis: 99, getragen: 26, saison: 'warm', groesse: 'M' }),
  k('b13', 'Dunkle Jeans', 'jeans', '#2d3b57', { vorlage: 'jeans', preis: 119, getragen: 52, groesse: '32/32' }),
  k('b14', 'Helle Jeans', 'jeans', '#8fabc8', { vorlage: 'mom', preis: 99, getragen: 24, saison: 'warm', groesse: '32/32' }),
  k('b15', 'Graue Wollhose', 'hose', '#6f7076', { vorlage: 'anzughose', stoff: 'wollmeliert', preis: 129, getragen: 12, anlass: ['arbeit', 'abend'], groesse: '48' }),
  k('b16', 'Beige Chino', 'hose', '#cdb48c', { vorlage: 'chino', preis: 79, getragen: 19, anlass: ['alltag', 'arbeit'], groesse: '48' }),
  k('b17', 'Leinenshorts', 'shorts', '#dcd3bf', { vorlage: 'leinenshorts', preis: 49, getragen: 7, saison: 'warm', groesse: 'M' }),
  k('b18', 'Plisseerock', 'rock', '#8a5a78', { vorlage: 'faltenrock', preis: 69, getragen: 5, anlass: ['alltag', 'abend'], groesse: '38' }),
  k('b19', 'Punktekleid', 'kleid', '#2b3a63', { vorlage: 'kleid', muster: 'punkte', farbe2: '#f2ece0', preis: 89, getragen: 6, saison: 'warm', anlass: ['alltag', 'abend'], groesse: '38' }),
  k('b20', 'Weisse Sneaker', 'sneaker', '#f1efea', { vorlage: 'sneaker', preis: 110, getragen: 60, groesse: '42' }),
  k('b21', 'Rote Sneaker', 'sneaker', '#b5313a', { vorlage: 'sneakercanvas', preis: 95, getragen: 13, groesse: '42' }),
  k('b22', 'Braune Stiefeletten', 'boots', '#6b4028', { vorlage: 'chelsea', preis: 189, getragen: 28, saison: 'kalt', anlass: ['alltag', 'arbeit', 'abend'], groesse: '42' }),
  k('b23', 'Ledertasche', 'tasche', '#8c5630', { vorlage: 'handtasche', preis: 149, getragen: 33, anlass: ['alltag', 'arbeit'] }),
  k('b24', 'Wollschal', 'schal', '#a5333f', { vorlage: 'schal', preis: 45, getragen: 17, saison: 'kalt' }),
  k('b25', 'Graue Mütze', 'muetze', '#8b8a90', { vorlage: 'muetze', preis: 29, getragen: 20, saison: 'kalt' }),
];
export const LOOKS = [
  { id: 'l1', name: 'Bürotag im Herbst', anlass: 'arbeit', teile: ['b5', 'b9', 'b15', 'b22'], beispiel: true },
  { id: 'l2', name: 'Samstag in der Stadt', anlass: 'alltag', teile: ['b2', 'b12', 'b14', 'b20'], beispiel: true },
  { id: 'l3', name: 'Kalter Abend', anlass: 'abend', teile: ['b7', 'b11', 'b13', 'b22', 'b24'], beispiel: true },
];
// Erfundene Einträge, um das Übernehmen per Nummer auszuprobieren (Prüfziffern der Codes stimmen, Präfix 2 ist für interne Codes reserviert)
export const TESTKATALOG = [
  { nr: '1234/567/800', ean: '2000000000015', marke: 'Musterlabel', name: 'Kurzmantel mit Karo', typ: 'mantel', farbe: '#7d6a58', farbe2: '#3a2f2a', muster: 'karo', preis: 129, material: '60 % Wolle, 40 % Polyester', pflege: 'Chemische Reinigung' },
  { nr: '2345/678/250', ean: '2000000000022', marke: 'Musterlabel', name: 'Leinenhemd', typ: 'hemd', farbe: '#e8d9c0', muster: 'uni', preis: 49.9, material: '100 % Leinen', pflege: '30 Grad' },
  { nr: '3456/789/600', ean: '2000000000039', marke: 'Musterlabel', name: 'Rippstrickkleid', typ: 'kleid', farbe: '#9c4a5a', muster: 'strick', preis: 59.9, material: '80 % Viskose, 20 % Polyamid', pflege: '30 Grad, liegend trocknen' },
];
