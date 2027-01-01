// Einstieg: Begrüssung, Bestimmungen, Icon, Installation, Einführung und Startwahl. Unter «Mehr» lassen sich die Teile einzeln öffnen.
import * as G from './geraet.js';
import * as I from './symbol.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), ic = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
/** Erhöhen, wenn sich die Bestimmungen inhaltlich ändern. Dann wird nochmals gefragt. */
export const FASSUNG = '3', STAND = 'Stand 1. Januar 2027';
const BEDINGUNGEN = [
  ['Wofür die App gedacht ist', ['Kleiderschrank ist ein privates Hobbyprojekt von @zaddyp für den privaten Gebrauch. Jede andere Nutzung braucht vorher das Einverständnis von @zaddyp.', 'Die App ist kostenlos und ohne Werbung. Sie verkauft nichts und gehört zu keiner Marke und keinem Laden.']],
  ['Bilder und Marken', ['Marken und Produktbilder gehören ihren Inhabern. Lies nur Bilder ein, die du verwenden darfst, und gib Händlerbilder nicht weiter.']],
  ['Keine Gewähr', ['3D-Modelle, Farben und die Anprobe sind Annäherungen. Ob ein Stück passt, zeigen sie nicht.', 'Sichere deine Daten selbst. Für Schäden aus der Nutzung wird nicht gehaftet, soweit das Gesetz es zulässt. Es gilt Schweizer Recht.']],
];
const DATENSCHUTZ = ['Kleider, Fotos, Looks und Körpermasse liegen nur im Speicher dieser App auf diesem Gerät. Es gibt kein Konto.', 'Die App liegt bei GitHub Pages. GitHub sieht beim Laden deine IP-Adresse.', 'Fotos werden auf deinem Gerät ausgewertet und nirgends hingeschickt. Die Kamera läuft nur, solange der Scan offen ist.', 'Aufnahmen beim Körperscan werden nie gespeichert und nach dem Auswerten sofort gelöscht. Es bleiben nur die Masse, die du übernimmst.', 'Tippst du auf «Im Web suchen» oder auf eine Produktseite, öffnet sich eine fremde Seite und erhält deine Verbindungsdaten.', 'Für die Wettervorhersage wählst du einen Ort. Der Wetterdienst Open-Meteo erhält dann den gesuchten Namen, den auf rund einen Kilometer gerundeten Standort und deine IP-Adresse, sonst nichts. Ohne Ort wird nichts abgerufen.', 'Es gibt keine Werbung und keine Statistik.'];
const RUNDGANG = [
  ['M4 3h16v17H4zM12 3v17M9.500 11v2M14.500 11v2M6 20v1.500M18 20v1.500', 'Schrank', 'Deine Kleider hängen und liegen in 3D. Masse, Holz und Fächer stellst du unter «Schrank einrichten» ein.'],
  ['M12 5v14M5 12h14', 'Stück erfassen', 'Tippe auf das Plus. Du scannst mit der Kamera, nimmst ein Foto oder wählst einen Schnitt aus der Sammlung.'],
  ['M8.500 4l-5.500 3 2 4.500 2-.8V20h10v-9.300l2 .8 2-4.500L15.500 4a3.500 3.500 0 0 1-7 0z', 'Kleider', 'Hier suchst und sortierst du alles. Tippe bei einem Stück auf «Heute getragen», dann siehst du auch, was es pro Tragen kostet.'],
  ['M12 9V7.500a2 2 0 1 0-2-2M12 9l9 7.500c.8.700.4 1.500-.6 1.500H3.600c-1 0-1.400-.8-.6-1.500z', 'Looks', 'Stelle Outfits zusammen oder lass dir eines vorschlagen, passend zum Anlass und zum Wetter an deinem Ort.'],
  ['M14.300 5a2.300 2.300 0 1 1-4.600 0a2.300 2.300 0 0 1 4.600 0zM7 10.500c3-1.500 7-1.500 10 0M9 10v5l1 6M15 10v5l-1 6M9 15h6', 'Anprobe', 'Eine 3D-Figur mit deinen Massen trägt deine Kleider. Sie zeigt Farbe, Länge und Kombination.'],
  ['M12 4v11M7 10l5 5 5-5M5 20h14', 'Sicherung', 'Alles liegt nur auf diesem Gerät. Speichere unter «Mehr» regelmässig eine Sicherung.'],
  ['M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14', 'Hilfe', 'Kurze Tutorials begleiten dich beim ersten Benutzen. Du findest sie mit der Anleitung unter «Mehr».'],
];
const TITEL = { willkommen: 'Willkommen', recht: 'Bestimmungen', wahl: 'Dein Icon', icon: 'Icon gestalten', laden: 'App laden', fertig: 'Wechsle in die App', rundgang: 'So funktioniert es', start: 'Wie möchtest du beginnen?' };
/** Voller Ablauf beim ersten Öffnen im Browser */
export const ALLES = ['willkommen', 'recht', 'wahl', 'icon', 'laden', 'fertig', 'rundgang', 'start'];

