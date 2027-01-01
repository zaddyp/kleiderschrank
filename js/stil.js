// Stilwissen als Rechenregeln, ohne Oberfläche, geprüft in test/stil.test.mjs: Wärme, Regen, Stil, Farben, Jahreszeit, Geschlecht.
// vorschlag() stellt Looks zusammen und begründet sie, fehlt() findet Stücke, die am meisten neue Looks ergäben.
import { TYPEN } from './daten.js';
import { farbregel, hsl, neutral } from './logik.js';
import { VORLAGEN, istWeste, mitArm, platz } from './vorlagen.js';
import * as SAMMLUNG from './sammlung-stil.js';
import { STOFF_STANDARD } from './stoffe.js';
import { STOFFWERTE, STILWERTE, REGELN } from './wissen-werte.js';

const W = s => new Set(s.trim().split(/\s+/)), zone = x => TYPEN[x.typ].zone, eigen = x => Object.hasOwn(VORLAGEN, x.vorlage || '') && VORLAGEN[x.vorlage].typ === x.typ ? x.vorlage : '', stoff = x => x.stoff || VORLAGEN[eigen(x)]?.stoff || STOFF_STANDARD[x.typ] || '';
const kl = (v, a, b) => Math.min(b, Math.max(a, v));

/* Geschlecht */
export const FUER = { damen: 'Damen', herren: 'Herren', beide: 'Damen und Herren' };
const DAMEN = W(`crop traegertop neckholder bodyshirt wasserfall polodame bluse schluppenbluse puffbluse tunika wickelbluse businessbluse seidenbluse blusevauschnitt mohairpullover twinset boucleblazer damenblazer longblazer spitzblazer kragenlosmantel cape weitehose palazzo culotte zigarettenhose marlenehose leggings schlaghose mom langschaft stiefelette ballerina pumps blockpumps kittenpumps sandalette handtasche shopper kettentasche schultertasche clutch beuteltasche strohtasche businesstote sonnenhut taillenguertel perlenkette kette katzenbrille slip bh bikini badeanzug strumpfhose`);
const HERREN = W(`smokinghemd hemdhai hemdumschlag hemdkontrast zweireiher smoking sakkoslim sakkodrei sakkonadel sakkoglencheck fischgratsakko tweedsakko cordsakko hopsacksakko leinensakko seersuckersakko jerseysakko goldknopfblazer zweireihergold samtsakko dinnerjacket gilet westezweireihig tweedweste smokinghose boxershorts hosentraeger einstecktuch einstecktuchmuster einstecktuchgerade einstecktuchbausch mknoepfe mknoepfegold klammer`);
/** Für wen ein Stück gedacht ist. Die eigene Angabe geht vor, dann die Sammlung, dann Art und Name */
export function fuerVon(x) {
  if (Object.hasOwn(FUER, x.fuer || '')) return x.fuer; const v = eigen(x);
  if (v) return SAMMLUNG.fuerVon ? SAMMLUNG.fuerVon(v) : DAMEN.has(v) || ['rock', 'kleid'].includes(x.typ) ? 'damen' : HERREN.has(v) || x.typ === 'krawatte' ? 'herren' : 'beide';
  const n = `${x.name || ''} ${x.marke || ''}`; if (/\b(damen|frauen|women|ladies)/i.test(n)) return 'damen'; if (/\b(herren|männer|men|mens)\b/i.test(n)) return 'herren';
  if (['rock', 'kleid'].includes(x.typ) || /bluse|pumps|ballerina|handtasche|clutch|\bbh\b|bikini/i.test(n)) return 'damen'; return x.typ === 'krawatte' ? 'herren' : 'beide';
}
/** Mode für: aus der Wahl in den Vorschlägen, sonst nach dem Körperbau der Figur */
export const modeFuer = (wahl, figur) => Object.hasOwn(FUER, wahl || '') ? wahl : { weiblich: 'damen', maennlich: 'herren' }[figur] || 'beide';
const passtZu = (x, fuer) => fuer === 'beide' || [fuer, 'beide'].includes(fuerVon(x));

