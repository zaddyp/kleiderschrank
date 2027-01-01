// Wissensdatenbank: führt die Artikel zusammen, sucht darin und findet zu einem Kleidungsstück die passenden. Ohne Oberfläche.
// Neue Artikel kommen in wissen-stoffe.js, wissen-stuecke.js oder wissen-stil.js, auswertbare Werte in wissen-werte.js. ids bleiben fest, andere Seiten verlinken darauf.
import { STOFFE_W } from './wissen-stoffe.js';
import { STUECKE_W } from './wissen-stuecke.js';
import { MUSTER_W, STILE_W, REGELN_W, PFLEGE_W } from './wissen-stil.js';
import { STOFFWERTE } from './wissen-werte.js';
import { VORLAGEN } from './vorlagen.js';

/** Bereiche: [Name, Beschreibung, Titelbild, Überschriften der Absätze, Artikel] */
export const BEREICHE = {
  stoffe: ['Stoffe', 'Fasern, Gewebe und Leder', 'stoff-kaschmir', ['Was es ist', 'Griff und Wirkung', 'Geeignet für', 'Pflege'], STOFFE_W],
  stuecke: ['Kleidungsstücke', 'Merkmale, Sitz und Kombinationen', 'stueck-trenchcoat', ['Was es ausmacht', 'So sitzt es', 'Passt zu', 'Gut zu wissen'], STUECKE_W],
  muster: ['Muster und Farben', 'Erkennen und kombinieren', 'farbe-farbkreis', null, MUSTER_W],
  stile: ['Styles und Anlässe', 'Dresscodes, Feste und Looks', 'stil-business', ['Worum es geht', 'Das gehört dazu', 'Lieber nicht', 'Tipp'], STILE_W],
  regeln: ['Do’s & Don’ts', 'So passt es und was stört', 'regel-guertel-schuhe', ['So passt es', 'Das stört', 'Warum'], REGELN_W],
  pflege: ['Pflege und Passform', 'Waschen, reparieren, messen', 'pflege-schuhe', ['So geht es', 'Achtung', 'Gut zu wissen'], PFLEGE_W],
};
const KOPF = { muster: ['Woran man es erkennt', 'So trägt man es', 'Gut zu wissen'], farbe: ['Worum es geht', 'So geht es', 'Gut zu wissen'] };
/** Alle Artikel: { id, b: Bereich, g: Gruppe, t: Titel, k: Kurztext, x: [[Überschrift, Text]], m: Modell, s: verwandte ids, v: Kürzel, typ } */
export const ARTIKEL = Object.entries(BEREICHE).flatMap(([b, [, , , kopf, L]]) => L.map(([id, g, t, k, x, m, s = [], v = [], typ = '']) => ({ id, b, g, t, k, x: x.map((y, i) => [(kopf || KOPF[id.split('-')[0]])[i], y]), m, s, v: b === 'stuecke' && m.v ? [m.v, ...v] : v, typ })));
const NACH = new Map(ARTIKEL.map(a => [a.id, a])), VORLAGE = new Map(), TYP = new Map(), MUSTER = new Map();
for (const a of ARTIKEL) { if (a.b === 'stuecke') { a.v.forEach(v => VORLAGE.set(v, a)); if (a.typ) TYP.set(a.typ, a); } if (a.b === 'muster') a.v.forEach(v => MUSTER.set(v, a)); }
export const artikel = id => NACH.get(id);
/** Varianten der Sammlung ohne eigenen Eintrag: zuerst nach dem Wort im Kürzel, sonst nach dem längsten gleichen Anfang, zum Beispiel anzughosekammgarn nach anzughose */
const NAME = [[/^handschuh/, 'handschuhe'], [/socken/, 'socken'], [/^halfzip|^troyer/, 'troyer'], [/breton|longsleeve|rollishirt|uboot|^henley/, 'longsleeve'], [/^polo|rugby|sweatpolo/, 'polo'], [/seidentop/, 'top'], [/leinenstreif/, 'leinenhemd'], [/^flanell(hemd|glen)|^ueberhemd/, 'flanellhemd'], [/^schluppe|^blusen?(?!kleid)|^puffbluse|^tunika/, 'bluse'], [/^smoking(?!hemd|schal)/, 'smoking'], [/^smokinghemd/, 'businesshemd'],
  [/^cardigan|strickweste|kurzcardigan|strickmantel|twinset/, 'cardigan'], [/alpakapulli|fairisle|patentpulli|perlpull/, 'grobstrick'], [/tweedsakko|sakkodonegal|sakkogunclub/, 'tweedsakko'], [/sakkobaumwolle|sakkobreitcord|sakkowalk|sakkoleinen|sakkowildleder|stehkragenjacke/, 'weiches-sakko'], [/boucledunkel|kragenlosblazer/, 'boucle-jacke'], [/blazersatin|kurzblazer|oversizeblazer|longblazer|milanoblazer/, 'damenblazer'], [/^gilet|wollgilet/, 'weste'],
  [/^trucker/, 'jeansjacke'], [/caferacer|^biker/, 'lederjacke'], [/hardshell|regenmantel/, 'regenjacke'], [/^daunen/, 'daunenjacke'], [/^chore|^hemdjacke|lodenjacke|fieldjacket|wachsjacke/, 'feldjacke'], [/^trench/, 'trenchcoat'], [/dufflewalk|kurzmantel/, 'caban'], [/mantelkamel|^wickelmantel/, 'camelmantel'], [/balmacaan/, 'wollmantel'],
  [/breitcordhose/, 'cordhose'], [/moleskinhose|wanderhose|reisehose|seersuckerhose/, 'chino'], [/leinenfalte/, 'leinenhose'], [/terryhose|cargoripstop/, 'jogginghose'], [/yogahose/, 'leggings'], [/satinhose|marlene|culotte|palazzo|paperbag|musselinhose/, 'weite-hose'], [/zigaretten/, 'anzughose'], [/lederhose/, 'anzughose'], [/rock.*(leder|tweed)|kostuem/, 'bleistiftrock'], [/plissee(?!.*hose)|tennisrock/, 'plisseerock'], [/tellerjacquard|paillettenrock|maxirock|strickrock/, 'a-rock'],
  [/^etui/, 'etuikleid'], [/samtkleid|^festkleid|cocktailkleid/, 'festkleid'], [/tenniskleid/, 'sommerkleid'], [/hemdkleid|blazerkleid/, 'sommerkleid'], [/fahrmokassin|abendslipper|slipon/, 'loafer'], [/sling/, 'pumps'], [/^sandale/, 'sandale'], [/schnuerboot/, 'chukka'], [/^rucksack|^messenger|^aktensaff/, 'aktentasche'], [/hut/, 'hut'], [/musselintuch|smokingschal|kaschmirfischgrat/, 'schal']].map(([r, k]) => [r, 'stueck-' + k]);
