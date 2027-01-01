// Ansicht «Anprobe»: Kleider, Pose, Raum und Figur unter der 3D-Ansicht, die beim Einstellen immer sichtbar bleibt.
import * as D from './daten.js'; import { POSEN } from './pose.js'; import { RAEUME } from './anprobezimmer.js'; import { ZUSATZ } from './koerper.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const TEILE = { kleider: 'Kleider', pose: 'Pose', raum: 'Raum', figur: 'Figur' };
/** Grundmasse: [Name, von, bis] in cm */
export const MASSE = { groesse: ['Grösse', 145, 205], schulter: ['Schultern', 34, 56], brust: ['Brust', 74, 136], taille: ['Taille', 56, 130], huefte: ['Hüfte', 78, 140] };
const MEHR = { hals: 'Hals', oberarm: 'Oberarm', oberschenkel: 'Oberschenkel', wade: 'Wade', beinlaenge: 'Beinlänge', armlaenge: 'Armlänge' };
export const grenzen = k => MASSE[k]?.slice(1) || D.ZUSATZMASSE[k];

/** Kleine Figuren für die Posen: Kopf und Striche */
const ZEICHEN = {
  ruhig: 'M12 8v7M12 15l-2 7M12 15l2 7M12 9l-3 5M12 9l3 5', laessig: 'M12 8l-.5 7M11.500 15l-.5 7M11.500 15l4 6.500M12 9l-3 5M12 9l4 2.500-2.500 3', business: 'M12 8v7M12 15l-2 7M12 15l2 7M12 9l-3 5M12 9l3.500 3.500-4 1',
  foermlich: 'M12 8v7M12 15l-1.500 7M12 15l1.500 7M12 9l-3 3 3 2M12 9l3 3-3 2', schlendern: 'M12 8l-.5 7M11.500 15l2.500 7M11.500 15l-2 7M12 9l-3.500 5M12 9l3.500 2.500-2.500 3',
  haende: 'M12 8v7M12 15l-3 7M12 15l3 7M12 9l-4 3 3 2M12 9l4 3-3 2', laufend: 'M12 8l-.5 7M11.500 15l4 3 1 4M11.500 15l-2 4-3.500 1.500M12 9l-3.500 3-.5 2.500M12 9l3 3 2.500-.5', sitzend: 'M10 8v7h6v6M10 9l3 4 3 .5M7 15.500h3v6M16 21h2', rueckblick: 'M12 8v7M12 15l-1.500 7M12 15l2 7M12 9l-2 5.500M12 9l2 5.500M14.500 4.500l2-.5',
};
const pose = id => `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.500" r="2"/><path d="${ZEICHEN[id] || ZEICHEN.ruhig}"/></svg>`;
const wahl = (akt, liste, an, name) => `<div class="wahl" role="group" aria-label="${name}">${Object.entries(liste).map(([k, n]) => `<button data-act="${akt}" data-id="${k}" aria-pressed="${k === an}">${esc(n.name || n)}</button>`).join('')}</div>`;
const farben = (akt, liste, an, name) => `<div class="farben" role="group" aria-label="${name}">${Object.entries(liste).map(([f, n]) => `<button data-act="${akt}" data-id="${f}" style="--f:${n.f || f}" aria-label="${esc(n.name || n)}" title="${esc(n.name || n)}" aria-pressed="${f === an}"></button>`).join('')}</div>`;
const mass = (k, n, v, leer) => { const [a, b] = grenzen(k); return `<div class="regler mass"><label for="k-${k}">${n}</label><input id="k-${k}" type="range" min="${a}" max="${b}" value="${v || Math.round((a + b) / 2)}"${leer ? ' data-leer' : ''}><span class="zahlfeld"><input id="z-${k}" type="number" inputmode="numeric" min="${a}" max="${b}" step="1" value="${v || ''}" placeholder="–" aria-label="${n} in Zentimetern">cm</span></div>`; };