/* Stil: 0 Sport, 1 Freizeit, 2 Smart Casual, 3 Business Casual, 4 Business, 5 festlich */
const STUFE = { sport: 0, freizeit: 1, smart: 2, bcasual: 3, business: 4, fest: 5 }, STUFENKEY = Object.keys(STUFE), STUFENNAME = ['Sport', 'Freizeit', 'Smart Casual', 'Business Casual', 'Business', 'Festlich'];
const ART_STUFE = { tshirt: [1, 2], hemd: [2, 4], pullover: [1, 3], blazer: [2, 4], jacke: [1, 2], mantel: [2, 5], hose: [2, 4], jeans: [1, 2], shorts: [1, 2], rock: [1, 4], kleid: [1, 4], sneaker: [1, 2], boots: [1, 3], halbschuh: [2, 4], sandale: [1, 2], tasche: [1, 3], schal: [1, 4], muetze: [1, 2], guertel: [1, 4], krawatte: [3, 5], brille: [1, 3], schmuck: [1, 4], waesche: [0, 5] };
const SPORT = W(`sporttop trainingsjacke trackpants leggings sportshorts radlerhose laufschuh sporttasche sportsocken`), SPEZIAL = W(`skihose pyjamahose badeshorts badeschuh bikini badeanzug koffer weekender gummistiefel`);
/** Von welcher bis zu welcher Stufe ein Stück passt */
export function stufen(x) {
  const v = eigen(x), s = v && SAMMLUNG.stileVon ? SAMMLUNG.stileVon(x) : Object.entries(SAMMLUNG.STIL_IDS).filter(([, l]) => l.has(v)).map(([k]) => k), z = s.map(k => STUFE[k]).filter(n => n != null);
  if (z.length) return [Math.min(...z), Math.max(...z)]; return SPORT.has(v) ? [0, 1] : v && !['guertel', 'schal', 'schmuck', 'brille', 'waesche'].includes(x.typ) ? [1, Math.max(1, ART_STUFE[x.typ][0])] : ART_STUFE[x.typ];
}
const ZIEL = { alltag: 1.6, arbeit: 3.2, abend: 3, sport: 0 }, fern = ([a, b], s) => s < a ? a - s : s > b ? s - b : 0;
/** Gemeinsame Stufe eines Looks, möglichst nahe am Anlass, und wie weit einzelne Stücke davon abweichen */
export function stilVon(teile, anlass = 'alltag') {
  const S = teile.map(stufen), ab = s => S.reduce((n, r) => n + fern(r, s), 0); let best = null;
  for (let s = 0; s <= 5; s += .5) { const e = ab(s), p = e * 2 + Math.abs(s - ZIEL[anlass]) * .8; if (!best || p < best.p) best = { p, e, s }; } return { stufe: best.s, name: STUFENNAME[Math.round(best.s)], bruch: best.e };
}

