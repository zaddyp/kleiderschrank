// Oberfläche für Kalender und Reisen, beides im Reiter «Looks». Die Regeln stehen in kalender.js und reise.js
import * as K from './kalender.js';
import * as R from './reise.js';
import * as D from './daten.js';
import * as DB from './speicher.js';
import * as Wetter from './wetter.js';
import { ico } from './looks-ui.js';
let H = null, S = null, monat = '', offen = null, neuFuer = null, wahl = null; // offen: Id der geöffneten Reise, neuFuer: Tag für einen neuen Look, wahl: Stücke auswählen
export const unter = () => S.unter;
/** H: { S, st, blatt, zu, zeig, toast, collage, img, esc, sicher, trag, neueId, lookNeu } */
export function init(h) { H = h; S = h.S; S.unter = 'looks'; S.kalender = {}; S.reisen = []; document.querySelector('#sheet').addEventListener('close', () => { if (!document.querySelector('#sheet').open) neuFuer = wahl = null; }); }
export async function laden() { const [k, r] = await Promise.all([DB.info('kalender'), DB.info('reisen')]); S.kalender = k ? K.pruef(k) : K.ausKleidern(S.kleider); S.reisen = (r || []).map(R.pruef).filter(Boolean); if (!k) await merkK(); }
export const daten = () => ({ kalender: S.kalender, reisen: S.reisen });
/** Aus einer Sicherung: gleiche Tage und Reisen werden ersetzt, andere bleiben */
export async function einlesen(j) { const r = (Array.isArray(j.reisen) ? j.reisen : []).slice(0, 500).map(R.pruef).filter(Boolean); S.kalender = { ...S.kalender, ...(j.kalender ? K.pruef(j.kalender) : K.ausKleidern(S.kleider)) }; S.reisen = [...r, ...S.reisen.filter(x => !r.some(y => y.id === x.id))]; await merkK(); await merkR(); }
export function leeren() { S.kalender = {}; S.reisen = []; S.unter = 'looks'; offen = null; monat = ''; }
const merkK = () => H.sicher(DB.setInfo('kalender', S.kalender)), merkR = () => H.sicher(DB.setInfo('reisen', S.reisen));
const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`, WEG = svg('M7 7l10 10M17 7L7 17'), HAKEN = svg('M5 12.500l4.500 4.500L19 7.500'), LINKS = svg('M14.500 6l-6 6 6 6'), RECHTS = svg('M9.500 6l6 6-6 6'), PLUS = svg('M12 6v12M6 12h12');
const fmt = (t, o) => K.alsDatum(t).toLocaleDateString('de-CH', o), lang = t => fmt(t, { weekday: 'long', day: 'numeric', month: 'long' }), wtag = t => fmt(t, { weekday: 'short' }).replace('.', ''), kurz = t => `${wtag(t)} ${fmt(t, { day: 'numeric', month: 'short' })}`, datum = t => fmt(t, { day: 'numeric', month: 'long', ...(t.slice(0, 4) !== K.tag().slice(0, 4) && { year: 'numeric' }) });
const lookVon = id => S.looks.find(l => l.id === id && l.teile.some(H.st)), plan = t => K.eintrag(S.kalender, t).plan.filter(lookVon), an = t => K.eintrag(S.kalender, t).an.filter(H.st), getragen = t => K.eintrag(S.kalender, t).looks.filter(lookVon), offenePlaene = t => plan(t).filter(l => !getragen(t).includes(l));
/** Vorhersage ab heute, null ohne Ort oder ausserhalb der Vorhersage */
const wetterAm = t => t >= K.tag() ? Wetter.tag(t) : null, grad = n => `${Math.round(n)}°`.replace('-', '−');
const reiseAm = t => S.reisen.find(r => r.von <= t && t <= r.bis), reise = () => S.reisen.find(r => r.id === offen);
const mini = ids => `<span class="mini" aria-hidden="true">${H.collage(ids)}</span>`, wascht = ids => ids.map(H.st).filter(x => x?.wasch).map(x => x.name);
const knopf = (act, id, text, art = '') => `<button class="btn ${art}" data-act="${act}" data-id="${H.esc(id)}">${text}</button>`, weg = (act, id, text) => `<button class="round klein" data-act="${act}" data-id="${H.esc(id)}" aria-label="${H.esc(text)}">${WEG}</button>`;

/** Auswahl oben im Reiter «Looks», dazu der Plan für heute */
export function reiter() {
  const t = K.tag(), p = S.unter === 'looks' ? offenePlaene(t) : [];
  return `<div class="chips unter" role="group" aria-label="Bereich">${Object.entries({ looks: 'Looks', kalender: 'Kalender', reisen: 'Reisen' }).map(([k, n]) => `<button class="chip" data-act="unter" data-id="${k}" aria-pressed="${S.unter === k}">${n}</button>`).join('')}</div>${p.map(l => `<div class="heute">${mini(lookVon(l).teile)}<div><small>Für heute geplant</small><b>${H.esc(lookVon(l).name)}</b></div>${knopf('plangetragen', t + ' ' + l, 'Getragen')}</div>`).join('')}`;
}

/* Kalender */
function kalender() {
  const h = K.tag(); monat ||= h.slice(0, 7); const T = K.monat(monat), m = T.filter(t => t.startsWith(monat)), n = m.filter(t => an(t).length).length, p = m.filter(t => t >= h && offenePlaene(t).length).length;
  const zelle = t => {
    const w = an(t), g = getragen(t), o = offenePlaene(t), r = reiseAm(t), v = wetterAm(t), zeigt = w.length ? (g.length ? lookVon(g[0]).teile.filter(i => w.includes(i)) : w) : o.length ? lookVon(o[0]).teile : [], mehr = (w.length ? Math.max(g.length, 1) : 0) + o.length - 1;
    const was = [w.length && 'getragen: ' + (g.map(l => lookVon(l).name).join(', ') || w.length + (w.length > 1 ? ' Stücke' : ' Stück')), o.length && 'geplant: ' + o.map(l => lookVon(l).name).join(', '), r && 'Reise ' + r.name, v && `${v.text}, bis ${grad(v.max)}`].filter(Boolean).join(', ');
    return `<button class="tagz${t.startsWith(monat) ? '' : ' aus'}${t === h ? ' jetzt' : ''}${w.length ? ' an' : o.length ? t < h ? ' plan alt' : ' plan' : ''}${r ? ' reise' : ''}" data-act="tag" data-id="${t}" aria-label="${H.esc(lang(t) + (was ? ', ' + was : ''))}"${t === h ? ' aria-current="date"' : ''}><span>${+t.slice(8)}</span>${v ? `<em>${ico(v.icon, '')}${grad(v.max)}</em>` : ''}${zeigt.length ? H.collage(zeigt) : ''}${mehr > 0 ? `<i>+${mehr}</i>` : ''}</button>`;
  };
  return `<div class="monat"><button class="round" data-act="monat" data-id="-1" aria-label="Vorheriger Monat">${LINKS}</button><h2 aria-live="polite">${fmt(monat + '-01', { month: 'long', year: 'numeric' })}</h2><button class="round" data-act="monat" data-id="1" aria-label="Nächster Monat">${RECHTS}</button>${monat === h.slice(0, 7) ? '' : '<button class="btn leise" data-act="monat" data-id="0">Heute</button>'}</div><div class="kal"><div class="wt" aria-hidden="true">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(w => `<span>${w}</span>`).join('')}</div><div class="tage">${T.map(zelle).join('')}</div></div><p class="legende"><span class="an">Getragen</span><span class="plan">Geplant</span>${T.some(reiseAm) ? '<span class="reise">Reise</span>' : ''}</p><p class="mut">${n || p ? [n && `An ${n} ${n > 1 ? 'Tagen' : 'Tag'} Getragenes eingetragen`, p && `${p} ${p > 1 ? 'Tage' : 'Tag'} geplant`].filter(Boolean).join(', ') + '.' : 'Tippe auf einen Tag, um einen Look zu planen oder einzutragen, was du getragen hast.'}</p>`;
}
const lookZeile = (t, l, buttons) => { const x = lookVon(l), w = wascht(x.teile), z = K.lookZuletzt(S.kalender, l); return `<div class="lz">${mini(x.teile)}<div><b>${H.esc(x.name)}</b><small>${w.length ? H.esc(w.join(', ')) + (w.length > 1 ? ' sind' : ' ist') + ' in der Wäsche' : z && z !== t ? 'Zuletzt getragen am ' + datum(z) : H.esc(D.ANLASS[x.anlass] || '')}</small><div class="row">${buttons}</div></div></div>`; };
/** Ein Tag: Geplantes, Getragenes und was sich eintragen lässt */
function tagBlatt(t) {
  const h = K.tag(), w = an(t), g = getragen(t), o = offenePlaene(t), r = reiseAm(t), v = wetterAm(t);
  H.blatt(lang(t), `${v ? `<p class="tagwetter">${ico(v.icon, '')}<span>${v.text}, ${grad(v.min)} bis ${grad(v.max)}${v.regenP >= 30 ? `, ${Math.round(v.regenP)} % Regenrisiko` : ''}</span></p>` : ''}${r ? `<p class="mut">Reise «${H.esc(r.name)}»</p>` : ''}${o.length ? `<h3>${t < h ? 'War geplant' : 'Geplant'}</h3>${o.map(l => lookZeile(t, l, (t <= h ? knopf('plangetragen', t + ' ' + l, 'Getragen') : '') + knopf('lookprobe', l, 'Anprobieren', 'leise') + knopf('planweg', t + ' ' + l, 'Entfernen', 'weg'))).join('')}` : ''}${w.length ? `<h3>Getragen${g.length ? ': ' + H.esc(g.map(l => lookVon(l).name).join(', ')) : ''}</h3><div class="liste">${w.map(H.st).map(x => `<div class="zeile">${H.img(x)}<div><b>${H.esc(x.name)}</b><small>${x.getragen}× getragen</small></div>${weg('anweg', t + ' ' + x.id, `«${x.name}» an diesem Tag entfernen`)}</div>`).join('')}</div>` : ''}${o.length || w.length ? '' : `<p class="mut">${t > h ? 'Für diesen Tag ist noch nichts geplant.' : 'Für diesen Tag ist noch nichts eingetragen.'}</p>`}<div class="fuss">${t >= h ? knopf('planwahl', t, 'Look einplanen') : ''}${t <= h ? knopf('anwahl', t, 'Look getragen', t === h ? 'leise' : '') + knopf('anstueck', t, 'Einzelne Stücke', 'leise') : ''}</div>`, 'tag');
}
/** Look für einen Tag wählen. was: plan, an oder reise (danach zurück zur Reise) */
function lookWahl(t, was) {
  const l = S.looks.filter(x => lookVon(x.id)).sort((a, b) => (K.lookZuletzt(S.kalender, a.id) || '').localeCompare(K.lookZuletzt(S.kalender, b.id) || ''));
  H.blatt(was === 'an' ? 'Was hast du getragen?' : 'Look für ' + kurz(t), `${l.length ? `<div class="raster">${l.map(x => { const z = K.lookZuletzt(S.kalender, x.id); return `<button class="karte" data-act="${was === 'an' ? 'lookan' : was === 'reise' ? 'reiseplan' : 'lookplan'}" data-id="${H.esc(t + ' ' + x.id)}">${H.collage(x.teile)}<b>${H.esc(x.name)}</b><small>${z ? 'Zuletzt am ' + datum(z) : 'Noch nicht getragen'}</small></button>`; }).join('')}</div>` : '<p class="none">Noch keine Looks gespeichert.</p>'}${was === 'an' ? '' : `<div class="fuss">${knopf('planneu', t, 'Neuen Look erstellen', l.length ? 'leise' : '')}</div>`}`, 'lookwahl');
}
/** Mehrere Stücke auswählen, fertig erhält die Ids */
function stueckWahl(titel, ids, text, fertig) {
  wahl = { ids: new Set(ids), fertig }; const Z = Object.entries(D.ZONEN).map(([z, n]) => [n, S.kleider.filter(x => !x.test && D.TYPEN[x.typ].zone === z)]).filter(([, l]) => l.length);
  H.blatt(titel, `${Z.map(([n, l]) => `<h3>${n}</h3><div class="kurz">${l.map(x => `<button data-act="swahl" data-id="${H.esc(x.id)}" aria-pressed="${wahl.ids.has(x.id)}" aria-label="${H.esc(x.name)}">${H.img(x)}</button>`).join('')}</div>`).join('') || '<p class="none">Der Schrank ist noch leer.</p>'}<div class="fuss"><button class="btn" data-act="swahlok">${text}</button></div>`, 'stueckwahl');
}
/** Nach dem Sichern eines Looks: Tag einplanen, für den er erstellt wurde */
export const fuerTag = () => neuFuer;
export async function nachLook(id, t) { if (!t) { S.unter = 'looks'; return; } K.plane(S.kalender, t, id); await merkK(); }
async function streiche(t, ids) { const a = K.streiche(S.kalender, t, ids, l => lookVon(l)?.teile || []).map(H.st).filter(Boolean); for (const x of a) { x.getragen = Math.max(0, (x.getragen || 0) - 1); const z = K.stueckZuletzt(S.kalender, x.id); x.zuletzt = z ? +K.alsDatum(z) : null; } H.neuVor(); await H.sicher(DB.setz('kleider', a)); await merkK(); }

/* Reisen */
const zeitraum = r => { const n = R.tage(r).length; return `${datum(r.von)}${n > 1 ? ' bis ' + datum(r.bis) : ''}, ${n} ${n > 1 ? 'Tage' : 'Tag'}`; }, liste = r => R.packliste(r, S.kalender, S.looks, S.kleider), stand = p => `${p.gepackt} von ${p.zahl} gepackt`;
function reisen() {
  const r = reise(); if (r) return reiseSicht(r); const h = K.tag(), kommt = S.reisen.filter(x => x.bis >= h).sort((a, b) => a.von.localeCompare(b.von)), war = S.reisen.filter(x => x.bis < h).sort((a, b) => b.von.localeCompare(a.von));
  const z = l => `<div class="liste">${l.map(x => `<button class="zeile" data-act="reise" data-id="${H.esc(x.id)}"><div><b>${H.esc(x.name)}</b><small>${zeitraum(x)}</small></div><small>${stand(liste(x))}</small></button>`).join('')}</div>`;
  return `<div class="row" style="margin:6px 0 14px"><h2 style="margin:0;flex:1">Meine Reisen</h2><button class="btn" data-act="reiseneu">Reise erfassen</button></div>${kommt.length ? z(kommt) : `<p class="none">Erfasse eine Reise und verteile deine Looks auf die Tage. Die App schreibt daraus die Packliste.</p>`}${war.length ? `<h2>Vergangene Reisen</h2>${z(war)}` : ''}`;
}
function reiseSicht(r) {
  const p = liste(r), T = R.tage(r), frei = T.filter(t => !plan(t).length), G = Object.entries(D.ZONEN).map(([z, n]) => [n, p.stuecke.filter(s => s.zone === z)]).filter(([, l]) => l.length), looks = new Set(T.flatMap(plan)).size;
  const haken = (e, bild, text, klein, x) => `<div class="pack"><label class="haken"><input type="checkbox" data-pack="${H.esc(e.key)}"${r.ok.includes(e.key) ? ' checked' : ''}>${bild}<span><b>${H.esc(text)}</b>${klein ? `<small>${H.esc(klein)}</small>` : ''}</span></label>${x}</div>`;
  const wann = s => [s.x.wasch && 'In der Wäsche, vorher waschen', s.tage.length ? s.tage.length > 3 ? `An ${s.tage.length} Tagen` : s.tage.map(T.length > 7 ? kurz : wtag).join(', ') : 'Zusätzlich'].filter(Boolean).join(' · ');
  return `<button class="btn weg" data-act="reisezu">${LINKS}Alle Reisen</button><div class="row"><div style="flex:1"><h2 style="margin:0">${H.esc(r.name)}</h2><p class="mut">${zeitraum(r)}, ${r.saison === 'warm' ? 'warm' : 'kühl'}${r.anlass ? ', ' + D.ANLASS[r.anlass] : ''}</p></div><button class="btn leise" data-act="reiseedit">Ändern</button></div><div class="reised"><section><h2>Looks</h2><div class="liste rtage">${T.map(t => { const l = plan(t); return `<button class="zeile" data-act="${l.length ? 'tag' : 'reisewahl'}" data-id="${t}"><small>${kurz(t)}</small>${l.length ? mini(lookVon(l[0]).teile) : `<span class="mini leer">${PLUS}</span>`}<div><b>${l.length ? H.esc(l.map(i => lookVon(i).name).join(', ')) : 'Look wählen'}</b></div></button>`; }).join('')}</div>${frei.length ? `<div class="row" style="margin-top:12px"><button class="btn breit" data-act="reisefuell">${frei.length === T.length ? 'Alle Tage füllen' : 'Freie Tage füllen'}</button></div><p class="mut" style="margin-top:8px">Die App nimmt gespeicherte Looks, die zum Wetter passen, und wählt so, dass du wenig mitnimmst.</p>` : ''}</section><section><h2>Packliste</h2><p class="pstand" id="pstand">${stand(p)}</p><progress id="pbalken" max="${p.zahl || 1}" value="${p.gepackt}" aria-label="Gepackt"></progress>${p.stuecke.length ? `<p class="mut">${p.stuecke.length} ${p.stuecke.length > 1 ? 'Stücke' : 'Stück'}${looks ? ` für ${looks} ${looks > 1 ? 'Looks' : 'Look'}` : ''} aus deinem Schrank.</p>` : '<p class="mut">Sobald du Looks wählst, stehen hier die Kleider.</p>'}${G.map(([n, l]) => `<h3>${n}</h3>${l.map(s => haken(s, H.img(s.x), s.x.name, wann(s), s.extra && !s.tage.length ? weg('extraweg', s.x.id, `«${s.x.name}» entfernen`) : '')).join('')}`).join('')}<button class="btn leise breit" data-act="extra" style="margin-top:12px">Weitere Kleider mitnehmen</button><h3>Ausserdem</h3>${p.basis.map(b => haken(b, '', b.t, '', weg('basisweg', b.key.slice(2), `«${b.t}» entfernen`))).join('')}${p.eigen.map(e => haken(e, '', e.t, '', weg('eigenweg', e.key.slice(2), `«${e.t}» entfernen`))).join('')}<div class="suche" style="margin-top:10px"><input id="peigen" maxlength="80" placeholder="Zum Beispiel Kamera" aria-label="Eigener Eintrag" enterkeyhint="done"><button class="btn" data-act="eigen">Hinzufügen</button></div></section></div><button class="btn weg" data-act="reiseweg" style="margin-top:24px">Reise löschen</button>`;
}
function reiseBlatt(r) {
  const t = K.plus(K.tag(), 7), x = r || { name: '', von: t, bis: K.plus(t, 4), saison: R.saisonVon(t), anlass: '' }, opt = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${n}</option>`).join('');
  H.blatt(r ? 'Reise ändern' : 'Reise erfassen', `<div style="display:grid;gap:12px"><label>Wohin?<input id="r-name" maxlength="60" value="${H.esc(x.name)}" placeholder="Zum Beispiel Lissabon"></label><div class="duo"><label>Von<input id="r-von" type="date" value="${x.von}"></label><label>Bis<input id="r-bis" type="date" value="${x.bis}" min="${x.von}"></label></div><div class="duo"><label>Wetter<select id="r-saison"${r ? ' data-fest="1"' : ''}>${opt({ kalt: 'Kühl', warm: 'Warm' }, x.saison)}</select></label><label>Anlass<select id="r-anlass">${opt({ '': 'Gemischt', ...D.ANLASS }, x.anlass)}</select></label></div></div><div class="fuss">${knopf('reisesichern', r?.id || '', r ? 'Speichern' : 'Weiter zu den Looks')}</div>`, 'reiseform');
}
export const SICHTEN = { kalender, reisen };

