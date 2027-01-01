// Seite «Wissen»: Übersicht, Suche und Artikel mit drehbarem 3D-Modell. Die Inhalte stehen in wissen.js und den Dateien daneben.
// Überall in der App öffnet <button data-act="artikel" data-id="<artikel-id>"> den Artikel.
import { ARTIKEL, BEREICHE, artikel, artikelZu, gehoert, suche, desTages } from './wissen.js';
import { wissensBild } from './bilder.js';
let H = null, offen = '', frage = '', zurueck = [], jetzt = '', lauf = 0, buehne = null; // H: { blatt(titel, html, art), stueck(id), zeig(tab), kleider(), deuten(x), zeile(x), figur() }
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
const PFEIL = svg('M15 5l-7 7 7 7'), GUT = svg('M5 12.500l4.500 4.500L19 7.500'), NICHT = svg('M6.500 6.500l11 11M17.500 6.500l-11 11');
/** Welche Ansicht zuerst: bei Frau und Mann jene der eigenen Figur */
const wahl = a => a.m.ansichten ? Math.max(0, a.m.ansichten.findIndex(x => x[0] === (H?.figur() === 'maennlich' ? 'Mann' : 'Frau'))) : 0, modellVon = (a, i = wahl(a)) => a.m.ansichten ? a.m.ansichten[i][1] : a.m;
const bild = a => `<img ${wissensBild(modellVon(a))} alt="">`, karte = a => `<button class="karte" data-act="artikel" data-id="${a.id}"><span class="bild">${bild(a)}</span><b>${a.t}</b><small>${a.k}</small></button>`, raster = L => `<div class="raster">${L.map(karte).join('')}</div>`;
const gruppen = L => [...new Set(L.map(a => a.g))].map(g => `<h2>${g}</h2>${raster(L.filter(a => a.g === g))}`).join('');
function inhalt() {
  if (frage.trim()) { const L = suche(frage); return L.length ? `<p class="mut wzahl" role="status">${L.length === 1 ? 'Ein Artikel' : L.length + ' Artikel'}</p>${raster(L.slice(0, 60))}` : '<p class="none" role="status">Nichts gefunden. Versuche es mit einem einzelnen Wort.</p>'; }
  if (offen) return gruppen(ARTIKEL.filter(a => a.b === offen)); const t = desTages();
  return `<div class="bereiche">${Object.entries(BEREICHE).map(([k, [n, x, b, , L]]) => `<button data-act="wbereich" data-id="${k}"><span class="bild">${bild(artikel(b))}</span><b>${n}</b><small>${x}</small><small>${L.length} Artikel</small></button>`).join('')}</div><h2>Artikel des Tages</h2><button class="wtag" data-act="artikel" data-id="${t.id}"><span class="bild">${bild(t)}</span><span><small>${BEREICHE[t.b][0]}</small><b>${t.t}</b><span>${t.k}</span></span></button>`;
}
export const seite = () => `<div class="suche wsuche"><input id="wsuche" type="search" placeholder="Stoff, Kleidungsstück oder Frage" aria-label="Im Wissen suchen" value="${esc(frage)}"></div><div class="chips" id="wchips" role="group" aria-label="Bereich">${[['', 'Übersicht'], ...Object.entries(BEREICHE).map(([k, b]) => [k, b[0]])].map(([k, n]) => `<button class="chip" data-act="wbereich" data-id="${k}" aria-pressed="${!frage && offen === k}">${n}</button>`).join('')}</div><div id="wliste">${inhalt()}</div>`;
function bereich(id) { offen = id; frage = ''; $('#wsuche').value = ''; $('#wliste').innerHTML = inhalt(); knoepfe(); scrollTo(0, 0); }
const knoepfe = () => document.querySelectorAll('#wchips .chip').forEach(b => { const an = !frage.trim() && b.dataset.id === offen; b.setAttribute('aria-pressed', an); if (an) b.scrollIntoView({ block: 'nearest', inline: 'center' }); });