/* Wärme: Dämmwert ungefähr in clo, der üblichen Einheit für Kleidung */
const WARM = { tshirt: .14, hemd: .22, pullover: .32, blazer: .36, jacke: .42, mantel: .66, hose: .25, jeans: .27, shorts: .08, rock: .14, kleid: .27, sneaker: .05, boots: .12, halbschuh: .05, sandale: .01, schal: .12, muetze: .08, waesche: 0 };
/** Übliche Wärme des Stoffs je Art auf der Skala der Wissensdatenbank (0 bis 5), jede Stufe mehr oder weniger zählt STUFE_WARM */
const STOFF_MITTE = { tshirt: 1, hemd: 1, pullover: 3, blazer: 2, jacke: 2, mantel: 4, hose: 2, jeans: 2, rock: 1, kleid: 1, schal: 4, muetze: 3 }, STUFE_WARM = .05, wert = (x, i) => STOFFWERTE[stoff(x)]?.[i];
const EINZELN = { daunenjacke: .8, daunenmantel: 1, teddymantel: .85, daunenleicht: .52, daunenweste: .34, steppblazer: .32, steppjacke: .5, shearling: .75, parka: .78, cape: .5, skihose: .5, regenjacke: .32, regenmantel: .36, windjacke: .3, trainingsjacke: .28, wolloverhemd: .36, trenchcoat: .5, kurztrench: .46, carcoat: .52, langschaft: .16, cap: .01, capcord: .03, strohhut: 0, sonnenhut: 0, fischerhut: .01, fedora: .04, seidentuch: .02, seidenschal: .05, handschuhe: .06, strickhandschuhe: .06, faeustlinge: .08, handschuhwild: .06, strumpfhose: .1 };
export function waerme(x) {
  const v = eigen(x); if (Object.hasOwn(EINZELN, v)) return EINZELN[v]; const w = WARM[x.typ]; if (!w) return 0; if (istWeste(x)) return .12;
  let o = w + (x.typ in STOFF_MITTE ? ((wert(x, 1) ?? STOFF_MITTE[x.typ]) - STOFF_MITTE[x.typ]) * STUFE_WARM : 0); if (v && ['tshirt', 'hemd', 'pullover', 'kleid'].includes(x.typ)) { const a = VORLAGEN[v].p?.aermel; if (!mitArm(x)) o -= .05; else if (x.typ === 'tshirt' ? a > .4 : a < .4) o += x.typ === 'tshirt' ? .08 : -.06; } return Math.max(.01, o);
}
/** So viel Wärme braucht, wer bei dieser gefühlten Temperatur unterwegs ist */
export const bedarf = t => kl(1.72 - .053 * t, .24, 2.5);

/* Regen und Schnee */
const DICHT = W(`regenjacke regenmantel parka trenchcoat kurztrench wachsjacke softshell windjacke daunenmantel carcoat gummistiefel`);
const dicht = x => DICHT.has(eigen(x)) || ['jacke', 'mantel'].includes(x.typ) && wert(x, 2) === 3 || !eigen(x) && /regen|rain|wasserdicht|waterproof|gore/i.test(`${x.name} ${x.material || ''}`), heikel = x => x.typ === 'sandale' || (wert(x, 2) ?? 1) < (zone(x) === 'schuhe' ? 2 : 1) || !eigen(x) && /wildleder|suede|velours/i.test(`${x.name} ${x.material || ''}`);

/* Jahreszeit */
export const jahreszeit = (d = new Date()) => ['winter', 'winter', 'fruehling', 'fruehling', 'fruehling', 'sommer', 'sommer', 'sommer', 'herbst', 'herbst', 'herbst', 'winter'][d.getMonth()];
const SOMMERSTOFF = W('leinen seersucker stroh chiffon'), WINTERSTOFF = W('cord tweed flanell teddy grobstrick zopf daune samt mohair mantelwolle fleece');
const JZ = { winter: 'Winter', fruehling: 'Frühling', sommer: 'Sommer', herbst: 'Herbst' };
/** Farbe und Stoff zur Jahreszeit, -1 bis 1 */
export function saisonwert(x, jz) {
  const [h, s, l] = hsl(x.farbe), m = stoff(x), kalt = jz === 'winter' || jz === 'herbst'; let p = 0; if (SOMMERSTOFF.has(m)) p += kalt ? -.8 : .4; if (WINTERSTOFF.has(m)) p += jz === 'sommer' ? -.8 : kalt ? .4 : 0;
  if (jz === 'herbst' && s > .2 && l < .62 && (h < 55 || h > 340 || h > 70 && h < 160)) p += .5; if (jz === 'winter' && l < .35) p += .3; if (jz === 'sommer' && l > .7) p += .4; if (jz === 'fruehling' && l > .6) p += .4; return kl(p, -1, 1);
}

