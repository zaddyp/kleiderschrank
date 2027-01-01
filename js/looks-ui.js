// Wetter, Vorschlag und fehlende Stücke im Reiter «Looks». Regeln in stil.js, Vorhersage in wetter.js.
import * as D from './daten.js';
import * as Stil from './stil.js';
import * as Wetter from './wetter.js';

const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
let H = null, tagNr = 0, v = null, fehler = '', treffer = []; // H siehe app.js: { S, kleider, img, collage, blatt, zu, zeig, toast, opt, form, merken, artikel }
const BILD = {
  sonne: '<circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300L7 7M17 17l1.700 1.700M5.300 18.700L7 17M17 7l1.700-1.700"/>',
  teils: '<path d="M8 3v1.500M2.800 8.500h1.500M4.300 4.800l1.100 1.100M11.700 4.800l-1 1M5.300 10.500a3.300 3.300 0 0 1 5.600-3.400"/><path d="M8.500 19.500h8.300a3.700 3.700 0 0 0 .4-7.400 5.200 5.200 0 0 0-10 1.100 3.200 3.200 0 0 0 1.300 6.300z"/>',
  wolke: '<path d="M7.500 18.500h9.300a4 4 0 0 0 .4-8 5.700 5.700 0 0 0-11 1.300 3.400 3.400 0 0 0 1.300 6.700z"/>', nebel: '<path d="M4 8h16M6.500 12H20M4 16h13M8 20h9M9 4h7"/>',
  regen: '<path d="M7.500 14.500h9.300a3.800 3.800 0 0 0 .4-7.600 5.500 5.500 0 0 0-10.700 1.200 3.300 3.300 0 0 0 1 6.400zM8.500 17.500l-1 3M12.500 17.500l-1 3M16.500 17.500l-1 3"/>',
  schnee: '<path d="M7.500 14.500h9.300a3.800 3.800 0 0 0 .4-7.600 5.500 5.500 0 0 0-10.700 1.200 3.300 3.300 0 0 0 1 6.400zM8 18.500v.1M12 18v.1M16 18.500v.1M10 21.300v.1M14 21.300v.1"/>',
  blitz: '<path d="M7.500 14.500h9.300a3.800 3.800 0 0 0 .4-7.600 5.500 5.500 0 0 0-10.700 1.200 3.300 3.300 0 0 0 1 6.400zM13 12l-3 5h3.500l-2 4.500"/>',
};
export const ico = (k, t) => `<svg viewBox="0 0 24 24" role="img" aria-label="${esc(t)}">${BILD[k]}</svg>`, grad = n => `${n}°`.replace('-', '−');
const alsDatum = d => { const [j, m, t] = d.split('-').map(Number); return new Date(j, m - 1, t, 12); }, wochentag = (d, lang) => d === Wetter.datum() ? 'Heute' : d === Wetter.datum(1) ? 'Morgen' : alsDatum(d).toLocaleDateString('de-CH', { weekday: lang ? 'long' : 'short' });
const quelle = T => `<p class="mut quelle">${T.some(t => t.ms) ? 'Quelle: MeteoSchweiz, abgerufen über' : 'Wetterdaten von'} <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a> (<a href="https://creativecommons.org/licenses/by/4.0/deed.de" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>), Tageswerte daraus berechnet</p>`;
const merk = () => H.S.stil ||= {}, fuer = () => Stil.modeFuer(merk().fuer, H.S.koerper.figur), tage = () => Wetter.tage(7), gewaehlt = () => { const T = tage(); return T[Math.min(tagNr, T.length - 1)] || null; };

export function init(h) { H = h; }
/** Nach jeder Änderung an Kleidern, Anlass oder Wetter: neuer Vorschlag beim nächsten Zeigen */
export const neu = () => { v = null; };
const mach = (meide = []) => { const t = gewaehlt(); return Stil.vorschlag(H.kleider(), { anlass: H.S.anlass, saison: H.S.saison, tag: t, datum: t ? alsDatum(t.datum) : new Date(), fuer: fuer(), meide }) || {}; };
export const teile = () => (v ||= mach()).teile || [];