const INHALT = {
  kleider: ({ kleider, an, img, zone }) => `${Object.entries(D.ZONEN).map(([z, n]) => { const a = kleider.filter(x => zone(x) === z); return a.length ? `<h3>${n}</h3><div class="kurz">${a.map(x => `<button data-act="an" data-id="${esc(x.id)}" aria-pressed="${an.includes(x.id)}" aria-label="${esc(x.name)}">${img(x)}</button>`).join('')}</div>` : ''; }).join('') || '<p class="none">Im Schrank ist noch nichts, was du anprobieren kannst.</p>'}<div class="paar"><button class="btn" data-act="ansichern">Als Look sichern</button><button class="btn leise" data-act="heute">Heute getragen</button></div>`,
  pose: ({ probe }) => `<div class="karten" role="group" aria-label="Pose">${Object.entries(POSEN).map(([k, p]) => `<button data-act="pose" data-id="${k}" aria-pressed="${k === probe.pose}">${pose(k)}<span>${p.name}</span></button>`).join('')}</div>`,
  raum: ({ probe }) => `<div class="karten raeume" role="group" aria-label="Raum">${Object.entries(RAEUME).map(([k, r]) => `<button data-act="raum" data-id="${k}" aria-pressed="${k === probe.raum}"><i style="--w:${r.wand?.[1] || '#efe2dd'};--b:${r.boden?.[1] || '#e2cfc8'};--r:${r.spiegel[1]}" class="${r.spiegel[0]}"></i><span>${r.name}</span></button>`).join('')}</div><p class="mut" style="margin-top:12px">Im Spiegel siehst du dich von hinten. Dreh die Ansicht mit dem Finger.</p>`,
  figur: ({ k }) => `${wahl('bau', D.FIGUREN, k.figur, 'Körperbau')}<div class="paar"><button class="btn" data-act="koerperscan">Körper scannen</button><button class="btn leise" data-act="standard" data-id="${k.figur}">Standardmasse</button></div><h3>Masse</h3>${Object.entries(MASSE).map(([q, [n]]) => mass(q, n, k[q])).join('')}<details class="doc" id="mehrmasse"><summary>Weitere Masse</summary><p class="mut">Freiwillig. Ohne eigene Zahl rechnet die App das Mass aus den anderen.</p>${ZUSATZ.map(q => mass(q, MEHR[q], k[q], !k[q])).join('')}<button class="btn leise breit" data-act="massweg" style="margin:10px 0 14px">Weitere Masse zurücksetzen</button></details><h3>Haare</h3>${wahl('frisur', D.FRISUREN, k.frisur, 'Haarlänge')}${farben('haar', D.HAARE, k.haar, 'Haarfarbe')}<h3>Haut</h3>${farben('haut', D.HAUT, k.haut, 'Hautton')}<h3>Augen</h3>${farben('augen', D.AUGEN, k.augen, 'Augenfarbe')}<p class="mut" style="margin-top:14px">Der Körper hat genau deine Masse. Welche Kleidergrösse du brauchst, zeigt die Vorschau nicht.</p>`,
};
export const inhalt = o => INHALT[o.probe.teil]?.(o) || INHALT.kleider(o);
export const sicht = o => `<div class="probe"><div class="buehne" id="b3d"><div class="eck"><button class="btn" data-act="ausziehen">Ausziehen</button></div></div><aside><div class="wahl teile" role="group" aria-label="Einstellen">${Object.entries(TEILE).map(([k, n]) => `<button data-act="probeteil" data-id="${k}" aria-pressed="${k === o.probe.teil}">${n}</button>`).join('')}</div><div id="probe">${inhalt(o)}</div></aside></div>`;
/** Gespeicherte Auswahl prüfen */
export const pruefProbe = p => ({ teil: Object.hasOwn(TEILE, p?.teil ?? '') ? p.teil : 'kleider', pose: Object.hasOwn(POSEN, p?.pose ?? '') ? p.pose : 'ruhig', raum: Object.hasOwn(RAEUME, p?.raum ?? '') ? p.raum : 'atelier' });
/** Errechnete Werte der weiteren Masse zeigen, solange keine eigenen gesetzt sind */
export function zeigeZusatz(z, k) { if (z) for (const q of ZUSATZ) { const r = document.querySelector('#k-' + q); if (r && !k[q]) { r.value = z[q]; document.querySelector('#z-' + q).placeholder = Math.round(z[q]); } } }