/* Lederfarben: Gürtel und Tasche zu den Schuhen */
const LEDER = W('leder narbenleder wildleder lack flechtleder kroko'), ledern = x => LEDER.has(stoff(x)), farbab = (a, b) => { const [h, s, l] = hsl(a), [i, t, m] = hsl(b), d = Math.abs(h - i); return Math.abs(l - m) + Math.abs(s - t) * .25 + (s > .15 && t > .15 ? Math.min(d, 360 - d) / 180 : 0); };

const satz = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' und ' + l.at(-1), grad = t => `${String(t).replace('-', 'minus ')} Grad`;
/** Umstände für die Bewertung: Wetter eines Tages oder nur «kalt» und «warm» */
function umstaende({ tag = null, saison = 'kalt', datum = new Date(), fuer = 'beide', anlass = 'alltag' }) {
  const t = tag ? (anlass === 'abend' && tag.abends != null ? tag.abends : tag.gefuehlt) : saison === 'kalt' ? 6 : 23, schnee = !!tag && tag.schnee >= .5, nass = !!tag && (tag.regen >= 1 && tag.regenP >= 40 || schnee);
  return { t, tag, nass, schnee, fuer, anlass, jz: tag ? jahreszeit(datum) : saison === 'kalt' ? 'winter' : 'sommer' };
}
/** Bewertung einer Kombination ohne Accessoires. Unmögliches ergibt null */
function werten(teile, U) {
  const d = new Set(teile.map(fuerVon)); if (d.has('damen') && d.has('herren')) return null; const typ = t => teile.find(x => x.typ === t), schuh = teile.find(x => zone(x) === 'schuhe');
  if (typ('shorts') && (U.t < 17 || typ('mantel') || typ('boots'))) return null; if (schuh?.typ === 'sandale' && (U.t < 18 || U.nass || typ('mantel'))) return null;
  if (U.t > 23 && (typ('boots') || typ('mantel') || U.t > 26 && typ('pullover'))) return null;
  const warm = teile.reduce((s, x) => s + waerme(x), 0), fehl = warm - bedarf(U.t), F = farbregel(teile), S = stilVon(teile, U.anlass); let p = 0;
  p -= Math.max(0, Math.abs(fehl) - .12) * 6; p += F.p * .55; p -= S.bruch * 1.1 + Math.abs(S.stufe - ZIEL[U.anlass]) * .7; p += teile.reduce((s, x) => s + saisonwert(x, U.jz), 0) / teile.length;
  const K = STILWERTE[STUFENKEY[Math.round(S.stufe)]]; if (K) { if (schuh && K.schuhe.includes(eigen(schuh))) p += .4; if (S.stufe >= 3 && teile.some(x => x.muster && x.muster !== 'strick' && !K.muster.includes(x.muster))) p -= .8; }
  const aussen = [...teile].reverse().find(x => zone(x) === 'schicht'); if (!aussen && (U.t < 11 || U.nass && U.t < 18)) p -= 1.6; if (aussen?.typ === 'blazer' && U.t < 4) p -= .8;
  if (U.schnee && schuh && schuh.typ !== 'boots') p -= 1.2; if (U.nass) { if (schuh && heikel(schuh)) p -= 4; if (schuh && ['boots'].includes(schuh.typ)) p += .6; if (aussen && dicht(aussen)) p += 1.4; else if (aussen && heikel(aussen)) p -= 1; }
  return { p, warm, fehl, F, S, aussen, schuh };
}
const tageHer = x => x.zuletzt ? kl((Date.now() - x.zuletzt) / 864e5, 0, 60) : 60;
/** Stücke, die für Anlass, Wetter und Geschlecht in Frage kommen */
function auswahl(alle, U) {
  return alle.filter(x => { const v = eigen(x); if (x.wasch || !passtZu(x, U.fuer) || !(x.anlass || []).includes(U.anlass) && zone(x) !== 'acc') return false; if (SPEZIAL.has(v) && !(v === 'gummistiefel' && U.nass) && !(U.anlass === 'sport' && U.t < 3 && v === 'skihose')) return false; return x.saison === 'kalt' ? U.t < 18 : x.saison === 'warm' ? U.t > 12 : true; });
}
/** Ergänzt Accessoires, die zum Look passen: Gürtel, Krawatte, Schal, Mütze, Handschuhe, Tasche, Sonnenbrille, Uhr */
function schmuecken(teile, acc, U, R) {
  const o = [], stufe = R.S.stufe, d = new Set(teile.map(fuerVon)), geht = x => !(d.has('damen') && fuerVon(x) === 'herren' || d.has('herren') && fuerVon(x) === 'damen') && fern(stufen(x), stufe) < 1, typ = t => teile.some(x => x.typ === t);
  const beste = (f, wert = () => 0) => acc.filter(x => f(x) && geht(x)).map(x => [x, wert(x) + farbregel([...teile, ...o, x]).p * .5 + tageHer(x) / 120]).sort((a, b) => b[1] - a[1])[0], dazu = (f, wert, min = -9) => { const b = beste(f, wert); if (b && b[1] > min) { o.push(b[0]); d.add(fuerVon(b[0])); } };
  const zuSchuh = x => R.schuh && ledern(x) && ledern(R.schuh) ? 1 - farbab(x.farbe, R.schuh.farbe) * 3 : 0, kalt = R.fehl < .15;
  if (['hose', 'jeans', 'shorts'].some(typ)) dazu(x => x.typ === 'guertel' && !/hosentraeger|taillen/.test(x.vorlage || ''), zuSchuh, 0);
  const sakko = teile.some(x => x.typ === 'blazer' && !istWeste(x)); if (U.anlass !== 'alltag' && typ('hemd') && sakko && stufe >= 3.5 && fuerVon(teile.find(x => x.typ === 'hemd')) !== 'damen') dazu(x => x.typ === 'krawatte' && platz(x, 'acc') === 'krawatte', () => 0, .4);
  if (U.t < 9 && kalt) dazu(x => x.typ === 'schal' && waerme(x) > .06); if (U.t < 5 && kalt && stufe < 4) dazu(x => x.typ === 'muetze' && waerme(x) > .05); if (U.t < 4) dazu(x => x.typ === 'waesche' && /hands|faeust/.test(x.vorlage || ''));
  if (U.t < 16 && (typ('rock') || typ('kleid'))) dazu(x => x.vorlage === 'strumpfhose'); if (U.tag && U.tag.code <= 1 && U.t > 14) dazu(x => x.typ === 'brille' && /sonnen|piloten|katzen/.test(x.vorlage || ''));
  dazu(x => x.typ === 'tasche' && (U.anlass === 'sport' || x.vorlage !== 'sporttasche') && !(U.nass && heikel(x)), zuSchuh, .2); return o;
}
/** Begründung in kurzen Sätzen, das Wichtigste zuerst, dazu Hinweise für den Tag */
function erklaeren(teile, U, R) {
  const g = [], tipps = [], name = f => teile.filter(f).map(x => `«${x.name}»`), t = U.tag ? `gefühlten ${grad(U.t)}` : '', FR = farbregel(teile);
  const lagen = [...teile].filter(x => ['oben', 'schicht', 'ganz'].includes(zone(x)) || x.typ === 'schal').filter(x => waerme(x) >= .3).map(x => `«${x.name}»`);
  if (U.t < 15 && R.fehl >= -.3 && lagen.length) g.push(['stoffgewicht', `${satz(lagen)} ${lagen.length > 1 ? 'halten' : 'hält'} dich ${t ? `bei ${t} ` : ''}warm.`]); else if (U.t > 21 && R.fehl <= .3) g.push(['stoffgewicht', `Leicht genug ${t ? `für gefühlte ${grad(U.t)}` : 'für warme Tage'}.`]); else if (Math.abs(R.fehl) <= .3 && t) g.push(['stoffgewicht', `Passt zu ${t}.`]);
  const nass = U.nass && R.aussen && dicht(R.aussen); if (nass) g.push(['regen', `«${R.aussen.name}» hält den ${U.schnee ? 'Schnee' : 'Regen'} ab.`]);
  if (R.S.bruch < 1) g.push(['stil', `Alle Teile passen zu ${R.S.name}.`]); g.push([/Muster/.test(FR.t) ? 'mustermix' : { 2: 'neutral', 2.5: 'toninton', 1: 'komplementaer' }[FR.p] || 'farbzahl', FR.t]);
  const led = teile.filter(x => x.typ === 'guertel' && ledern(x))[0]; if (led && R.schuh && ledern(R.schuh) && farbab(led.farbe, R.schuh.farbe) < .16) g.push(['lederfarbe', 'Gürtel und Schuhe haben fast denselben Lederton.']);
  const sz = U.tag ? teile.filter(x => saisonwert(x, U.jz) >= .5) : []; if (sz.length) g.push(['saison', `${satz(sz.slice(0, 2).map(x => `«${x.name}»`))} ${sz.length > 1 ? 'passen' : 'passt'} in Farbe oder Stoff zum ${JZ[U.jz]}.`]);
  if (R.fehl < -.3) tipps.push(`Das ist ${t ? `bei ${t}` : 'für kühle Tage'} eher dünn. Zieh eine wärmere Schicht darüber.`); if (R.fehl > .35 && U.t > 15) tipps.push(`Das ist ${t ? `bei ${t}` : 'für warme Tage'} eher warm.`);
  if (U.schnee) tipps.push('Es schneit. Nimm Schuhe mit Profil.'); else if (U.nass && !nass) tipps.push('Nimm einen Schirm mit.'); else if (U.tag && !U.nass && U.tag.regenP >= 40) tipps.push('Es könnte regnen. Steck einen kleinen Schirm ein.');
  if (U.nass && R.schuh && heikel(R.schuh)) tipps.push(`Nässe schadet den Schuhen «${R.schuh.name}».`); if (U.tag && U.anlass !== 'abend' && U.tag.abends != null && U.tag.gefuehlt - U.tag.abends >= 6 && U.t > 12) tipps.push(`Am Abend sind es noch gefühlte ${grad(U.tag.abends)}. Nimm etwas zum Überziehen mit.`);
  if (U.tag?.wind >= 45 && name(x => x.typ === 'muetze' && waerme(x) < .05).length) tipps.push('Es wird windig. Der Hut bleibt besser zu Hause.'); return { gruende: g.slice(0, 4).map(([id, t]) => ({ id, t, artikel: id === 'stil' ? STILWERTE[STUFENKEY[Math.round(R.S.stufe)]]?.artikel : REGELN[id] })), tipps: tipps.slice(0, 2) };
}
/**
 * Look-Vorschlag aus den eigenen Kleidern.
 * o: { anlass, tag (aus wetter.js) oder saison 'kalt' | 'warm', datum, fuer: 'damen' | 'herren' | 'beide', meide: [Ids des letzten Vorschlags] }
 * Ergibt { teile: [Ids], gruende: [{ id, t, artikel }], tipps: [Text], stil } oder null
 */