function wetter() {
  const o = Wetter.ort(), T = tage(); if (!o) return `<section class="wort"><span>${ico('teils', '')}</span><p>Mit deinem Ort richten sich die Vorschläge nach der echten Vorhersage.</p><button class="btn" data-act="wetterort">Ort wählen</button></section>`;
  if (!T.length) return `<section class="wort"><span>${ico('wolke', '')}</span><p>${fehler ? 'Das Wetter lässt sich gerade nicht laden. Wähle es unten von Hand.' : 'Die Vorhersage wird geladen …'}</p><button class="btn leise" data-act="wetterort">${esc(o.name)}</button></section>`;
  const i = Math.min(tagNr, T.length - 1), t = T[i];
  return `<section class="wetter"><div class="jetzt">${ico(t.icon, t.text)}<p><b>${grad(t.max)}</b> <span>/ ${grad(t.min)}</span><small>${wochentag(t.datum, true)}, ${t.text}, gefühlt ${grad(t.gefuehlt)}</small></p><button class="btn leise" data-act="wetter">${esc(o.name)}</button></div><div class="wtage" role="group" aria-label="Tag wählen">${T.map((x, n) => `<button data-act="wtag" data-id="${n}" aria-pressed="${n === i}"><b>${wochentag(x.datum)}</b>${ico(x.icon, x.text)}<span>${grad(x.max)} <i>${grad(x.min)}</i></span><small>${x.regenP >= 20 ? x.regenP + ' %' : '&nbsp;'}</small></button>`).join('')}</div>${quelle(T)}</section>`;
}
/** Oberer Teil des Reiters: Wetter und Vorschlag */
export function oben() {
  const { S, opt, collage } = H, t = gewaehlt(); v ||= mach(); const da = v.teile, leer = `Dafür braucht es passende Oberteile und Hosen für diesen Anlass${fuer() === 'beide' ? '' : ` in der Auswahl «${Stil.FUER[fuer()]}»`}.`;
  return `${wetter()}<section class="vor">${da ? collage(da) : '<div class="collage"></div>'}<div><h2>${t ? `Vorschlag für ${{ Heute: 'heute', Morgen: 'morgen' }[wochentag(t.datum)] || wochentag(t.datum, true)}` : 'Vorschlag aus dem Schrank'}</h2>${da ? `<ul class="gruende">${v.gruende.map(g => `<li>${esc(g.t)}${g.artikel && H.artikel?.(g.artikel) ? ` <button class="mehrzu" data-act="artikel" data-id="${g.artikel}" aria-label="Mehr dazu in der Wissensdatenbank">Mehr dazu</button>` : ''}</li>`).join('')}</ul>${v.tipps.map(x => `<p class="tipps">${esc(x)}</p>`).join('')}` : `<p>${leer}</p>`}
    <div class="duo" style="margin:14px 0"><label>Anlass<select id="vanlass">${opt(D.ANLASS, S.anlass)}</select></label><label>Mode für<select id="vfuer">${opt({ damen: 'Damen', herren: 'Herren', beide: 'Alle' }, fuer())}</select></label>${t ? '' : `<label>Wetter<select id="vsaison">${opt({ kalt: 'Kühl', warm: 'Warm' }, S.saison)}</select></label>`}</div><div class="row"><button class="btn" data-act="vorneu">Anderer Vorschlag</button>${da ? '<button class="btn leise" data-act="vorprobe">Anprobieren</button><button class="btn leise" data-act="vorsichern">Als Look sichern</button>' : ''}</div></div></section>`;
}
/* Was fehlt */
let liste = []; const alsStueck = f => ({ ...f.stueck, id: 'fehlt-' + f.id });
/** Unterer Teil des Reiters */
export function unten() {
  liste = Stil.fehlt(H.S.kleider.filter(x => !x.test), { fuer: fuer(), weg: merk().weg || [] }); return liste.length ? `<h2>Was mehr Looks ergäbe</h2><p class="mut" style="margin-bottom:14px">Stücke, die zu vielem passen, was du schon hast.</p><div class="raster fehlt">${liste.map((f, i) => `<button class="karte" data-act="fehlt" data-id="${i}"><span class="bild">${H.img(alsStueck(f))}</span><b>${esc(f.stueck.name)}</b><small>${esc(f.neu ? `${f.neu} neue Kombinationen` : f.id === 'regen' ? 'Gegen Regen' : 'Gegen Kälte')}</small></button>`).join('')}</div>` : '';
}
/** Einmal nach dem Zeigen: veraltete Vorhersage im Hintergrund holen */
export async function auffrischen() { const b = $('.wtage [aria-pressed=true]'); if (b) b.parentNode.scrollLeft = b.offsetLeft - b.parentNode.offsetLeft - (b.parentNode.clientWidth - b.offsetWidth) / 2; try { if (await Wetter.laden()) { fehler = ''; neu(); if (H.S.tab === 'looks' && !$('#sheet').open) H.zeig(); } } catch (e) { console.warn(e); if (!fehler) { fehler = 'ja'; if (!tage().length && H.S.tab === 'looks' && !$('#sheet').open) H.zeig(); } } }