let H = null, teile = [], at = 0, ende = null, zurueck = [], geraet = '', gesichert = false, eigen = false, frei = false; // H siehe app.js, frei = darf jederzeit geschlossen werden
const box = () => { let d = document.getElementById('gate'); if (!d) { d = document.createElement('dialog'); d.id = 'gate'; d.addEventListener('cancel', e => { e.preventDefault(); if (frei) fertig(); }); document.body.append(d); } return d; };
const icon = () => I.svgUrl(I.appSvg(H.set().icon || {}, H.name()));
const wahlen = (k, l, f, c) => `<div class="felder">${l.map(x => `<button type="button" data-act="seticon" data-id="${k}:${x[0]}" aria-pressed="${c[k] === x[0]}" aria-label="${x[1]}" title="${x[1]}">${f(x)}</button>`).join('')}</div>`;
function gestalter() {
  const c = { ...I.DEFAULT, ...(H.set().icon || {}) }, name = H.name();
  return `<label>Name der App<input id="appname" maxlength="24" autocomplete="off" value="${esc(H.set().name || '')}" placeholder="Kleiderschrank"></label>
    <h3>Symbol</h3>${wahlen('sym', I.SYM, x => `<img src="${I.svgUrl(I.appSvg({ ...c, lab: 'none', oben: '', sym: x[0] }, name))}" alt="">`, c)}
    <h3>Hintergrund</h3>${wahlen('bg', I.BG, x => `<i style="background:linear-gradient(135deg,${x[2]},${x[3]})"></i>`, c)}
    <h3>Farbe des Symbols</h3>${wahlen('fg', I.FG, x => x[2] ? `<i style="background:${x[2]}"></i>` : '<i class="auto">A</i>', c)}
    <h3>Beschriftung</h3><div class="row">${I.LABEL.map(([v, l]) => `<button type="button" class="chip" data-act="seticon" data-id="lab:${v}" aria-pressed="${c.lab === v}">${l}</button>`).join('')}</div>${c.lab === 'eigen' ? `<input id="icontxt" maxlength="16" aria-label="Eigener Text" style="margin-top:10px" value="${esc(c.txt)}">` : ''}
    <label style="margin-top:14px">Text über dem Symbol (freiwillig)<input id="iconoben" maxlength="16" autocomplete="off" value="${esc(c.oben)}"></label>`;
}
const schritte = l => `<ol class="how">${l.map(([s, t]) => `<li><span class="ic">${ic(G.SIGN[s])}</span><span>${t}</span></li>`).join('')}</ol>`;
const GERAETE = [['ios', 'iPhone'], ['ipad', 'iPad'], ['android', 'Android'], ['windows', 'Windows'], ['mac', 'Mac'], ['linux', 'Linux']];
/** Anleitung für das erkannte Gerät, darunter alle anderen */
function anleitung() {
  const d = G.detect(), sel = geraet || d.os, l = G.GUIDE[sel === 'ipad' ? 'ios' : sel], apfel = /^i(os|pad)$/.test(d.os);
  return `${d.app ? `<div class="wink">${ic(G.SIGN.compass)}<p>Du bist im Browser einer anderen App. Dort lässt sich nichts installieren. Kopiere die Adresse und öffne sie in ${d.os === 'android' ? 'Chrome' : 'Safari'}.</p></div><button type="button" class="btn breit" data-act="gcopy">Adresse kopieren</button>` : ''}
    <p class="mut">Erkannt: <b>${d.name}</b></p>${G.canPrompt() ? '<p>Dein Browser kann die App direkt installieren. Ein Tipp genügt.</p><button type="button" class="btn breit" data-act="ginstall">Jetzt installieren</button>' : schritte(G.guideFor(d)[2])}
    ${apfel && !d.app ? '<p class="mut">Siehst du unten einen Kompass, tippe zuerst darauf. Dann öffnet sich die Seite richtig in Safari.</p>' : ''}
    <details ${geraet ? 'open' : ''}><summary>Anderes Gerät oder anderer Browser</summary><div class="row">${GERAETE.map(([k, t]) => `<button type="button" class="chip" data-act="gdev" data-id="${k}" aria-pressed="${sel === k}">${t}</button>`).join('')}</div>${l.map(x => `<h3>${x[1]}</h3>${schritte(x[2])}`).join('')}<button type="button" class="btn leise" data-act="gcopy">Adresse kopieren</button></details>`;
}
const mitnehmen = () => H.eigene() && (G.inClaude || /^i(os|pad)$/.test(G.detect().os)) ? `<div class="mit"><b>Deine Kleider mitnehmen</b><p>Die installierte App hat einen eigenen Speicher. Speichere hier eine Sicherung und lies sie dort beim ersten Start ein.</p><button type="button" class="btn leise" data-act="gbackup">${gesichert ? 'Sicherung gespeichert' : 'Sicherung speichern'}</button></div>` : '';
const telefon = () => `<div class="phone"><img src="${icon()}" alt="Vorschau des Icons"><b>${esc(H.name())}</b></div>`, letzter = () => at === teile.length - 1;
const kopf = k => `<h2 class="gt" tabindex="-1">${TITEL[k]}</h2>`;
// Je Schritt: [Inhalt, Knopf, Aktion, Knopf zurückhaltend?, weiterer Knopf]
const V = {
  willkommen: () => [`<img class="logo" src="${I.svgUrl(I.appSvg())}" alt="">${kopf('willkommen')}<p>Dein Kleiderschrank in 3D: Kleider scannen, Looks zusammenstellen und an deiner Figur anprobieren.</p><p class="mut">Ohne Konto und ohne Werbung. Deine Fotos bleiben auf dem Gerät.</p>`, 'Los geht’s', 'gnext'],
  recht: () => [`${kopf('recht')}<p>Mit «Akzeptieren» stimmst du diesen Punkten zu.</p>${BEDINGUNGEN.map(([t, l]) => `<h3>${t}</h3><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`).join('')}<h3>Datenschutz</h3><ul>${DATENSCHUTZ.map(x => `<li>${x}</li>`).join('')}</ul><p class="mut">${STAND}</p>`, 'Akzeptieren', 'gterms'],
  wahl: () => [`${kopf('wahl')}<p>So liegt die App auf deinem Gerät.${G.standalone() ? ' Eine schon installierte App übernimmt ein neues Icon nicht von selbst. Speichere zuerst eine Sicherung, entferne die App und installiere sie neu.' : ' Wähle es vor dem Installieren, denn danach bleibt es, wie es ist.'}</p><div class="pick"><button type="button" data-act="gpick" data-id="std" aria-pressed="${!eigen}"><img src="${I.svgUrl(I.appSvg())}" alt=""><b>Standardicon</b><small>Kleiderbügel auf Rosenholz</small></button><button type="button" data-act="gpick" data-id="own" aria-pressed="${eigen}"><span class="mix">${[['kleid', 'puder'], ['shirt', 'marine'], ['schrank', 'kamel'], ['tasche', 'salbei']].map(([sym, bg]) => `<img src="${I.svgUrl(I.appSvg({ sym, bg, lab: 'none' }))}" alt="">`).join('')}</span><b>Eigenes Icon</b><small>Symbol, Farben und Name wählen</small></button></div>`, !eigen && !teile.includes('laden') ? 'Fertig' : 'Weiter', 'gnext'],
  icon: () => [`${telefon()}${gestalter()}`, letzter() ? 'Fertig' : 'Weiter', 'gnext'],
  laden: () => {
    const oben = `${telefon()}${kopf('laden')}`, da = G.canPrompt();
    if (G.inClaude) return [`${oben}<p>Die App zum Installieren liegt unter einer eigenen Adresse. Zustimmung und Icon kommen mit, dort geht es direkt mit der Installation weiter.</p>${mitnehmen()}<a class="btn breit" target="_blank" rel="noopener" href="${esc(G.WEB + '#' + hash('laden'))}">Weiter zur Installation</a><button type="button" class="btn leise breit" data-act="gcopy">Adresse kopieren</button>`, 'Hier weiter', 'gweb', true];
    return [`${oben}${anleitung()}${mitnehmen()}`, da ? 'Im Browser weiter' : 'Ich habe installiert', da ? 'gweb' : 'gdone', da, da ? '' : '<button type="button" class="btn leise" data-act="gweb">Im Browser weiter</button>'];
  },
  fertig: () => { const o = G.detect().os, apfel = /^i(os|pad)$/.test(o); return [`${telefon()}${kopf('fertig')}<p>${apfel ? 'Schliesse den Browser und tippe auf dem Home-Bildschirm auf dein neues Icon.' : o === 'android' ? 'Tippe auf dem Startbildschirm oder in der App-Übersicht auf dein neues Icon.' : 'Die App öffnet sich in einem eigenen Fenster. Du findest sie auch im Startmenü oder im Dock.'}</p>${apfel ? '<p class="mut">Erfasse deine Kleider erst dort. Die App und der Browser teilen sich keinen Speicher.</p>' : ''}`, 'Doch im Browser weiter', 'gweb', true]; },
  rundgang: () => [`${kopf('rundgang')}<ul class="tour">${RUNDGANG.map(([p, t, x]) => `<li><span class="ic">${ic(p)}</span><div><b>${t}</b><p>${x}</p></div></li>`).join('')}</ul>`, letzter() ? 'Fertig' : 'Weiter', 'gnext'],
  start: () => [`${kopf('start')}<p>Im Schrank hängen zurzeit erfundene Beispiele.</p><div class="starts"><button type="button" data-act="gstart" data-id="leer"><b>Mit leerem Schrank</b><small>Die Beispiele verschwinden, du erfasst dein erstes Stück.</small></button><button type="button" data-act="gstart" data-id="beispiele"><b>Mit den Beispielen</b><small>Zum Ausprobieren. Unter «Kleider» entfernst du sie später mit einem Tipp.</small></button><label class="datei"><b>Mit meiner Sicherung</b><small>Lies eine früher gespeicherte Datei ein.</small><input id="gsich" type="file" accept=".json,application/json"></label></div>`, '', ''],
};
const hash = (g = '') => { const s = H.set(); return G.pack({ t: s.terms || '', n: s.name || '', i: s.icon || null, g }); };
function draw(oben) {
  const d = box(), k = teile[at], [html, knopf, act, leise, extra = ''] = V[k](), punkte = teile.filter(x => x !== 'fertig' && (x !== 'icon' || eigen)), n = punkte.indexOf(k), y = d.querySelector('.gb')?.scrollTop || 0, auf = !oben && d.querySelector('details')?.open;
  d.setAttribute('aria-label', TITEL[k]);
  d.innerHTML = `<div class="gh">${zurueck.length ? `<button type="button" class="round" data-act="gback" aria-label="Zurück">${ic('M15 5l-7 7 7 7')}</button>` : '<span class="round0"></span>'}<div class="dots" aria-hidden="true">${n < 0 || punkte.length < 2 ? '' : punkte.map((_, i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>${frei ? `<button type="button" class="round" data-act="gzu" aria-label="Schliessen">${ic('M6 6l12 12M18 6L6 18')}</button>` : '<span class="round0"></span>'}</div><div class="gb g-${k}" tabindex="-1">${html}</div><p class="gnote" role="status"></p>${knopf ? `<div class="gf"><button type="button" class="btn breit ${leise ? 'leise' : ''}" data-act="${act}">${knopf}</button>${extra}</div>` : ''}`;
  const b = d.querySelector('.gb'); if (auf) b.querySelector('details')?.setAttribute('open', ''); if (!d.open) d.showModal(); b.scrollTop = oben ? 0 : y; if (oben) (b.querySelector('.gt') || b).focus({ preventScroll: true });
}
const kennung = () => { if (G.inClaude) return Promise.resolve(); const h = hash(); if (['laden', 'fertig'].includes(teile[at])) history.replaceState(null, '', '#' + h); return G.identity(H.set().icon, H.name(), h); };
const ohneHash = () => { if (location.hash.includes('start=')) history.replaceState(null, '', location.pathname + location.search); };
async function zeige(i) { at = i; draw(true); if (teile[at] === 'laden') await kennung(); }
const geh = i => { if (i < 0 || i >= teile.length) return fertig(); zurueck.push(at); return zeige(i); };
function fertig() { const f = ende; if (!f) return; ende = null; box().close(); ohneHash(); H.save({ setup: 1, ...(teile.includes('rundgang') && !frei ? { tour: 1 } : {}) }); kennung(); f(); }
export const offen = () => !!ende;
/** Meldung im Einstieg, weil die übliche Meldung hinter dem Fenster läge */
export function melde(t) { const e = box().querySelector('.gnote'); if (e) e.textContent = t; }
/** Startet den Ablauf und löst auf, wenn er durch ist. zu: darf jederzeit geschlossen werden */
export function lauf(liste, { ab, zu } = {}) { teile = liste; eigen = !!H.set().icon; geraet = ''; frei = !!zu; zurueck = []; return new Promise(r => { ende = r; zeige(Math.max(0, liste.indexOf(ab))); }); }
/** Beim Start der App: übergebene Angaben annehmen und fragen, was noch fehlt */
export async function erster() {
  const got = G.inClaude ? null : G.unpack(location.hash), s = H.set(), neu = !s.setup;
  if (got && (neu || got.g)) H.save({ ...(got.t ? { terms: got.t } : {}), ...(got.n ? { name: got.n } : {}), ...(got.i ? { icon: got.i } : {}) });
  ohneHash(); const ja = H.set().terms === FASSUNG, laden = !G.standalone() && (neu || got?.g === 'laden');
  const l = ALLES.filter(k => k === 'willkommen' ? !ja && neu : k === 'recht' ? !ja : k === 'rundgang' ? !s.tour : k === 'start' ? !s.tour && H.beispiele() && !H.eigene() : laden);
  if (l.length) { kennung(); await lauf(l, { ab: got?.g === 'laden' && ja ? 'laden' : '' }); } else { if (neu) H.save({ setup: 1 }); kennung(); }
}
const setIcon = c => H.save({ icon: { ...I.DEFAULT, ...(H.set().icon || {}), ...c } });
async function kopiere() {
  const u = G.WEB + '#' + hash('laden'), url = G.inClaude || /github\.io$/.test(location.hostname) ? u : location.href;
  try { await navigator.clipboard.writeText(url); melde('Adresse kopiert.'); } catch { const b = box().querySelector('.gb'), i = b.querySelector('.adr') || document.createElement('input'); i.className = 'adr'; i.readOnly = true; i.value = url; i.setAttribute('aria-label', 'Adresse der App'); b.append(i); i.select(); i.scrollIntoView({ block: 'center' }); melde('Kopiere die markierte Adresse von Hand.'); }
}
export const AKTIONEN = {
  gnext() { if (teile[at] === 'wahl') { if (!eigen) { if (H.set().icon || H.set().name) H.save({ icon: null, name: '' }); return geh(teile.indexOf('laden')); } if (!H.set().icon) setIcon({}); } geh(at + 1); },
  gterms() { H.save({ terms: FASSUNG }); geh(at + 1); },
  gpick(v) { eigen = v === 'own'; draw(); }, seticon(v) { const [k, w] = v.split(':'); setIcon({ [k]: w }); draw(); },
  gback() { zeige(zurueck.pop() ?? 0); }, gzu: fertig, gdev(k) { geraet = k; draw(); },
  gweb() { ohneHash(); geh(teile.indexOf('rundgang')); }, gdone() { H.save({ setup: 1 }); geh(teile.indexOf('fertig')); },
  gstart(v) { fertig(); if (v === 'leer') H.leeren(); },
  async gbackup() { try { await H.sichern(); gesichert = true; if (ende) draw(); } catch (e) { if (e?.code !== 'declined') melde('Die Sicherung wurde nicht gespeichert.'); } },
  async ginstall() { try { if (await G.install()) { if (teile[at] === 'laden') AKTIONEN.gdone(); return; } } catch (e) { console.warn(e); } if (ende) draw(); }, gcopy: kopiere,
};
/** Verbindet den Einstieg mit der App */
export function init(h) {
  H = h;
  document.addEventListener('input', e => { const t = e.target, k = { icontxt: 'txt', iconoben: 'oben' }[t.id]; if (t.id === 'appname') H.save({ name: t.value.trim() }); else if (k) setIcon({ [k]: t.value }); else return; const d = box(); d.querySelector('.phone img').src = icon(); d.querySelector('.phone b').textContent = H.name(); });
  document.addEventListener('change', async e => { const t = e.target, f = t.files?.[0]; if (t.id !== 'gsich' || !f) return; melde('Wird eingelesen …'); try { const n = await H.einlesen(f); fertig(); H.toast(`${n} Teile eingelesen.`); } catch (x) { t.value = ''; melde(x instanceof SyntaxError ? 'Diese Datei lässt sich nicht lesen.' : x.message || 'Das hat nicht geklappt.'); } });
  G.onInstall(w => { if (w === 'control') return kennung(); if (!ende || teile[at] !== 'laden') return; w === 'done' ? AKTIONEN.gdone() : draw(); });
}