export function vorschlag(alle, o = {}, zufall = Math.random) {
  const U = umstaende(o), A = auswahl(alle, U), Z = z => A.filter(x => zone(x) === z), eins = a => a[Math.floor(zufall() * a.length)], unter = Z('oben').filter(x => x.typ !== 'pullover'), strick = Z('oben').filter(x => x.typ === 'pullover'), oben = Z('oben'), unten = Z('unten'), ganz = Z('ganz'), schuhe = Z('schuhe').length ? Z('schuhe') : auswahl(alle.filter(x => zone(x) === 'schuhe').map(x => ({ ...x, anlass: [U.anlass] })), U);
  const schicht = Z('schicht'), sakko = schicht.filter(x => x.typ === 'blazer' && !istWeste(x)), westen = schicht.filter(istWeste), draussen = schicht.filter(x => x.typ !== 'blazer'), paar = oben.length && unten.length; if (!paar && !ganz.length) return null;
  const meide = new Set(o.meide || []); let best = null;
  for (let i = 0; i < 700; i++) {
    const t = []; if (ganz.length && (!paar || zufall() < .2)) t.push(eins(ganz)); else { const a = eins(oben); t.push(a, eins(unten)); if (strick.length && a.typ !== 'pullover' && mitArm(a) && zufall() < .35) t.push(eins(strick)); }
    if (sakko.length && !t.some(x => x.typ === 'pullover' && waerme(x) > .4) && zufall() < (U.anlass === 'arbeit' ? .6 : .3)) { t.push(eins(sakko)); if (westen.length && t[0].typ === 'hemd' && t.length === 3 && zufall() < .2) t.push(eins(westen)); }
    if (draussen.length && zufall() < .6) { const d = eins(draussen); if (d.typ === 'mantel' || !t.some(x => x.typ === 'blazer')) t.push(d); } if (schuhe.length) t.push(eins(schuhe));
    const R = werten(t, U); if (!R) continue; const gleich = t.filter(x => meide.has(x.id)).length / t.length, p = R.p + t.reduce((s, x) => s + tageHer(x), 0) / t.length / 60 * .8 - gleich * 1.5 - t.length * .05 + zufall() * .5; if (!best || p > best.p) best = { p, t, R };
  }
  if (!best) return null; const teile = [...best.t, ...schmuecken(best.t, Z('acc'), U, best.R)], R = { ...best.R, fehl: teile.reduce((s, x) => s + waerme(x), 0) - bedarf(U.t) };
  return { teile: teile.map(x => x.id), stil: R.S.name, ...erklaeren(teile, U, R) };
}