/* Artikel */
const merkmal = x => { const d = H.deuten(x); return { typ: x.typ, vorlage: d.vorlage, stoff: d.stoff, muster: x.muster || 'uni' }; };
/** Knöpfe zu den passenden Artikeln, für das Blatt eines Kleidungsstücks */
export const zuStueck = x => `<div class="wzu"><small>Wissen dazu</small>${artikelZu(merkmal(x)).map(a => `<button class="chip" data-act="artikel" data-id="${a.id}">${a.t}</button>`).join('')}</div>`;
function oeffne(id, neu = true) {
  const a = artikel(id); if (!a) return; const d = $('#sheet'); if (!d.open) zurueck = []; else if (neu) { const s = d.dataset.art === 'artikel' ? { a: jetzt } : d.dataset.art === 'stueck' && { s: d.querySelector('[data-act=edit]')?.dataset.id }; if (s && (s.a || s.s)) zurueck.push(s); else zurueck = []; }
  jetzt = id; const v = zurueck.at(-1), n = v && (v.a ? artikel(v.a).t : H.kleider().find(x => x.id === v.s)?.name), eigene = H.kleider().filter(x => gehoert(a, merkmal(x))), i = wahl(a), A = a.m.ansichten, regel = a.b === 'regeln', zeichen = regel ? [GUT, NICHT] : a.b === 'stile' ? ['', GUT, NICHT] : [];
  H.blatt(a.t, `${n ? `<button class="btn weg wzurueck" data-act="wzurueck">${PFEIL}<span>${esc(n)}</span></button>` : ''}<div class="w3d" id="w3d" role="img" aria-label="3D-Modell: ${esc(a.t)}"><p class="laedt">3D-Modell wird gebaut …</p></div>${A ? `<div class="chips wansicht" role="group" aria-label="Ansicht">${A.map(([t], j) => `<button class="chip${regel ? j ? ' nicht' : ' gut' : ''}" data-act="wansicht" data-id="${j}" aria-pressed="${j === i}">${regel ? j ? NICHT : GUT : ''}${t}</button>`).join('')}</div>` : ''}<p class="wkurz">${a.k}</p>${a.x.map(([h, t], j) => `<h3${zeichen[j] ? ` class="${zeichen[j] === GUT ? 'gut' : 'nicht'}"` : ''}>${zeichen[j] || ''}${h}</h3><p>${t}</p>`).join('')}${eigene.length ? `<h2>In deinem Schrank</h2><div class="liste">${eigene.slice(0, 8).map(H.zeile).join('')}</div>${eigene.length > 8 ? `<p class="mut" style="margin-top:8px">und ${eigene.length - 8} weitere</p>` : ''}` : ''}${a.s.length ? `<h2>Passt dazu</h2><div class="liste">${a.s.map(artikel).map(b => `<button class="zeile" data-act="artikel" data-id="${b.id}">${bild(b)}<div><b>${b.t}</b><small>${b.k}</small></div></button>`).join('')}</div>` : ''}`, 'artikel');
  zeige(modellVon(a, i));
}
/** Modell in die Bühne stellen. Figuren teilen sich eine Bühne, damit das Umschalten schnell geht */
async function zeige(m) {
  const ich = ++lauf, e = $('#w3d'), da = () => ich === lauf && e.isConnected && $('#sheet').open; let neu = null;
  try {
    if (m.fig) { const [{ avatar3d }, { figur }] = await Promise.all([import('./avatar3d.js'), import('./wissen3d.js')]); if (!da()) return; const f = figur(m); if (buehne?.bau && buehne.e === e) return await buehne.bau(f.koerper, f.teile); ende(); lauf = ich; neu = avatar3d(e, { raum: 'ohne' }); if (!neu) throw new Error('Kein 3D'); neu.e = e; buehne = neu; ruhig(e); e.querySelector('.laedt')?.remove(); await neu.bau(f.koerper, f.teile); }
    else { const [{ ansicht3d }, { wissensModell, blick }] = await Promise.all([import('./ansicht3d.js'), import('./wissen3d.js')]), g = await wissensModell(m, { fein: 2, ppm: 1100 }); if (!da()) return; ende(); lauf = ich; neu = await ansicht3d(e, null, { fertig: g, blick: blick(m) }); if (!neu) throw new Error('Kein 3D'); neu.e = e; buehne = neu; ruhig(e); const l = e.querySelector('.laedt'); if (l) l.hidden = true; }
  } catch (x) { if (da()) { console.error(x); e.innerHTML = '<p class="none">Die 3D-Ansicht startet auf diesem Gerät nicht.</p>'; } }
}
/** Mausrad rollt das Blatt, erst mit Ctrl (oder zwei Fingern) wird vergrössert */
function ruhig(e) { if (e.dataset.ruhig) return; e.dataset.ruhig = 1; e.addEventListener('wheel', q => { if (!q.ctrlKey) q.stopPropagation(); }, { capture: true }); }
/** Räumt das 3D-Modell weg, sobald das Blatt etwas anderes zeigt */
export function ende() { lauf++; const b = buehne; buehne = null; b?.ende?.(); }

export const AKTIONEN = {
  artikel: id => oeffne(id), wbereich: bereich,
  wzurueck: () => { const v = zurueck.pop(); if (!v) return; v.a ? oeffne(v.a, false) : H.stueck(v.s); },
  wansicht: (id, b) => { document.querySelectorAll('.wansicht .chip').forEach(q => q.setAttribute('aria-pressed', q === b)); zeige(modellVon(artikel(jetzt), +id)); },
};
export function init(h) { H = h; let uhr = 0; document.addEventListener('input', e => { if (e.target.id !== 'wsuche') return; frage = e.target.value; clearTimeout(uhr); uhr = setTimeout(() => { if (!$('#wliste')) return; $('#wliste').innerHTML = inhalt(); knoepfe(); }, 140); }); }