const nachName = (typ, v = '') => { const r = NAME.find(([x]) => x.test(v)); if (r) return NACH.get(r[1]); let b = ''; for (const [k] of VORLAGE) if (k.length > 3 && k.length > b.length && v.startsWith(k) && VORLAGEN[k].typ === typ) b = k; return VORLAGE.get(b); };
/** Passende Artikel zu einem Kleidungsstück: Art, Stoff, Muster */
export function artikelZu({ typ, vorlage, stoff, muster }) { return [VORLAGE.get(vorlage) || nachName(typ, vorlage) || TYP.get(typ), NACH.get(STOFFWERTE[stoff]?.[0]), muster && muster !== 'uni' && MUSTER.get(muster)].filter((a, i, l) => a && l.indexOf(a) === i); }
/** Gehört das Stück zu diesem Artikel? x mit ergänzter Vorlage und ergänztem Stoff */
export const gehoert = (a, x) => a.b === 'stuecke' || a.b === 'stoffe' || a.b === 'muster' && a.v.length > 0 && a.id !== 'muster-uni' ? artikelZu(x).includes(a) : false;
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/[’'`&-]/g, ' ');
const TEXT = new Map(ARTIKEL.map(a => [a, [norm(a.t), norm(a.k + ' ' + a.g), norm(a.x.map(x => x[1]).join(' '))]]));
/** Suche: alle Wörter müssen vorkommen. Treffer im Titel zuerst, dann im Kurztext, dann im Text */
export function suche(q) { const w = norm(q).split(/\s+/).filter(Boolean); if (!w.length) return []; return ARTIKEL.map(a => { const [t, k, x] = TEXT.get(a); let p = 0; for (const y of w) { const r = t.startsWith(y) ? 9 : t.includes(y) ? 6 : k.includes(y) ? 3 : x.includes(y) ? 1 : 0; if (!r) return null; p += r; } return [p, a]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).map(x => x[1]); }
/** Jeden Tag ein anderer Artikel */
export const desTages = (d = new Date()) => ARTIKEL[Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5) * 37 % ARTIKEL.length];
/** Kleidungsstück aus { v: Vorlage, farbe … }, ohne Angaben so wie in der Sammlung */
export const vorlage = ({ v, ...o }) => { const q = VORLAGEN[v]; return { typ: q.typ, vorlage: v, name: q.name, farbe: q.farbe, muster: q.muster || 'uni', ...(q.farbe2 && { farbe2: q.farbe2 }), ...o }; };