/* Was fehlt: vielseitige Grundstücke in ruhigen Farben, [Vorlage, Farbe, Name, Anlässe] */
const BASIS = [
  ['tshirt', '#f3f1ec', 'Weisses T-Shirt', 'alltag'], ['tshirt', '#232225', 'Schwarzes T-Shirt', 'alltag'], ['oxfordhemd', '#a9c3de', 'Hellblaues Oxfordhemd', 'alltag arbeit'], ['hemd', '#f7f6f3', 'Weisses Hemd', 'arbeit abend'], ['bluse', '#f0e4dc', 'Helle Bluse', 'alltag arbeit abend'], ['merinorund', '#25304a', 'Dunkelblauer Feinstrickpullover', 'alltag arbeit'], ['rollkragen', '#8b8a90', 'Grauer Rollkragenpullover', 'alltag arbeit abend'],
  ['jeans', '#2d3b57', 'Dunkle Jeans', 'alltag'], ['chino', '#cdb48c', 'Beige Chino', 'alltag arbeit'], ['anzughose', '#55575e', 'Graue Stoffhose', 'arbeit abend'], ['zigarettenhose', '#232225', 'Schwarze Zigarettenhose', 'arbeit abend'], ['midirock', '#25304a', 'Dunkelblauer Midirock', 'alltag arbeit abend'], ['etuikleid', '#232225', 'Schwarzes Etuikleid', 'arbeit abend'],
  ['hopsacksakko', '#25304a', 'Dunkelblaues Sakko', 'alltag arbeit abend'], ['damenblazer', '#25304a', 'Dunkelblauer Blazer', 'arbeit abend'], ['trenchcoat', '#c5ab82', 'Beiger Trenchcoat', 'alltag arbeit abend'], ['mantel', '#3b3d44', 'Dunkelgrauer Wollmantel', 'alltag arbeit abend'],
  ['sneaker', '#f1efea', 'Weisse Ledersneaker', 'alltag'], ['derby', '#3a2418', 'Dunkelbraune Lederschuhe', 'arbeit abend'], ['chelsea', '#6b4028', 'Braune Chelsea-Boots', 'alltag arbeit abend'], ['loafer', '#5a2f20', 'Braune Loafer', 'alltag arbeit'], ['ballerina', '#232225', 'Schwarze Ballerinas', 'alltag arbeit abend'],
];
const aehnlich = (x, c) => x.typ === c.typ && farbab(x.farbe, c.farbe) < .2 && fern(stufen(x), stufen(c)[0]) + fern(stufen(x), stufen(c)[1]) < 2, tragbar = t => { const d = new Set(t.map(fuerVon)); return !(d.has('damen') && d.has('herren')) && farbregel(t).p >= 1.5 && stilVon(t).bruch < .5 && !(t.some(x => x.typ === 'shorts') && t.some(x => x.typ === 'boots')); };
/**
 * Stücke, die dem Schrank fehlen, höchstens n: zuerst Lücken bei Regen und Kälte, dann was die meisten neuen Looks ergibt.
 * Ergibt [{ id, stueck: { typ, vorlage, name, farbe, anlass }, grund, neu: Zahl neuer Looks, mit: [Ids passender eigener Teile] }]
 */