/* Blätter */
function wetterBlatt() {
  const o = Wetter.ort(), T = tage(); if (!o || !T.length) return ortBlatt(); const h = Wetter.naechste(24), lo = Math.min(...T.map(t => t.min)), hi = Math.max(...T.map(t => t.max)), sp = Math.max(1, hi - lo);
  H.blatt(`Wetter, ${o.name}`, `<h3>Nächste 24 Stunden</h3><div class="stunden" tabindex="0" role="group" aria-label="Stunden">${h.map((x, i) => { const a = Wetter.art(x.code); return `<div><small>${i ? +x.t.slice(11) + ' Uhr' : 'Jetzt'}</small>${ico(a.icon, a.text)}<b>${grad(Math.round(x.temp))}</b><small>${x.mm >= .1 ? x.mm.toFixed(1) + ' mm' : '&nbsp;'}</small></div>`; }).join('')}</div><h3>Nächste Tage</h3><div class="liste woche">${T.map(t => `<div class="zeile">${ico(t.icon, t.text)}<div><b>${wochentag(t.datum, true)}</b><small>${t.text}${t.regen >= .1 ? `, ${t.regen} mm` : ''}${t.regenP >= 20 ? `, ${t.regenP} % Regenrisiko` : ''}${t.wind >= 40 ? `, Wind bis ${t.wind} km/h` : ''}</small></div><span>${grad(t.min)}</span><i class="spanne"><i style="left:${(t.min - lo) / sp * 100}%;right:${(hi - t.max) / sp * 100}%"></i></i><span>${grad(t.max)}</span></div>`).join('')}</div>${quelle(T)}<p class="mut">Stand ${new Date(Wetter.stand()).toLocaleString('de-CH', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</p><div class="fuss"><button class="btn leise" data-act="wetterort">Ort ändern</button><button class="btn leise" data-act="wneu">Aktualisieren</button></div>`, 'wetter');
}
function ortBlatt() {
  const o = Wetter.ort(); treffer = []; H.blatt('Ort für das Wetter', `${o ? `<p>Zurzeit: <b>${esc(o.name)}</b></p>` : ''}<div class="suche" style="margin-top:12px"><input id="ortname" type="search" placeholder="Ort oder Postleitzahl" aria-label="Ort oder Postleitzahl" autocomplete="off" maxlength="60"><button class="btn" data-act="ortsuch">Suchen</button></div><div id="ortliste" aria-live="polite"></div><button class="btn leise breit" data-act="ortgps" style="margin-top:8px">Meinen Standort verwenden</button><p class="mut" style="margin-top:14px">An den Wetterdienst Open-Meteo gehen der gesuchte Name und der Standort, auf rund einen Kilometer gerundet. Er sieht dabei deine IP-Adresse. Kleider, Fotos und Masse werden nicht mitgeschickt.</p>${o ? '<button class="btn weg" data-act="ortweg">Ort entfernen</button>' : ''}`, 'ort');
}
async function suchen() {
  const e = $('#ortliste'), q = $('#ortname').value.trim(); if (q.length < 2) { e.innerHTML = '<p class="mut">Gib mindestens zwei Zeichen ein.</p>'; return; } e.innerHTML = '<p class="mut">Wird gesucht …</p>';
  try { treffer = await Wetter.suche(q); } catch (x) { console.warn(x); treffer = []; if (e.isConnected) e.innerHTML = '<p>Die Suche geht gerade nicht. Prüfe deine Internetverbindung.</p>'; return; }
  if (e.isConnected) e.innerHTML = treffer.length ? `<div class="liste">${treffer.map((t, i) => `<button class="zeile" data-act="ortnimm" data-id="${i}"><div><b>${esc(t.name)}</b><small>${esc(t.wo)}</small></div></button>`).join('')}</div>` : '<p>Kein Ort gefunden.</p>';
}
async function nimm(o) { await Wetter.setzOrt(o); tagNr = 0; fehler = ''; neu(); H.zu(); H.zeig('looks'); }
function fehltBlatt(i) {
  const f = liste[i]; if (!f) return; const mit = f.mit.slice(0, 8).map(id => H.S.kleider.find(x => x.id === id)).filter(Boolean);
  H.blatt(f.stueck.name, `<div class="stueck"><div class="gross">${H.img(alsStueck(f))}</div><div><p>${esc(f.grund)}</p>${mit.length ? `<h3>Passt am besten zu</h3><div class="kurz">${mit.map(x => `<button data-act="stueck" data-id="${esc(x.id)}" aria-label="${esc(x.name)}">${H.img(x)}</button>`).join('')}</div>` : ''}<p class="mut" style="margin-top:10px">Das Bild zeigt einen Schnitt aus der Sammlung, kein Produkt.</p></div></div><div class="fuss"><button class="btn" data-act="fehltda" data-id="${i}">Habe ich schon, erfassen</button><button class="btn leise" data-act="fehltweg" data-id="${i}">Nicht mehr zeigen</button></div>`, 'fehlt');
}
export const AKTIONEN = {
  wetterort: ortBlatt, wetter: wetterBlatt, ortsuch: suchen, ortnimm: i => nimm(treffer[i]), ortweg: () => nimm(null), wtag: i => { tagNr = +i; neu(); H.zeig(); },
  ortgps: async (_, b) => { b.disabled = true; b.textContent = 'Standort wird bestimmt …'; try { const o = await Wetter.standort(); if (b.isConnected && $('#sheet').open) await nimm(o); } catch (e) { b.disabled = false; b.textContent = 'Meinen Standort verwenden'; H.toast(e.message); } },
  wneu: async (_, b) => { b.disabled = true; try { await Wetter.laden(true); fehler = ''; neu(); if (b.isConnected && $('#sheet').open) wetterBlatt(); if (H.S.tab === 'looks') H.zeig(); } catch (e) { b.disabled = false; H.toast('Das Wetter lässt sich gerade nicht laden.'); } },
  vorneu: () => { v = mach(v?.teile); H.zeig(); }, fehlt: fehltBlatt, fehltda: i => H.form(liste[i].stueck), fehltweg: i => { const s = merk(); s.weg = [...new Set([...(s.weg || []), liste[i].id])].slice(-60); H.merken(); H.zu(); H.zeig(); },
};
/** Auswahlfelder des Vorschlags, true = gehört hierher */
export function geaendert(t) { if (!['vanlass', 'vsaison', 'vfuer'].includes(t.id)) return false; if (t.id === 'vfuer') { merk().fuer = t.value; H.merken(); } else H.S[t.id.slice(1)] = t.value; neu(); H.zeig(); return true; }