const paar = s => [s.slice(0, 10), s.slice(11)], neu = async () => { await merkR(); H.zeig(); };
export const AKTIONEN = {
  unter: id => { if (id === 'kalender') monat = ''; if (id === 'reisen') offen = null; S.unter = id; H.zeig('looks', true); }, kalender: () => AKTIONEN.unter('kalender'), reisen: () => AKTIONEN.unter('reisen'),
  monat: n => { monat = +n ? K.monatPlus(monat, +n) : ''; H.zeig(); document.querySelector(`[data-act=monat][data-id="${n}"]`)?.focus(); }, tag: t => tagBlatt(t),
  planwahl: t => lookWahl(t, 'plan'), anwahl: t => lookWahl(t, 'an'), reisewahl: t => lookWahl(t, 'reise'), planneu: t => { H.lookNeu([]); neuFuer = t; },
  lookplan: async s => { const [t, l] = paar(s); K.plane(S.kalender, t, l); await merkK(); H.zeig(); tagBlatt(t); H.toast('Eingeplant.'); },
  reiseplan: async s => { const [t, l] = paar(s); K.plane(S.kalender, t, l); await merkK(); H.zu(); H.zeig(); },
  planweg: async s => { const [t, l] = paar(s); K.entplane(S.kalender, t, l); await merkK(); H.zeig(); tagBlatt(t); },
  lookan: async s => { const [t, l] = paar(s); await H.trag(lookVon(l).teile, t, l); H.zeig(); tagBlatt(t); H.toast('Eingetragen.'); },
  plangetragen: async s => { const [t, l] = paar(s), auf = document.querySelector('#sheet').open; await H.trag(lookVon(l).teile, t, l); H.zeig(); if (auf) tagBlatt(t); H.toast('Eingetragen.'); },
  anweg: async s => { const [t, id] = paar(s); await streiche(t, [id]); H.zeig(); tagBlatt(t); },
  anstueck: t => stueckWahl('Was hast du getragen?', an(t), 'Eintragen', async ids => { const vor = an(t); await streiche(t, vor.filter(i => !ids.includes(i))); await H.trag(ids, t); H.zeig(); tagBlatt(t); H.toast('Eingetragen.'); }),
  swahl: (id, b) => { wahl.ids.has(id) ? wahl.ids.delete(id) : wahl.ids.add(id); b.setAttribute('aria-pressed', wahl.ids.has(id)); }, swahlok: () => wahl.fertig([...wahl.ids]),
  planen: id => H.blatt('Look einplanen', `<div class="lz">${mini(lookVon(id).teile)}<div><b>${H.esc(lookVon(id).name)}</b><label style="margin-top:8px">Tag<input id="p-tag" type="date" value="${K.plus(K.tag(), 1)}" min="${K.tag()}"></label></div></div><div class="fuss">${knopf('planenok', id, 'Einplanen')}</div>`, 'planen'),
  planenok: async id => { const t = document.querySelector('#p-tag').value; if (!K.istTag(t) || t < K.tag()) return H.toast('Bitte einen Tag ab heute wählen.'); K.plane(S.kalender, t, id); await merkK(); H.zu(); H.zeig(); H.toast(`Für ${kurz(t)} eingeplant.`, 'Kalender', () => { AKTIONEN.unter('kalender'); monat = t.slice(0, 7); H.zeig(); }); },
  reiseneu: () => reiseBlatt(), reiseedit: () => reiseBlatt(reise()), reise: id => { offen = id; H.zeig('looks', true); }, reisezu: () => { offen = null; H.zeig('looks', true); },
  reisesichern: async id => {
    const w = k => document.querySelector('#r-' + k).value, von = w('von'), bis = w('bis'); if (!K.istTag(von) || !K.istTag(bis)) return H.toast('Bitte beide Daten wählen.'); if (bis < von) return H.toast('Die Rückreise liegt vor der Abreise.'); if (K.spanne(von, bis, R.MAXTAGE + 1).length > R.MAXTAGE) return H.toast(`Eine Reise kann höchstens ${R.MAXTAGE} Tage dauern.`);
    const alt = S.reisen.find(r => r.id === id), r = R.pruef({ ...(alt || { id: H.neueId() }), name: w('name').trim() || 'Reise', von, bis, saison: w('saison'), anlass: w('anlass') }); S.reisen = alt ? S.reisen.map(q => q === alt ? r : q) : [...S.reisen, r]; offen = r.id; await merkR(); H.zu(); H.zeig('looks', !alt);
  },
  reiseweg: async () => { const r = reise(); S.reisen = S.reisen.filter(q => q !== r); offen = null; await merkR(); H.zeig('looks', true); H.toast(`«${r.name}» gelöscht. Die Looks bleiben im Kalender.`, 'Rückgängig', async () => { S.reisen.push(r); await neu(); }); },
  reisefuell: async () => { const r = reise(), f = R.fuelle(r, S.kalender, S.looks, S.kleider), n = Object.keys(f); if (!n.length) return H.toast(S.looks.length ? 'Kein gespeicherter Look passt zu Wetter und Anlass dieser Reise.' : 'Erstelle zuerst einen Look.'); for (const t of n) K.plane(S.kalender, t, f[t]); await merkK(); H.zeig(); H.toast(`${n.length} ${n.length > 1 ? 'Tage' : 'Tag'} gefüllt.`, 'Rückgängig', async () => { for (const t of n) K.entplane(S.kalender, t, f[t]); await merkK(); H.zeig(); }); },
  extra: () => { const r = reise(); stueckWahl('Weitere Kleider', r.extra, 'Übernehmen', async ids => { r.extra = ids; H.zu(); await neu(); }); }, extraweg: async id => { const r = reise(); r.extra = r.extra.filter(i => i !== id); await neu(); },
  basisweg: async id => { const r = reise(); r.ohne = [...r.ohne, id]; await neu(); H.toast('Entfernt.', 'Rückgängig', async () => { r.ohne = r.ohne.filter(i => i !== id); await neu(); }); }, eigenweg: async id => { const r = reise(); r.eigen = r.eigen.filter(e => e.id !== id); await neu(); },
  eigen: async () => { const r = reise(), t = document.querySelector('#peigen').value.trim(); if (!t) return; r.eigen = [...r.eigen, { id: H.neueId(), t }]; await neu(); document.querySelector('#peigen').focus(); },
};
document.addEventListener('change', e => {
  const t = e.target, r = S && reise();
  if (t.dataset?.pack && r) { r.ok = t.checked ? [...r.ok, t.dataset.pack] : r.ok.filter(k => k !== t.dataset.pack); merkR(); const p = liste(r); document.querySelector('#pstand').textContent = stand(p); document.querySelector('#pbalken').value = p.gepackt; }
  else if (t.id === 'r-von' && K.istTag(t.value)) { const b = document.querySelector('#r-bis'), s = document.querySelector('#r-saison'); b.min = t.value; if (b.value < t.value) b.value = t.value; if (!s.dataset.fest) s.value = R.saisonVon(t.value); } else if (t.id === 'r-saison') t.dataset.fest = 1;
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'peigen') AKTIONEN.eigen(); });