export function fehlt(alle, { fuer = 'beide', weg = [], n = 3 } = {}) {
  const A = alle.filter(x => passtZu(x, fuer) && !SPEZIAL.has(eigen(x))).slice(0, 400), Z = z => A.filter(x => zone(x) === z).slice(0, 40), oben = Z('oben'), unten = Z('unten'), schuhe = Z('schuhe'), ganz = Z('ganz'); if (A.length < 3) return [];
  const mach = ([v, farbe, name, anlass]) => ({ typ: VORLAGEN[v].typ, vorlage: v, name, farbe, muster: 'uni', anlass: anlass.split(' ') }), out = [], da = id => weg.includes(id);
  const luecke = (id, hat, b, grund) => { if (!da(id) && !A.some(hat)) out.push({ id, stueck: mach(b), grund, neu: 0, mit: [] }); };
  luecke('regen', x => zone(x) === 'schicht' && dicht(x), fuer === 'beide' ? ['parka', '#4b5238', 'Wetterfeste Jacke', 'alltag'] : ['trenchcoat', '#c5ab82', 'Trenchcoat', 'alltag arbeit abend'], 'Dir fehlt etwas gegen Regen, das zu Alltag und Arbeit passt.'); luecke('kalt', x => zone(x) === 'schicht' && waerme(x) >= .6, ['mantel', '#3b3d44', 'Dunkelgrauer Wollmantel', 'alltag arbeit abend'], 'Für Tage um null Grad fehlt dir eine warme Jacke oder ein Mantel.');
  const gewinn = BASIS.filter(b => Object.hasOwn(VORLAGEN, b[0]) && !out.some(o => o.stueck.vorlage === b[0])).map(b => {
    const c = mach(b), id = `${b[0]}-${b[1].slice(1)}`, z = zone(c); if (da(id) || !passtZu(c, fuer) || A.some(x => aehnlich(x, c))) return null; let neu = 0; const mit = new Map(), zahl = t => { if (!tragbar([...t, c])) return; neu++; for (const x of t) mit.set(x.id, (mit.get(x.id) || 0) + 1); };
    const X = { oben: [unten, schuhe], unten: [oben, schuhe], schuhe: [oben, unten], schicht: [oben, unten], ganz: [schuhe] }[z]; for (const a of X[0]) if (X[1]) for (const b2 of X[1]) zahl([a, b2]); else zahl([a]); if (z === 'schuhe') for (const a of ganz) zahl([a]);
    return { id, stueck: c, neu, mit: [...mit].sort((p, q) => q[1] - p[1]).map(p => p[0]), grund: '' };
  }).filter(x => x && x.neu >= 3).sort((a, b) => b.neu - a.neu);
  for (const g of gewinn) { if (out.length >= n) break; if (out.some(o => o.stueck.typ === g.stueck.typ)) continue; g.grund = `Passt zu ${g.mit.length} deiner Teile und ergibt ${g.neu} neue Kombinationen.`; out.push(g); } return out.slice(0, n);
}
